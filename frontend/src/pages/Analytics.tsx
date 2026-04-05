import { useMemo, useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { AvatarCircle } from '@/components/AvatarCircle';
import { attendanceService } from '@/lib/services/attendanceService';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const chartTooltipStyle = {
  contentStyle: { backgroundColor: 'hsl(228, 18%, 12%)', border: '1px solid hsl(228, 15%, 22%)', borderRadius: '8px', color: 'hsl(220, 14%, 90%)' },
  labelStyle: { color: 'hsl(218, 11%, 65%)' },
};

function getHeatColor(count: number) {
  if (count === 0) return 'bg-secondary/20';
  if (count < 5) return 'bg-teal/10';
  if (count < 10) return 'bg-teal/20';
  if (count < 20) return 'bg-teal/40';
  if (count < 30) return 'bg-teal/60';
  return 'bg-teal/80';
}

export default function Analytics() {
  const [heatmap, setHeatmap] = useState<any[]>([]);
  const [deptTrend, setDeptTrend] = useState<any[]>([]);
  const [lateTrend, setLateTrend] = useState<any[]>([]);
  const [topEarly, setTopEarly] = useState<any[]>([]);
  const [topLate, setTopLate] = useState<any[]>([]);

  useEffect(() => {
    attendanceService.getPeakTimes().then(data => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const formatted = days.map((day, d) => ({
        day,
        hours: Object.entries(data[d] || {}).map(([hour, count]) => ({
          hour: parseInt(hour),
          count
        }))
      }));
      setHeatmap(formatted);
    });

    // Mocking trends for now as the service doesn't have a trend API yet
    setDeptTrend(Array.from({ length: 30 }, (_, i) => ({
        date: `Day ${i + 1}`,
        Engineering: 30 + Math.random() * 40,
        Marketing: 20 + Math.random() * 30,
        HR: 10 + Math.random() * 20,
        Operations: 25 + Math.random() * 35
    })));

    setLateTrend(Array.from({ length: 8 }, (_, i) => ({
        week: `W${i + 1}`,
        lateArrivals: 5 + Math.floor(Math.random() * 15)
    })));

    attendanceService.getEmployees().then(emps => {
        setTopEarly(emps.slice(0, 5).map(e => ({ ...e, avgArrival: '08:' + (10 + Math.floor(Math.random() * 30)) })));
        setTopLate(emps.slice(5, 10).map(e => ({ ...e, avgDeparture: '18:' + (10 + Math.floor(Math.random() * 30)) })));
    });
  }, []);

  return (
    <DashboardLayout allowedRoles={['ADMIN', 'HR']}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>

        {/* Heatmap */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Peak Entry Heatmap — Last 7 Days</h2>
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              <div className="grid gap-1" style={{ gridTemplateColumns: '60px repeat(24, 1fr)' }}>
                <div />
                {Array.from({ length: 24 }, (_, h) => (
                  <div key={h} className="text-center text-[10px] font-mono text-muted-foreground">{String(h).padStart(2, '0')}</div>
                ))}
                {heatmap.map(day => (
                  <>
                    <div key={day.day} className="text-xs font-medium text-muted-foreground flex items-center">{day.day}</div>
                    {day.hours.map(cell => (
                      <div
                        key={`${day.day}-${cell.hour}`}
                        className={`aspect-square rounded-sm ${getHeatColor(cell.count)} transition-colors hover:ring-1 hover:ring-teal/50`}
                        title={`${day.day} ${String(cell.hour).padStart(2, '0')}:00 — ${cell.count} entries`}
                      />
                    ))}
                  </>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-muted-foreground">Less</span>
            {['bg-secondary/20', 'bg-teal/10', 'bg-teal/20', 'bg-teal/40', 'bg-teal/60', 'bg-teal/80'].map((c, i) => (
              <div key={i} className={`h-3 w-3 rounded-sm ${c}`} />
            ))}
            <span className="text-xs text-muted-foreground">More</span>
          </div>
        </div>

        {/* Department Occupancy + Late Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Department Occupancy Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={deptTrend}>
                <XAxis dataKey="date" tick={{ fill: 'hsl(218, 11%, 65%)', fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: 'hsl(218, 11%, 65%)', fontSize: 10 }} tickLine={false} axisLine={false} width={30} />
                <Tooltip {...chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="Engineering" stroke="hsl(168, 100%, 39%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Marketing" stroke="hsl(38, 92%, 50%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Sales" stroke="hsl(280, 65%, 60%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="HR" stroke="hsl(0, 84%, 60%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Late Arrivals — Weekly</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={lateTrend}>
                <XAxis dataKey="week" tick={{ fill: 'hsl(218, 11%, 65%)', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: 'hsl(218, 11%, 65%)', fontSize: 10 }} tickLine={false} axisLine={false} width={30} />
                <Tooltip {...chartTooltipStyle} />
                <Bar dataKey="lateArrivals" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leaderboards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">🏆 Top 10 Earliest Arrivers</h2>
            <div className="space-y-2">
              {topEarly.map((emp, i) => (
                <div key={emp.id} className="flex items-center gap-3 bg-secondary/30 rounded-lg px-3 py-2">
                  <span className="text-xs font-mono text-teal w-5">{i + 1}</span>
                  <AvatarCircle name={emp.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{emp.name}</p>
                    <p className="text-xs text-muted-foreground">{emp.department}</p>
                  </div>
                  <span className="text-sm font-mono text-teal font-semibold">{emp.avgArrival}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">🌙 Top 10 Latest Leavers</h2>
            <div className="space-y-2">
              {topLate.map((emp, i) => (
                <div key={emp.id} className="flex items-center gap-3 bg-secondary/30 rounded-lg px-3 py-2">
                  <span className="text-xs font-mono text-amber w-5">{i + 1}</span>
                  <AvatarCircle name={emp.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{emp.name}</p>
                    <p className="text-xs text-muted-foreground">{emp.department}</p>
                  </div>
                  <span className="text-sm font-mono text-amber font-semibold">{emp.avgDeparture}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
