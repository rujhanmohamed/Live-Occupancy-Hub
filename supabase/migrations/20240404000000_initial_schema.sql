-- 01_schema.sql: Enterprise Attendance & Occupancy Tracking System

-- ENUMS
CREATE TYPE public.user_role AS ENUM ('superadmin', 'hr', 'employee');
CREATE TYPE public.direction_mode AS ENUM ('smart_toggle', 'entry_only', 'exit_only');
CREATE TYPE public.event_type AS ENUM ('IN', 'OUT', 'AUTO_OUT');

-- TABLES
CREATE TABLE public.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    department TEXT NOT NULL,
    role public.user_role NOT NULL DEFAULT 'employee',
    fingerprint_id TEXT UNIQUE,
    shift_start TIME NOT NULL DEFAULT '09:00:00',
    shift_end TIME NOT NULL DEFAULT '18:00:00',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    direction_mode public.direction_mode DEFAULT 'smart_toggle',
    last_ping TIMESTAMPTZ,
    is_online BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
    device_id UUID REFERENCES public.devices(id) ON DELETE SET NULL,
    event_type public.event_type NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_auto_generated BOOLEAN DEFAULT false,
    source_device_timestamp TIMESTAMPTZ,
    synced_at TIMESTAMPTZ DEFAULT now()
);

-- Constraint: No UPDATE or DELETE on access_logs (insert-only)
CREATE OR REPLACE FUNCTION public.deny_update_delete()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Access logs are insert-only and cannot be updated or deleted.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_deny_update_delete
BEFORE UPDATE OR DELETE ON public.access_logs
FOR EACH ROW EXECUTE FUNCTION public.deny_update_delete();

CREATE TABLE public.attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    first_in TIMESTAMPTZ,
    last_out TIMESTAMPTZ,
    total_minutes INT DEFAULT 0,
    break_minutes INT DEFAULT 0,
    is_late BOOLEAN DEFAULT false,
    auto_checkout_applied BOOLEAN DEFAULT false,
    UNIQUE(employee_id, date)
);

CREATE TABLE public.employee_permissions (
    employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
    device_id UUID REFERENCES public.devices(id) ON DELETE CASCADE,
    granted_by UUID REFERENCES public.employees(id),
    granted_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (employee_id, device_id)
);

-- INDEXES
CREATE INDEX idx_access_logs_employee_timestamp ON public.access_logs (employee_id, timestamp DESC);
CREATE INDEX idx_attendance_records_employee_date ON public.attendance_records (employee_id, date DESC);
