-- 03_functions.sql: Database Functions

-- Helper: Status computation
CREATE OR REPLACE FUNCTION public.compute_employee_status(e_id UUID)
RETURNS TEXT AS $$
DECLARE
    last_log public.access_logs;
    diff_min INT;
BEGIN
    SELECT * INTO last_log 
    FROM public.access_logs 
    WHERE employee_id = e_id 
    ORDER BY timestamp DESC LIMIT 1;

    IF NOT FOUND THEN
        RETURN 'OUTSIDE';
    END IF;

    IF last_log.event_type = 'IN' THEN
        RETURN 'ACTIVE';
    ELSIF last_log.event_type IN ('OUT', 'AUTO_OUT') THEN
        diff_min := EXTRACT(EPOCH FROM (now() - last_log.timestamp)) / 60;
        IF diff_min < 30 THEN
            RETURN 'ON_BREAK';
        ELSE
            RETURN 'AWAY';
        END IF;
    END IF;

    RETURN 'OUTSIDE';
END;
$$ LANGUAGE plpgsql;

-- Helper: Upsert attendance records
-- This is called from the Edge Function or Sync logic.
CREATE OR REPLACE FUNCTION public.upsert_attendance_record(e_id UUID, ts TIMESTAMPTZ)
RETURNS VOID AS $$
DECLARE
    d DATE := ts::DATE;
    first_in TIMESTAMPTZ;
    last_out TIMESTAMPTZ;
    t_min INT := 0;
    b_min INT := 0;
    is_l BOOLEAN := false;
    shift_s TIME;
    auto_out_exists BOOLEAN;
BEGIN
    -- Get shift start for lateness check
    SELECT shift_start INTO shift_s FROM public.employees WHERE id = e_id;

    -- Aggregate metrics for the day
    SELECT MIN(timestamp) INTO first_in FROM public.access_logs WHERE employee_id = e_id AND timestamp::DATE = d;
    SELECT MAX(timestamp) INTO last_out FROM public.access_logs WHERE employee_id = e_id AND timestamp::DATE = d;
    
    -- Lateness check
    IF first_in IS NOT NULL AND first_in::TIME > shift_s THEN
        is_l := true;
    END IF;

    -- Auto checkout flag
    SELECT EXISTS (
        SELECT 1 FROM public.access_logs 
        WHERE employee_id = e_id AND timestamp::DATE = d AND event_type = 'AUTO_OUT'
    ) INTO auto_out_exists;

    -- Calculate total minutes (simplified: inclusive of breaks for now, or we could sum pairs)
    -- As a simplified version, let's just calculate the span if there's an IN/OUT.
    -- For real enterprise, we should sum the durations of each (IN -> OUT) segment.
    -- Let's do the accurate version:
    WITH segments AS (
        SELECT 
            timestamp as t,
            event_type as e,
            LAG(timestamp) OVER (ORDER BY timestamp) as prev_t,
            LAG(event_type) OVER (ORDER BY timestamp) as prev_e
        FROM public.access_logs
        WHERE employee_id = e_id AND timestamp::DATE = d
    )
    SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (t - prev_t)) / 60), 0)
    INTO t_min
    FROM segments
    WHERE e IN ('OUT', 'AUTO_OUT') AND prev_e = 'IN';

    -- Upsert
    INSERT INTO public.attendance_records (employee_id, date, first_in, last_out, total_minutes, is_late, auto_checkout_applied)
    VALUES (e_id, d, first_in, last_out, t_min, is_l, auto_out_exists)
    ON CONFLICT (employee_id, date) DO UPDATE 
    SET first_in = EXCLUDED.first_in,
        last_out = EXCLUDED.last_out,
        total_minutes = EXCLUDED.total_minutes,
        is_late = EXCLUDED.is_late,
        auto_checkout_applied = EXCLUDED.auto_checkout_applied;
END;
$$ LANGUAGE plpgsql;

-- Job: Auto Checkout
CREATE OR REPLACE FUNCTION public.auto_checkout_job()
RETURNS VOID AS $$
DECLARE
    r RECORD;
BEGIN
    -- Find employees whose last event was IN and whose shift_end was > 30 mins ago
    FOR r IN 
        SELECT DISTINCT ON (e.id) e.id, e.shift_end, l.timestamp
        FROM public.employees e
        JOIN public.access_logs l ON l.employee_id = e.id
        WHERE e.is_active = true
          AND (SELECT event_type FROM public.access_logs WHERE employee_id = e.id ORDER BY timestamp DESC LIMIT 1) = 'IN'
          AND (now()::TIME > (e.shift_end + interval '30 minutes'))
          AND l.timestamp::DATE = now()::DATE
    LOOP
        -- Insert AUTO_OUT
        INSERT INTO public.access_logs (employee_id, event_type, is_auto_generated, timestamp)
        VALUES (r.id, 'AUTO_OUT', true, now());

        -- Update attendance
        PERFORM public.upsert_attendance_record(r.id, now());
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Schedule the job (Requires pg_cron extension enabled)
-- SELECT cron.schedule('auto-checkout-hourly', '0 * * * *', 'SELECT public.auto_checkout_job()');
