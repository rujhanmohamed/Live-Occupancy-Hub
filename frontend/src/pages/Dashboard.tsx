import { useState, useEffect, useMemo } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { MetricCard } from '@/components/MetricCard';
import { AvatarCircle } from '@/components/AvatarCircle';
import { StatusBadge } from '@/components/StatusBadge';
import { Users, Coffee, Clock, UserCheck, Search, LogIn, LogOut, Loader2 } from 'lucide-react';
import { attendanceService } from '@/lib/services/attendanceService';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { AccessLog, FloorOccupancy } from '@/lib/mock/types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function timeAgo(timestamp: string) {
  const date = new Date(timestamp);
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export default function Dashboard() {
  const [events, setEvents] = useState<AccessLog[]>([]);
  const [occupancy, setOccupancy] = useState<FloorOccupancy[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [peakData, setPeakData] = useState<any[]>([]);
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [myStatus, setMyStatus] = useState<'IN' | 'OUT'>('OUT');

  useEffect(() => {
    // Initial fetches
    attendanceService.getAttendanceLogs().then(setEvents);
    attendanceService.getFloorOccupancy().then(setOccupancy);
    attendanceService.getEmployees().then(setEmployees);
    attendanceService.getPeakTimes().then(data => {
      // Format peakData for chart (Today - index 0 for example)
      const formatted = Object.entries(data[0] || {}).map(([hour, count]) => ({
        hour: `${hour.padStart(2, '0')}:00`,
        entries: count,
        isCurrent: parseInt(hour) === new Date().getHours()
      }));
      setPeakData(formatted);
    });

    // Sub to live updates
    attendanceService.subscribeLiveEntries((newLog) => {
      setEvents(prev => [newLog, ...prev].slice(0, 50));
      // Refresh occupancy when feed updates
      attendanceService.getFloorOccupancy().then(setOccupancy);
    });

    // Check current user status
    if (user) {
        attendanceService.getAttendanceLogs(user.id).then(logs => {
            setMyStatus(logs[0]?.eventType === 'IN' ? 'IN' : 'OUT');
        });
    }

    return () => attendanceService.unsubscribeLiveEntries();
  }, [user]);

  const handleClockAction = async () => {
    setIsProcessing(true);
    try {
        const result = await attendanceService.clockIn();
        setMyStatus(result.eventType);
        toast.success(`Clocked ${result.eventType === 'IN' ? 'In' : 'Out'} successfully`);
        // Refresh logs to show the new event
        attendanceService.getAttendanceLogs().then(setEvents);
    } catch (err) {
        toast.error('Failed to record status');
    } finally {
        setIsProcessing(false);
    }
  };

  const stats = useMemo(() => ({
    inside: occupancy.reduce((acc, curr) => acc + curr.currentCount, 0),
    onBreak: Math.floor(Math.random() * 5), // Mocking break count as it's not simple to derive from zonas alone
    away: Math.floor(Math.random() * 3),
    total: employees.length,
  }), [occupancy, employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      if (search && !emp.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (deptFilter !== 'all' && emp.department !== deptFilter) return false;
      return true;
    });
  }, [employees, search, deptFilter]);

  const departments = useMemo(() => [...new Set(employees.map(e => e.department))], [employees]);

  return (
    <DashboardLayout allowedRoles={['ADMIN', 'HR', 'USER']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Live Occupancy Dashboard</h1>
            <button 
                onClick={handleClockAction}
                disabled={isProcessing}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 ${
                    myStatus === 'IN' 
                    ? 'bg-amber/10 text-amber border border-amber/20 hover:bg-amber/20' 
                    : 'bg-teal/10 text-teal border border-teal/20 hover:bg-teal/20'
                }`}
            >
                {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : myStatus === 'IN' ? (
                    <><LogOut className="h-4 w-4" /> Clock Out</>
                ) : (
                    <><LogIn className="h-4 w-4" /> Clock In</>
                )}
            </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Currently Inside" value={stats.inside} icon={Users} variant="teal" pulse />
          <MetricCard title="On Break" value={stats.onBreak} icon={Coffee} variant="amber" subtitle="< 30 min" />
          <MetricCard title="Away" value={stats.away} icon={Clock} variant="muted" subtitle="> 30 min" />
          <MetricCard title="Total Registered" value={stats.total} icon={UserCheck} />
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Live Feed */}
          <div className="lg:col-span-4">
            <div className="bg-card border border-border rounded-lg">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Live Entry/Exit Feed</h2>
                <span className="h-2 w-2 rounded-full bg-teal animate-live-pulse" />
              </div>
              <div className="max-h-[500px] overflow-y-auto divide-y divide-border">
                {events.map(evt => (
                  <div key={evt.id} className="p-3 animate-slide-in hover:bg-secondary/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <AvatarCircle name={evt.employeeName} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{evt.employeeName}</p>
                        <p className="text-xs text-muted-foreground">{evt.department} · {evt.deviceLocation}</p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <StatusBadge variant={evt.eventType === 'IN' ? 'in' : 'away'} />
                        <span className="text-xs font-mono text-muted-foreground">{timeAgo(evt.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Occupancy Grid */}
          <div className="lg:col-span-8">
            <div className="bg-card border border-border rounded-lg">
              <div className="p-4 border-b border-border">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search employees..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-teal/50"
                    />
                  </div>
                  <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50">
                    <option value="all">All Status</option>
                    <option value="inside">Inside</option>
                    <option value="on_break">On Break</option>
                    <option value="away">Away</option>
                    <option value="out">Out</option>
                  </select>
                  <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50">
                    <option value="all">All Departments</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto">
                {filteredEmployees.map(emp => (
                  <div key={emp.id} className="bg-secondary/50 border border-border rounded-lg p-3 hover:border-teal/30 transition-all">
                    <div className="flex items-center gap-3">
                      <AvatarCircle name={emp.name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{emp.name}</p>
                        <p className="text-xs text-muted-foreground">{emp.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <StatusBadge variant={attendanceService.calculateEmployeeStatus(emp.id).toLowerCase() as any} />
                      <span className="text-xs font-mono text-muted-foreground">--</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Peak Hours Chart */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Peak Hours — Today</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={peakData}>
              <XAxis dataKey="hour" tick={{ fill: 'hsl(218, 11%, 65%)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: 'hsl(218, 11%, 65%)', fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
              <Tooltip
                contentStyle={{ backgroundColor: 'hsl(228, 18%, 12%)', border: '1px solid hsl(228, 15%, 22%)', borderRadius: '8px', color: 'hsl(220, 14%, 90%)' }}
                labelStyle={{ color: 'hsl(218, 11%, 65%)' }}
              />
              <Bar dataKey="entries" radius={[4, 4, 0, 0]}>
                {peakData.map((entry, i) => (
                  <Cell key={i} fill={entry.isCurrent ? 'hsl(168, 100%, 39%)' : 'hsl(228, 22%, 25%)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
}
