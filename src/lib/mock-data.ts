// Mock data for OccuTrack demo

export type UserRole = 'super_admin' | 'hr_manager' | 'employee';

export interface User {
  id: string;
  name: string;
  employeeCode: string;
  email: string;
  department: string;
  role: UserRole;
  avatar?: string;
}

export interface DoorEvent {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  direction: 'IN' | 'OUT';
  timestamp: Date;
  scannerLocation: string;
}

export interface OccupancyStatus {
  employeeId: string;
  employeeName: string;
  department: string;
  status: 'inside' | 'on_break' | 'away' | 'out';
  since: Date;
  duration: string;
}

export interface AttendanceRecord {
  id: string;
  employeeName: string;
  employeeCode: string;
  date: string;
  firstEntry: string;
  lastExit: string;
  totalPresent: string;
  breakTime: string;
  awayTime: string;
  status: 'Present' | 'Late' | 'Absent' | 'Half Day';
  corrected: boolean;
  events: { time: string; direction: 'IN' | 'OUT'; scanner: string }[];
}

export interface Scanner {
  id: string;
  name: string;
  location: string;
  type: 'entry_only' | 'exit_only' | 'bidirectional';
  status: 'online' | 'offline';
  lastHeartbeat: Date;
}

const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Design', 'Legal'];
const firstNames = ['Arun', 'Priya', 'Vikram', 'Neha', 'Raj', 'Sanya', 'Amit', 'Meera', 'Karan', 'Divya', 'Rohan', 'Ananya', 'Suresh', 'Kavita', 'Nikhil', 'Pooja', 'Deepak', 'Ritika', 'Manish', 'Shreya'];
const lastNames = ['Sharma', 'Patel', 'Kumar', 'Singh', 'Gupta', 'Joshi', 'Verma', 'Reddy', 'Nair', 'Desai', 'Mehta', 'Iyer', 'Bose', 'Das', 'Rao'];
const scannerLocations = ['Main Entrance', 'East Wing', 'West Wing', 'Parking Gate', 'Cafeteria', 'Lab Access'];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const mockUsers: User[] = Array.from({ length: 20 }, (_, i) => ({
  id: `emp-${String(i + 1).padStart(3, '0')}`,
  name: `${randomFrom(firstNames)} ${randomFrom(lastNames)}`,
  employeeCode: `EMP${String(i + 1).padStart(4, '0')}`,
  email: `employee${i + 1}@company.com`,
  department: randomFrom(departments),
  role: i === 0 ? 'super_admin' : i < 3 ? 'hr_manager' : 'employee',
}));

export function generateLiveEvents(count: number): DoorEvent[] {
  return Array.from({ length: count }, (_, i) => {
    const emp = randomFrom(mockUsers);
    return {
      id: `evt-${Date.now()}-${i}`,
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      direction: (Math.random() > 0.5 ? 'IN' : 'OUT') as 'IN' | 'OUT',
      timestamp: new Date(Date.now() - Math.random() * 3600000),
      scannerLocation: randomFrom(scannerLocations),
    };
  }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export function generateOccupancyGrid(): OccupancyStatus[] {
  const statuses: OccupancyStatus['status'][] = ['inside', 'on_break', 'away', 'out'];
  const weights = [0.5, 0.15, 0.1, 0.25];
  return mockUsers.map(emp => {
    const rand = Math.random();
    let cumulative = 0;
    let status: OccupancyStatus['status'] = 'out';
    for (let j = 0; j < weights.length; j++) {
      cumulative += weights[j];
      if (rand < cumulative) { status = statuses[j]; break; }
    }
    const mins = Math.floor(Math.random() * 480);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      status,
      since: new Date(Date.now() - mins * 60000),
      duration: status === 'inside' ? `${h}h ${m}m` : status === 'on_break' ? `${m}m` : '--',
    };
  });
}

export function generateAttendanceRecords(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  for (let d = 0; d < 7; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    const dateStr = date.toISOString().split('T')[0];
    for (const emp of mockUsers.slice(0, 15)) {
      const isAbsent = Math.random() < 0.1;
      const isLate = !isAbsent && Math.random() < 0.2;
      const entryH = isLate ? 9 + Math.floor(Math.random() * 2) : 8 + Math.floor(Math.random() * 1);
      const entryM = Math.floor(Math.random() * 60);
      const exitH = 17 + Math.floor(Math.random() * 3);
      const exitM = Math.floor(Math.random() * 60);
      records.push({
        id: `att-${emp.id}-${dateStr}`,
        employeeName: emp.name,
        employeeCode: emp.employeeCode,
        date: dateStr,
        firstEntry: isAbsent ? '--' : `${String(entryH).padStart(2,'0')}:${String(entryM).padStart(2,'0')}`,
        lastExit: isAbsent ? '--' : `${String(exitH).padStart(2,'0')}:${String(exitM).padStart(2,'0')}`,
        totalPresent: isAbsent ? '00:00' : `${String(exitH - entryH).padStart(2,'0')}:${String(Math.abs(exitM - entryM)).padStart(2,'0')}`,
        breakTime: isAbsent ? '00:00' : `00:${String(15 + Math.floor(Math.random() * 30)).padStart(2,'0')}`,
        awayTime: isAbsent ? '00:00' : `00:${String(Math.floor(Math.random() * 20)).padStart(2,'0')}`,
        status: isAbsent ? 'Absent' : isLate ? 'Late' : exitH < 14 ? 'Half Day' : 'Present',
        corrected: Math.random() < 0.1,
        events: isAbsent ? [] : [
          { time: `${String(entryH).padStart(2,'0')}:${String(entryM).padStart(2,'0')}`, direction: 'IN', scanner: 'Main Entrance' },
          { time: `12:${String(30 + Math.floor(Math.random() * 15)).padStart(2,'0')}`, direction: 'OUT', scanner: 'Cafeteria' },
          { time: `13:${String(Math.floor(Math.random() * 15)).padStart(2,'0')}`, direction: 'IN', scanner: 'Cafeteria' },
          { time: `${String(exitH).padStart(2,'0')}:${String(exitM).padStart(2,'0')}`, direction: 'OUT', scanner: 'Main Entrance' },
        ],
      });
    }
  }
  return records;
}

export function generatePeakHoursData() {
  return Array.from({ length: 17 }, (_, i) => {
    const hour = 6 + i;
    const isPeak = hour >= 8 && hour <= 10;
    const isEvening = hour >= 17 && hour <= 19;
    return {
      hour: `${String(hour).padStart(2, '0')}:00`,
      entries: isPeak ? 15 + Math.floor(Math.random() * 20) : isEvening ? 10 + Math.floor(Math.random() * 15) : Math.floor(Math.random() * 8),
      isCurrent: hour === new Date().getHours(),
    };
  });
}

export const mockScanners: Scanner[] = scannerLocations.map((loc, i) => ({
  id: `scanner-${i + 1}`,
  name: `SCN-${String(i + 1).padStart(3, '0')}`,
  location: loc,
  type: i < 2 ? 'bidirectional' : i < 4 ? 'entry_only' : 'exit_only',
  status: Math.random() > 0.15 ? 'online' : 'offline',
  lastHeartbeat: new Date(Date.now() - Math.random() * (Math.random() > 0.85 ? 3600000 : 30000)),
}));

export function generateHeatmapData() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(day => ({
    day,
    hours: Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      count: h >= 6 && h <= 22
        ? (h >= 8 && h <= 10 ? 20 + Math.floor(Math.random() * 15) : h >= 17 && h <= 19 ? 12 + Math.floor(Math.random() * 10) : Math.floor(Math.random() * 10))
        : Math.floor(Math.random() * 2),
    })),
  }));
}

export function generateDeptOccupancyTrend() {
  const depts = ['Engineering', 'Marketing', 'Sales', 'HR'];
  return Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    const entry: Record<string, any> = { date: date.toLocaleDateString('en', { month: 'short', day: 'numeric' }) };
    depts.forEach(d => { entry[d] = 30 + Math.floor(Math.random() * 40); });
    return entry;
  });
}

export function generateLateArrivalTrend() {
  return Array.from({ length: 12 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (11 - i) * 7);
    return {
      week: `W${date.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`,
      lateArrivals: 3 + Math.floor(Math.random() * 12),
    };
  });
}

export const topEarlyArrivers = mockUsers.slice(0, 10).map((u, i) => ({
  ...u,
  avgArrival: `07:${String(10 + i * 4).padStart(2, '0')}`,
}));

export const topLateLeaders = mockUsers.slice(5, 15).map((u, i) => ({
  ...u,
  avgDeparture: `${20 - i}:${String(30 + Math.floor(Math.random() * 29)).padStart(2, '0')}`,
}));
