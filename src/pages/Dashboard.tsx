import { useState, useEffect, useMemo } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { MetricCard } from '@/components/MetricCard';
import { AvatarCircle } from '@/components/AvatarCircle';
import { StatusBadge } from '@/components/StatusBadge';
import { Users, Coffee, Clock, UserCheck, Search } from 'lucide-react';
import { generateLiveEvents, generateOccupancyGrid, generatePeakHoursData } from '@/lib/mock-data';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export default function Dashboard() {
  const [events, setEvents] = useState(generateLiveEvents(20));
  const [occupancy, setOccupancy] = useState(generateOccupancyGrid());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      const newEvents = generateLiveEvents(1);
      setEvents(prev => [...newEvents, ...prev].slice(0, 50));
      setOccupancy(generateOccupancyGrid());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => ({
    inside: occupancy.filter(o => o.status === 'inside').length,
    onBreak: occupancy.filter(o => o.status === 'on_break').length,
    away: occupancy.filter(o => o.status === 'away').length,
    total: occupancy.length,
  }), [occupancy]);

  const peakData = useMemo(() => generatePeakHoursData(), []);

  const filteredOccupancy = useMemo(() => {
    return occupancy.filter(o => {
      if (search && !o.employeeName.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (deptFilter !== 'all' && o.department !== deptFilter) return false;
      return true;
    });
  }, [occupancy, search, statusFilter, deptFilter]);

  const departments = useMemo(() => [...new Set(occupancy.map(o => o.department))], [occupancy]);

  return (
    <DashboardLayout allowedRoles={['super_admin', 'hr_manager']}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Live Occupancy Dashboard</h1>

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
                        <p className="text-xs text-muted-foreground">{evt.department} · {evt.scannerLocation}</p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <StatusBadge variant={evt.direction === 'IN' ? 'in' : 'away'} />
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
                {filteredOccupancy.map(emp => (
                  <div key={emp.employeeId} className="bg-secondary/50 border border-border rounded-lg p-3 hover:border-teal/30 transition-all">
                    <div className="flex items-center gap-3">
                      <AvatarCircle name={emp.employeeName} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{emp.employeeName}</p>
                        <p className="text-xs text-muted-foreground">{emp.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <StatusBadge variant={emp.status} />
                      <span className="text-xs font-mono text-muted-foreground">{emp.duration}</span>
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
