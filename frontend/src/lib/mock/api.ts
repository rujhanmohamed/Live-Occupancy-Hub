// frontend/src/lib/mock/api.ts
import { 
  Employee, Device, AccessLog, AttendanceSummary, 
  PeakTimeData, FloorOccupancy, FilterParams, EmployeeInput, DeviceInput 
} from './types';
import { mockEmployees, mockDevices, mockAccessLogs, mockFloorOccupancy } from './mockData';

// Utility for delays and errors
const simulateNetwork = async <T>(data: T): Promise<T> => {
  const delay = Math.floor(Math.random() * 700) + 300; // 300ms - 1000ms
  await new Promise(resolve => setTimeout(resolve, delay));

  if (Math.random() < 0.05) {
    throw new Error("Network error: Failed to fetch data from the server.");
  }
  return data;
};

// --- Employee APIs ---
export const getEmployees = async (filter?: FilterParams): Promise<Employee[]> => {
  let filtered = [...mockEmployees];
  if (filter?.department) filtered = filtered.filter(e => e.department === filter.department);
  if (filter?.role) filtered = filtered.filter(e => e.role === filter.role);
  if (filter?.search) {
    const search = filter.search.toLowerCase();
    filtered = filtered.filter(e => e.name.toLowerCase().includes(search) || e.email.toLowerCase().includes(search));
  }
  return simulateNetwork(filtered);
};

export const getEmployeeById = async (id: string): Promise<Employee> => {
  const emp = mockEmployees.find(e => e.id === id);
  if (!emp) throw new Error("Employee not found");
  return simulateNetwork(emp);
};

export const addEmployee = async (input: EmployeeInput): Promise<Employee> => {
  const newEmp: Employee = {
    ...input,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toISOString(),
  };
  mockEmployees.push(newEmp);
  return simulateNetwork(newEmp);
};

export const editEmployee = async (id: string, data: EmployeeInput): Promise<Employee> => {
  const index = mockEmployees.findIndex(e => e.id === id);
  if (index === -1) throw new Error("Employee not found");
  mockEmployees[index] = { ...mockEmployees[index], ...data };
  return simulateNetwork(mockEmployees[index]);
};

export const deleteEmployee = async (id: string): Promise<void> => {
  const index = mockEmployees.findIndex(e => e.id === id);
  if (index === -1) throw new Error("Employee not found");
  mockEmployees.splice(index, 1);
  return simulateNetwork(undefined);
};

// --- Device APIs ---
export const getDevices = async (): Promise<Device[]> => simulateNetwork([...mockDevices]);

export const addDevice = async (input: DeviceInput): Promise<Device> => {
  const newDevice: Device = {
    ...input,
    id: 'd' + (mockDevices.length + 1),
    lastPing: null,
    isOnline: false,
    createdAt: new Date().toISOString(),
  };
  mockDevices.push(newDevice);
  return simulateNetwork(newDevice);
};

export const editDevice = async (id: string, input: DeviceInput): Promise<Device> => {
  const index = mockDevices.findIndex(d => d.id === id);
  if (index === -1) throw new Error("Device not found");
  mockDevices[index] = { ...mockDevices[index], ...input };
  return simulateNetwork(mockDevices[index]);
};

export const deleteDevice = async (id: string): Promise<void> => {
  const index = mockDevices.findIndex(d => d.id === id);
  if (index === -1) throw new Error("Device not found");
  mockDevices.splice(index, 1);
  return simulateNetwork(undefined);
};

// --- Attendance APIs ---
export const getAttendanceLogs = async (employeeId?: string, date?: string): Promise<AccessLog[]> => {
  let logs = [...mockAccessLogs];
  if (employeeId) logs = logs.filter(l => l.employeeId === employeeId);
  if (date) logs = logs.filter(l => l.timestamp.startsWith(date));
  return simulateNetwork(logs);
};

export const getAttendanceSummary = async (dateRange: { start: string; end: string }): Promise<AttendanceSummary[]> => {
  // Simplified summary generation
  const summary: AttendanceSummary[] = mockEmployees.map(emp => {
    const empLogs = mockAccessLogs.filter(l => l.employeeId === emp.id && l.timestamp >= dateRange.start && l.timestamp <= dateRange.end);
    const daysPresent = new Set(empLogs.map(l => l.timestamp.split('T')[0])).size;
    return {
      employeeId: emp.id,
      month: dateRange.start.substring(0, 7),
      daysPresent,
      daysAbsent: 22 - daysPresent,
      totalMinutes: daysPresent * 480,
      avgArrivalTime: emp.shiftStart,
      lateDays: Math.floor(Math.random() * 5),
      breakdown: [] // Realistically populated via more complex logic
    };
  });
  return simulateNetwork(summary);
};

export const getPeakTimes = async (): Promise<PeakTimeData> => {
  const peakData: PeakTimeData = {};
  for (let d = 0; d < 7; d++) {
    peakData[d] = {};
    for (let h = 0; h < 24; h++) {
      // Bell curveish for 9am and 6pm
      let count = 0;
      if (h >= 8 && h <= 10) count = Math.floor(Math.random() * 10) + 15;
      else if (h >= 17 && h <= 19) count = Math.floor(Math.random() * 10) + 10;
      else count = Math.floor(Math.random() * 3);
      peakData[d][h] = count;
    }
  }
  return simulateNetwork(peakData);
};

export const getFloorOccupancy = async (): Promise<FloorOccupancy[]> => simulateNetwork([...mockFloorOccupancy]);

// --- Utilities ---
export const calculateEmployeeStatus = (employeeId: string): string => {
  const lastLog = mockAccessLogs.find(l => l.employeeId === employeeId);
  if (!lastLog) return 'OUTSIDE';
  if (lastLog.eventType === 'IN') return 'ACTIVE';
  const diffMin = (new Date().getTime() - new Date(lastLog.timestamp).getTime()) / 60000;
  return diffMin < 30 ? 'ON_BREAK' : 'AWAY';
};
