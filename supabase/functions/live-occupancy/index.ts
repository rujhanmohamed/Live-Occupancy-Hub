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

    // (a) Get all employees
    const { data: employees, error: empError } = await supabaseClient
      .from('employees')
      .select('id, name, department')
      .eq('is_active', true)

    if (empError) throw empError

    // (b) Get latest status for each
    const occupancyData = await Promise.all(employees.map(async (emp) => {
      // Get latest log
      const { data: lastLog } = await supabaseClient
        .from('access_logs')
        .select('event_type, timestamp, device_id')
        .eq('employee_id', emp.id)
        .order('timestamp', { ascending: false })
        .limit(1)
        .single()

      // Get device location
      let deviceLocation = 'N/A'
      if (lastLog?.device_id) {
        const { data: device } = await supabaseClient
          .from('devices')
          .select('location')
          .eq('id', lastLog.device_id)
          .single()
        deviceLocation = device?.location || 'Unknown'
      }

      // Compute status (we can use the RPC here)
      const { data: status } = await supabaseClient.rpc('compute_employee_status', { e_id: emp.id })

      const lastSeenTime = lastLog ? new Date(lastLog.timestamp) : null
      const minutesSinceLastEvent = lastSeenTime 
        ? Math.floor((new Date().getTime() - lastSeenTime.getTime()) / 60000)
        : null

      return {
        employee_id: emp.id,
        name: emp.name,
        department: emp.department,
        status: status || 'OUTSIDE',
        last_seen_device: deviceLocation,
        minutes_since_last_event: minutesSinceLastEvent,
        last_event_type: lastLog?.event_type || null,
        timestamp: lastLog?.timestamp || null
      }
    }))

    return new Response(JSON.stringify(occupancyData), {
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
