-- seed.sql: Mock data for Enterprise Attendance & Occupancy Tracking System

-- 1. Devices
INSERT INTO public.devices (id, name, location, direction_mode) VALUES
(gen_random_uuid(), 'Device Alpha', 'Main Entrance', 'smart_toggle'),
(gen_random_uuid(), 'Device Beta', 'Side Entrance', 'smart_toggle'),
(gen_random_uuid(), 'Device Gamma', 'Server Room', 'entry_only');

-- 2. Employees (15 total)
DO $$
DECLARE
    dept TEXT[] := ARRAY['Engineering', 'HR', 'Marketing', 'Operations'];
    roles public.user_role[] := ARRAY['employee', 'hr', 'superadmin'];
    e_id UUID;
    d_id UUID;
BEGIN
    FOR i IN 1..15 LOOP
        e_id := gen_random_uuid();
        INSERT INTO public.employees (id, name, email, department, role, fingerprint_id, shift_start, shift_end)
        VALUES (
            e_id,
            'Employee ' || i,
            'employee' || i || '@enterprise.com',
            dept[(i % 4) + 1],
            CASE WHEN i = 1 THEN 'superadmin'::public.user_role WHEN i = 2 THEN 'hr'::public.user_role ELSE 'employee'::public.user_role END,
            'FP_' || LPAD(i::text, 4, '0'),
            '09:00:00',
            '18:00:00'
        );

        -- Give permission to Main and Side Entrance
        FOR d_id IN (SELECT id FROM public.devices WHERE location IN ('Main Entrance', 'Side Entrance')) LOOP
            INSERT INTO public.employee_permissions (employee_id, device_id) VALUES (e_id, d_id);
        END LOOP;

        -- Only Engineering (3, 7, 11, 15) gets Server Room access
        IF (i % 4) = 3 THEN
             INSERT INTO public.employee_permissions (employee_id, device_id) 
             VALUES (e_id, (SELECT id FROM public.devices WHERE location = 'Server Room'));
        END IF;
    END LOOP;
END;
$$;

-- 3. Logs (30 days of history)
DO $$
DECLARE
    e_id UUID;
    d_id UUID;
    v_date DATE;
    v_time TIMESTAMPTZ;
    i INT;
    j INT;
    rand_lateness INT;
BEGIN
    FOR i IN 0..29 LOOP -- Last 30 days
        v_date := current_date - i;
        
        -- Loop through each employee
        FOR e_id IN (SELECT id FROM public.employees) LOOP
            -- Skip weekends mostly (80% chance to skip)
            IF EXTRACT(DOW FROM v_date) IN (0, 6) AND random() < 0.8 THEN
                CONTINUE;
            END IF;

            -- Select a device
            SELECT id INTO d_id FROM public.devices WHERE location = 'Main Entrance';

            -- IN Event
            rand_lateness := (random() * 60 - 20)::INT; -- -20 to 40 mins
            v_time := v_date + '09:00:00'::TIME + (rand_lateness || ' minutes')::interval;
            
            -- Small chance of 2am anomaly
            IF random() < 0.05 THEN
                v_time := v_date + '02:00:00'::TIME;
            END IF;

            INSERT INTO public.access_logs (employee_id, device_id, event_type, timestamp)
            VALUES (e_id, d_id, 'IN', v_time);

            -- OUT Event (90% chance to have an OUT)
            IF random() < 0.9 THEN
                v_time := v_date + '18:00:00'::TIME + (random() * 30 || ' minutes')::interval;
                INSERT INTO public.access_logs (employee_id, device_id, event_type, timestamp)
                VALUES (e_id, d_id, 'OUT', v_time);
                
                -- Upsert attendance
                PERFORM public.upsert_attendance_record(e_id, v_time);
            ELSE
                -- Missed exit! (Auto checkout will handle this in modern logic, 
                -- but we can leave it as IN only to test the job)
                PERFORM public.upsert_attendance_record(e_id, v_time);
            END IF;
        END LOOP;
    END LOOP;
END;
$$;
