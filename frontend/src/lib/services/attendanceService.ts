// frontend/src/lib/services/attendanceService.ts
/**
 * Attendance Service Layer
 * This abstracts the data fetching logic so we can swap between
 * Mock data and the real Supabase backend easily.
 */
import * as mockApi from '../mock/api';
import * as mockWs from '../mock/websocket';
import { 
  Employee, Device, AccessLog, AttendanceSummary, 
  PeakTimeData, FloorOccupancy, FilterParams, EmployeeInput, DeviceInput 
} from '../mock/types';

import axios from 'axios';

const USE_MOCK = false; // Toggle this to swap between implementations
const API_BASE_URL = 'http://localhost:3000/api';

// Helper to get Auth Header
const getAuthHeader = () => {
  const token = localStorage.getItem('occutrack_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const attendanceService = {
  // --- Employees ---
  getEmployees: async (filter?: FilterParams): Promise<Employee[]> => {
    if (USE_MOCK) return mockApi.getEmployees(filter);
    
    const response = await axios.get(`${API_BASE_URL}/employees`, {
      headers: getAuthHeader(),
      params: filter
    });
    return response.data;
  },

  getEmployeeById: async (id: string): Promise<Employee> => {
    if (USE_MOCK) return mockApi.getEmployeeById(id);
    const response = await axios.get(`${API_BASE_URL}/employees/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  addEmployee: async (input: EmployeeInput): Promise<Employee> => {
    if (USE_MOCK) return mockApi.addEmployee(input);
    const response = await axios.post(`${API_BASE_URL}/employees`, input, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  editEmployee: async (id: string, data: EmployeeInput): Promise<Employee> => {
    if (USE_MOCK) return mockApi.editEmployee(id, data);
    const response = await axios.patch(`${API_BASE_URL}/employees/${id}`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  deleteEmployee: async (id: string): Promise<void> => {
    if (USE_MOCK) return mockApi.deleteEmployee(id);
    await axios.delete(`${API_BASE_URL}/employees/${id}`, {
      headers: getAuthHeader()
    });
  },

  // --- Devices ---
  getDevices: async (): Promise<Device[]> => {
    if (USE_MOCK) return mockApi.getDevices();
    const response = await axios.get(`${API_BASE_URL}/devices`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  addDevice: async (input: DeviceInput): Promise<Device> => {
    if (USE_MOCK) return mockApi.addDevice(input);
    const response = await axios.post(`${API_BASE_URL}/devices`, input, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // --- Attendance & Reporting ---
  getAttendanceLogs: async (employeeId?: string, date?: string): Promise<AccessLog[]> => {
    if (USE_MOCK) return mockApi.getAttendanceLogs(employeeId, date);
    // Note: This endpoint might need to be refined on the backend for logs specifically
    const response = await axios.get(`${API_BASE_URL}/attendance/all-logs`, {
        headers: getAuthHeader()
    });
    return response.data;
  },

  getAttendanceSummary: async (dateRange: { start: string; end: string }): Promise<any> => {
    if (USE_MOCK) return mockApi.getAttendanceSummary(dateRange);
    const response = await axios.get(`${API_BASE_URL}/attendance/stats`, {
      headers: getAuthHeader()
    });
    // Partial mapping for Dashboard stats
    return {
        presentCount: response.data.presentCount,
        absentCount: response.data.totalEmployees - response.data.presentCount,
        avgHours: response.data.avgHours,
        complianceRate: response.data.complianceRate
    };
  },

  getPeakTimes: async (): Promise<PeakTimeData> => {
    if (USE_MOCK) return mockApi.getPeakTimes();
    const response = await axios.get(`${API_BASE_URL}/attendance/peak-times`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getFloorOccupancy: async (): Promise<FloorOccupancy[]> => {
    if (USE_MOCK) return mockApi.getFloorOccupancy();
    const response = await axios.get(`${API_BASE_URL}/attendance/floor-occupancy`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // --- Realtime / WebSocket ---
  subscribeLiveEntries: (callback: (entry: AccessLog) => void) => {
    if (USE_MOCK) return mockWs.subscribeLiveEntries(callback);
    // Real: supabase.channel('occupancy:live').on('broadcast', ...).subscribe();
  },

  unsubscribeLiveEntries: () => {
    if (USE_MOCK) return mockWs.unsubscribeLiveEntries();
  },

  calculateEmployeeStatus: (employeeId: string): string => {
    if (USE_MOCK) return mockApi.calculateEmployeeStatus(employeeId);
    return 'OUTSIDE';
  },

  // --- Digital Clock In/Out ---
  clockIn: async (): Promise<{ eventType: 'IN' | 'OUT'; timestamp: string; location: string }> => {
    const response = await axios.post(`${API_BASE_URL}/attendance/clock-in-out`, {}, {
        headers: getAuthHeader()
    });
    return response.data;
  }
};
