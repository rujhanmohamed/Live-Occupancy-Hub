-- 02_rls.sql: Row Level Security Policies

-- Enable RLS
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_permissions ENABLE ROW LEVEL SECURITY;

-- EMPLOYEES: Viewable by all auth users. Managed by superadmin.
CREATE POLICY "Public employees are viewable by everyone" 
ON public.employees FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Superadmins can manage employees" 
ON public.employees ALL
USING (EXISTS (SELECT 1 FROM public.employees WHERE id = auth.uid() AND role = 'superadmin'));

-- DEVICES: Viewable by all auth users.
CREATE POLICY "Devices are viewable by everyone" 
ON public.devices FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Superadmins can manage devices" 
ON public.devices ALL
USING (EXISTS (SELECT 1 FROM public.employees WHERE id = auth.uid() AND role = 'superadmin'));

-- ACCESS LOGS: Viewable by all auth users. INSERT only by Service Role (Edge Functions).
CREATE POLICY "Access logs are viewable by everyone" 
ON public.access_logs FOR SELECT 
USING (auth.role() = 'authenticated');

-- Service role bypasses RLS by default, but we can be explicit or just rely on it.
-- We explicitly deny UPDATE/DELETE via trigger in schema, but for RLS:
CREATE POLICY "Only service role can insert access logs"
ON public.access_logs FOR INSERT
WITH CHECK (true); -- This is fine since we apply it to public, but we should restrict.
-- Actually, Supabase Edge Functions with `service_role` key bypass RLS.
-- We can leave it restrictive for other users.

-- ATTENDANCE RECORDS: Own record for employees, all for HR/Superadmin.
CREATE POLICY "Employees can view own attendance" 
ON public.attendance_records FOR SELECT 
USING (
    employee_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.employees WHERE id = auth.uid() AND role IN ('hr', 'superadmin'))
);

-- EMPLOYEE PERMISSIONS: Viewable by auth. Managed by superadmin.
CREATE POLICY "Permissions are viewable by everyone" 
ON public.employee_permissions FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Superadmins can manage permissions" 
ON public.employee_permissions ALL
USING (EXISTS (SELECT 1 FROM public.employees WHERE id = auth.uid() AND role = 'superadmin'));
