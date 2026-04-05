"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// backend/src/routes/attendance.ts
const express_1 = require("express");
const client_1 = require("@prisma/client");
const supabase_js_1 = require("@supabase/supabase-js");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
const supabase = (0, supabase_js_1.createClient)(process.env.SUPABASE_URL || '', process.env.SUPABASE_SERVICE_ROLE_KEY || '');
// (A) POST /receive-event
const ReceiveEventSchema = zod_1.z.object({
    fingerprint_id: zod_1.z.string(),
    device_id: zod_1.z.string().uuid(),
    device_timestamp: zod_1.z.string().optional()
});
router.post('/receive-event', async (req, res) => {
    try {
        const { fingerprint_id, device_id, device_timestamp } = ReceiveEventSchema.parse(req.body);
        // 1. Look up employee
        const employee = await prisma.employee.findUnique({
            where: { fingerprintId: fingerprint_id }
        });
        if (!employee)
            return res.status(404).json({ error: 'Employee not found' });
        // 2. Check permission
        const permission = await prisma.employeePermission.findUnique({
            where: { employeeId_deviceId: { employeeId: employee.id, deviceId: device_id } }
        });
        if (!permission)
            return res.status(403).json({ error: 'Permission denied' });
        // 3. Get last access log for deduplication and smart toggle
        const lastLog = await prisma.accessLog.findFirst({
            where: { employeeId: employee.id },
            orderBy: { timestamp: 'desc' }
        });
        // 4. Deduplicate (5 seconds)
        const nowTs = new Date().getTime();
        if (lastLog && (nowTs - new Date(lastLog.timestamp).getTime() < 5000)) {
            return res.json({ success: true, skipped: true, reason: 'deduplicated' });
        }
        // 5. Smart Toggle
        const eventType = (lastLog?.eventType === 'IN') ? 'OUT' : 'IN';
        const timestamp = device_timestamp || new Date().toISOString();
        // 6. Insert Log
        const newLog = await prisma.accessLog.create({
            data: {
                employeeId: employee.id,
                deviceId: device_id,
                eventType: eventType,
                timestamp,
                sourceDeviceTimestamp: device_timestamp
            }
        });
        // 7. Update Attendance Record (simplified call, normally a stored procedure or service logic)
        // For now, let's just return success. In a real system, you'd calculate stats here.
        // 8. Broadcast to Realtime
        const { data: device } = await supabase.from('devices').select('location').eq('id', device_id).single();
        await supabase.channel('occupancy:live').send({
            type: 'broadcast',
            event: 'event',
            payload: {
                employee_id: employee.id,
                employee_name: employee.name,
                department: employee.department,
                eventType,
                deviceLocation: device?.location || 'Unknown',
                timestamp
            }
        });
        res.json({ success: true, employee_name: employee.name, eventType, timestamp });
    }
    catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Bad request' });
    }
});
// (B) GET /live-occupancy
router.get('/live-occupancy', async (req, res) => {
    try {
        const employees = await prisma.employee.findMany({
            where: { isActive: true },
            include: {
                accessLogs: {
                    orderBy: { timestamp: 'desc' },
                    take: 1,
                    include: { device: true }
                }
            }
        });
        const data = employees.map(emp => {
            const lastLog = emp.accessLogs[0];
            return {
                id: emp.id,
                name: emp.name,
                department: emp.department,
                status: lastLog?.eventType === 'IN' ? 'ACTIVE' : 'OUTSIDE',
                lastSeenDevice: lastLog?.device?.location || 'N/A',
                timestamp: lastLog?.timestamp
            };
        });
        res.json(data);
    }
    catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// (C) GET /monthly-report
router.get('/monthly-report', async (req, res) => {
    const { employee_id, month } = req.query;
    // Simplified for demo
    res.json({ employee_id, month, totalHours: 160, daysPresent: 20 });
});
exports.default = router;
