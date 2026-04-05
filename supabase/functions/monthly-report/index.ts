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

    const url = new URL(req.url)
    const employee_id = url.searchParams.get('employee_id')
    const monthStr = url.searchParams.get('month') // YYYY-MM

    if (!employee_id || !monthStr) {
      return new Response(JSON.stringify({ error: 'Missing employee_id or month' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    const startDate = `${monthStr}-01`
    const endDate = new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + 1, 0).toISOString().split('T')[0]

    // Fetch records
    const { data: records, error: recError } = await supabaseClient
      .from('attendance_records')
      .select('*')
      .eq('employee_id', employee_id)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true })

    if (recError) throw recError

    // Aggregates
    const days_present = records.length
    const total_minutes = records.reduce((acc, curr) => acc + (curr.total_minutes || 0), 0)
    const late_days = records.filter(r => r.is_late).length

    // Average arrival time
    const arrivalTimes = records.filter(r => r.first_in).map(r => new Date(r.first_in).getTime())
    const avg_arrival_ms = arrivalTimes.length > 0
        ? arrivalTimes.reduce((a, b) => a + b, 0) / arrivalTimes.length
        : null
    const avg_arrival_time = avg_arrival_ms ? new Date(avg_arrival_ms).toLocaleTimeString() : 'N/A'

    // Days absent (Assuming Mon-Fri)
    const monthObj = new Date(startDate)
    const year = monthObj.getFullYear()
    const month = monthObj.getMonth()
    let workDays = 0
    for (let day = 1; day <= new Date(year, month + 1, 0).getDate(); day++) {
        const d = new Date(year, month, day)
        if (d.getDay() !== 0 && d.getDay() !== 6) workDays++
    }
    const days_absent = Math.max(0, workDays - days_present)

    return new Response(JSON.stringify({
      employee_id,
      month: monthStr,
      days_present,
      days_absent,
      total_minutes,
      avg_arrival_time,
      late_days,
      breakdown: records
    }), {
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
