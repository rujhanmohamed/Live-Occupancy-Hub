import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const events = await req.json() // Array of [{ fingerprint_id, device_id, device_timestamp }]

    if (!Array.isArray(events)) {
      return new Response(JSON.stringify({ error: 'Expected an array of events' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    // Sort by device_timestamp ascending
    const sortedEvents = events.sort((a, b) => new Date(a.device_timestamp).getTime() - new Date(b.device_timestamp).getTime())

    let processed = 0
    let skipped = 0
    const errors = []

    for (const event of sortedEvents) {
      try {
        // (a) Look up employee
        const { data: employee } = await supabaseClient
          .from('employees')
          .select('id')
          .eq('fingerprint_id', event.fingerprint_id)
          .single()

        if (!employee) {
          errors.push({ event, error: 'Employee not found' })
          continue
        }

        // (b) Check permission
        const { data: permission } = await supabaseClient
          .from('employee_permissions')
          .select('*')
          .eq('employee_id', employee.id)
          .eq('device_id', event.device_id)
          .single()

        if (!permission) {
          errors.push({ event, error: 'Permission denied' })
          continue
        }

        // (c) Get last access_log (before this timestamp)
        const { data: lastLog } = await supabaseClient
          .from('access_logs')
          .select('event_type, timestamp')
          .eq('employee_id', employee.id)
          .lt('timestamp', event.device_timestamp) // Must be before this offline event
          .order('timestamp', { ascending: false })
          .limit(1)
          .single()

        // (e) Deduplicate: < 5 seconds
        if (lastLog) {
            const lastTs = new Date(lastLog.timestamp).getTime()
            const currentTs = new Date(event.device_timestamp).getTime()
            if (currentTs - lastTs < 5000) {
              skipped++
              continue
            }
        }

        // (d) Smart Toggle
        const event_type = (lastLog?.event_type === 'IN') ? 'OUT' : 'IN'

        // (f) Insert access_log
        const { error: logError } = await supabaseClient
          .from('access_logs')
          .insert({
            employee_id: employee.id,
            device_id: event.device_id,
            event_type: event_type,
            timestamp: event.device_timestamp,
            source_device_timestamp: event.device_timestamp,
            synced_at: new Date().toISOString()
          })

        if (logError) throw logError

        // (g) Upsert attendance_records
        await supabaseClient.rpc('upsert_attendance_record', {
          e_id: employee.id,
          ts: event.device_timestamp
        })

        processed++

      } catch (err) {
        errors.push({ event, error: err.message })
      }
    }

    return new Response(JSON.stringify({ processed, skipped, errors }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
