// frontend/src/lib/mock/mockData.ts
import { Employee, Device, AccessLog, FloorOccupancy } from './types';

export const departments = ['Engineering', 'HR', 'Marketing', 'Operations'];

export const mockEmployees: Employee[] = [
  { id: '1', name: 'John Doe', email: 'john@enterprise.com', department: 'Engineering', role: 'superadmin', fingerprintId: 'FP_0001', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=1', createdAt: '2024-01-01' },
  { id: '2', name: 'Jane Smith', email: 'jane@enterprise.com', department: 'HR', role: 'hr', fingerprintId: 'FP_0002', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=2', createdAt: '2024-01-02' },
  { id: '3', name: 'Alice Brown', email: 'alice@enterprise.com', department: 'Marketing', role: 'employee', fingerprintId: 'FP_0003', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=3', createdAt: '2024-01-05' },
  { id: '4', name: 'Bob White', email: 'bob@enterprise.com', department: 'Operations', role: 'employee', fingerprintId: 'FP_0004', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=4', createdAt: '2024-01-10' },
  { id: '5', name: 'Charlie Green', email: 'charlie@enterprise.com', department: 'Engineering', role: 'employee', fingerprintId: 'FP_0005', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=5', createdAt: '2024-01-12' },
  { id: '6', name: 'David Blue', email: 'david@enterprise.com', department: 'HR', role: 'employee', fingerprintId: 'FP_0006', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=6', createdAt: '2024-01-15' },
  { id: '7', name: 'Eve Yellow', email: 'eve@enterprise.com', department: 'Marketing', role: 'employee', fingerprintId: 'FP_0007', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=7', createdAt: '2024-01-20' },
  { id: '8', name: 'Frank Red', email: 'frank@enterprise.com', department: 'Operations', role: 'employee', fingerprintId: 'FP_0008', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=8', createdAt: '2024-01-25' },
  { id: '9', name: 'Grace Black', email: 'grace@enterprise.com', department: 'Engineering', role: 'employee', fingerprintId: 'FP_0009', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=9', createdAt: '2024-02-01' },
  { id: '10', name: 'Hank Gray', email: 'hank@enterprise.com', department: 'HR', role: 'employee', fingerprintId: 'FP_0010', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=10', createdAt: '2024-02-05' },
  { id: '11', name: 'Ivy Purple', email: 'ivy@enterprise.com', department: 'Marketing', role: 'employee', fingerprintId: 'FP_0011', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=11', createdAt: '2024-02-10' },
  { id: '12', name: 'Jack Silver', email: 'jack@enterprise.com', department: 'Operations', role: 'employee', fingerprintId: 'FP_0012', shiftStart: '10:00:00', shiftEnd: '19:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=12', createdAt: '2024-02-15' },
  { id: '13', name: 'Karen Gold', email: 'karen@enterprise.com', department: 'Engineering', role: 'employee', fingerprintId: 'FP_0013', shiftStart: '08:00:00', shiftEnd: '17:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=13', createdAt: '2024-02-20' },
  { id: '14', name: 'Leo Bronze', email: 'leo@enterprise.com', department: 'HR', role: 'employee', fingerprintId: 'FP_0014', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=14', createdAt: '2024-02-25' },
  { id: '15', name: 'Mia Diamond', email: 'mia@enterprise.com', department: 'Marketing', role: 'employee', fingerprintId: 'FP_0015', shiftStart: '09:00:00', shiftEnd: '18:00:00', isActive: true, avatar: 'https://i.pravatar.cc/150?u=15', createdAt: '2024-03-01' },
];

export const mockDevices: Device[] = [
  { id: 'd1', name: 'Main Gate', location: 'Main Entrance', directionMode: 'smart_toggle', lastPing: '2024-04-04T12:00:00Z', isOnline: true, createdAt: '2024-01-01' },
  { id: 'd2', name: 'Side Door', location: 'Side Entrance', directionMode: 'smart_toggle', lastPing: '2024-04-04T12:05:00Z', isOnline: true, createdAt: '2024-01-01' },
  { id: 'd3', name: 'Server Room', location: 'IT Wing', directionMode: 'entry_only', lastPing: '2024-04-04T12:10:00Z', isOnline: true, createdAt: '2024-01-01' },
];

export const mockFloorOccupancy: FloorOccupancy[] = [
  { zoneId: 'z1', zoneName: 'Engineering Lab', currentCount: 12, capacity: 25, status: 'SAFE' },
  { zoneId: 'z2', zoneName: 'Executive Suite', currentCount: 5, capacity: 6, status: 'WARNING' },
  { zoneId: 'z3', zoneName: 'Cafeteria', currentCount: 45, capacity: 50, status: 'CRITICAL' },
  { zoneId: 'z4', zoneName: 'Conference Hub', currentCount: 10, capacity: 30, status: 'SAFE' },
  { zoneId: 'z5', zoneName: 'HR Offices', currentCount: 8, capacity: 15, status: 'SAFE' },
  { zoneId: 'z6', zoneName: 'Data Center', currentCount: 2, capacity: 5, status: 'SAFE' },
];

// Generate 30 days of logs for each employee
const generateLogs = (): AccessLog[] => {
  const logs: AccessLog[] = [];
  const now = new Date();
  
  for (let d = 0; d < 30; d++) {
    const date = new Date();
    date.setDate(now.getDate() - d);
    const dateStr = date.toISOString().split('T')[0];
    
    // Skip weekends with 80% chance
    if ((date.getDay() === 0 || date.getDay() === 6) && Math.random() < 0.8) continue;

    mockEmployees.forEach(emp => {
      // IN log
      const lateness = (Math.random() * 40 - 10); // -10 to 30 mins
      const inTime = new Date(dateStr + 'T' + emp.shiftStart);
      inTime.setMinutes(inTime.getMinutes() + lateness);
      
      logs.push({
        id: `l-in-${emp.id}-${d}`,
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        deviceId: 'd1',
        deviceLocation: 'Main Entrance',
        eventType: 'IN',
        timestamp: inTime.toISOString(),
        isAutoGenerated: false,
        avatar: emp.avatar
      });

      // OUT log (90% chance)
      if (Math.random() < 0.9) {
        const outTime = new Date(dateStr + 'T' + emp.shiftEnd);
        outTime.setMinutes(outTime.getMinutes() + (Math.random() * 30));
        
        logs.push({
          id: `l-out-${emp.id}-${d}`,
          employeeId: emp.id,
          employeeName: emp.name,
          department: emp.department,
          deviceId: 'd1',
          deviceLocation: 'Main Entrance',
          eventType: 'OUT',
          timestamp: outTime.toISOString(),
          isAutoGenerated: false,
          avatar: emp.avatar
        });
      }
    });
  }
  return logs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const mockAccessLogs = generateLogs();
