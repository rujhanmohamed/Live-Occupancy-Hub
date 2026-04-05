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

    const { fingerprint_id, device_id, device_timestamp } = await req.json()

    // (a) Look up employee
    const { data: employee, error: empError } = await supabaseClient
      .from('employees')
      .select('id, name, department')
      .eq('fingerprint_id', fingerprint_id)
      .single()

    if (empError || !employee) {
      return new Response(JSON.stringify({ error: 'Employee not found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      })
    }

    // (b) Check permission
    const { data: permission, error: permError } = await supabaseClient
      .from('employee_permissions')
      .select('*')
      .eq('employee_id', employee.id)
      .eq('device_id', device_id)
      .single()

    if (permError || !permission) {
        // Technically we might want to log the attempt, but the prompt implies strict check
        return new Response(JSON.stringify({ error: 'Permission denied' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        })
    }

    // (c) Get last access_log
    const { data: lastLog } = await supabaseClient
      .from('access_logs')
      .select('event_type, timestamp')
      .eq('employee_id', employee.id)
      .order('timestamp', { ascending: false })
      .limit(1)
      .single()

    // (e) Deduplicate: < 5 seconds
    if (lastLog) {
      const lastTs = new Date(lastLog.timestamp).getTime()
      const nowTs = new Date().getTime()
      if (nowTs - lastTs < 5000) {
        return new Response(JSON.stringify({ success: true, skipped: true, reason: 'deduplicated' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        })
      }
    }

    // (d) Smart Toggle
    const event_type = (lastLog?.event_type === 'IN') ? 'OUT' : 'IN'
    const event_timestamp = device_timestamp || new Date().toISOString()

    // (f) Insert access_log
    const { data: newLog, error: logError } = await supabaseClient
      .from('access_logs')
      .insert({
        employee_id: employee.id,
        device_id: device_id,
        event_type: event_type,
        timestamp: event_timestamp,
        source_device_timestamp: device_timestamp,
      })
      .select('id, timestamp')
      .single()

    if (logError) throw logError

    // (g) Upsert attendance_records for today
    await supabaseClient.rpc('upsert_attendance_record', {
      e_id: employee.id,
      ts: event_timestamp
    })

    // (h) Broadcast to Realtime
    // Fetch new status for the broadcast
    const { data: newStatus } = await supabaseClient.rpc('compute_employee_status', { e_id: employee.id })
    const { data: device } = await supabaseClient.from('devices').select('location').eq('id', device_id).single()

    const channel = supabaseClient.channel('occupancy:live')
    await channel.send({
      type: 'broadcast',
      event: 'event',
      payload: {
        employee_id: employee.id,
        employee_name: employee.name,
        department: employee.department,
        event_type: event_type,
        device_location: device?.location || 'Unknown',
        timestamp: event_timestamp,
        new_status: newStatus
      },
    })

    return new Response(
      JSON.stringify({
        success: true,
        employee_name: employee.name,
        event_type: event_type,
        timestamp: event_timestamp,
        new_status: newStatus
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
