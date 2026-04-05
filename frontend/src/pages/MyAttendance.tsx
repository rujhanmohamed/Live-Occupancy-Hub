import { useMemo, useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { MetricCard } from '@/components/MetricCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/lib/auth-context';
import { Clock, TrendingUp, AlertTriangle, Calendar, Fingerprint, LogIn, LogOut, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { attendanceService } from '@/lib/services/attendanceService';
import { toast } from 'sonner';

const daysInMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
};

function generateCalendarData() {
  const now = new Date();
  const total = daysInMonth();
  return Array.from({ length: total }, (_, i) => {
    const day = i + 1;
    const date = new Date(now.getFullYear(), now.getMonth(), day);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const isPast = day <= now.getDate();
    const rand = Math.random();
    const status = isWeekend ? 'weekend' : !isPast ? 'future' : rand < 0.7 ? 'present' : rand < 0.85 ? 'late' : rand < 0.95 ? 'half_day' : 'absent';
    return { day, status, date };
  });
}

const calendarColors: Record<string, string> = {
  present: 'bg-teal/20 text-teal border-teal/30',
  late: 'bg-amber/20 text-amber border-amber/30',
  absent: 'bg-danger/20 text-danger border-danger/30',
  half_day: 'bg-amber/10 text-amber border-amber/20',
  weekend: 'bg-secondary/30 text-muted-foreground border-border',
  future: 'bg-secondary/10 text-muted-foreground/50 border-border/50',
};

export default function MyAttendance() {
  const { user } = useAuth();
  const calendar = useMemo(generateCalendarData, []);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [currentStatus, setCurrentStatus] = useState<'IN' | 'OUT' | 'LOADING'>('LOADING');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (user) {
        attendanceService.getAttendanceLogs(user.id).then(logs => {
            const lastLog = logs[0]; // Already ordered by desc on backend
            setCurrentStatus(lastLog?.eventType === 'IN' ? 'IN' : 'OUT');
        }).catch(() => setCurrentStatus('OUT'));
    }
  }, [user]);

  const handleClockAction = async () => {
    setIsProcessing(true);
    try {
        const result = await attendanceService.clockIn();
        setCurrentStatus(result.eventType);
        toast.success(`Successfully clocked ${result.eventType === 'IN' ? 'In' : 'Out'}`);
    } catch (err) {
        toast.error('Terminal error: Failed to record action');
    } finally {
        setIsProcessing(false);
    }
  };

  const donutData = [
    { name: 'At Desk', value: 68, color: 'hsl(168, 100%, 39%)' },
    { name: 'In Building', value: 32, color: 'hsl(38, 92%, 50%)' },
  ];

  const daysLate = calendar.filter(d => d.status === 'late').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-foreground">My Attendance — {user?.name}</h1>
            
            {/* Quick Action Clock In/Out */}
            <div className="flex items-center gap-4 bg-card border border-border p-2 pr-4 rounded-xl shadow-sm">
                <div className={`p-2.5 rounded-lg ${currentStatus === 'IN' ? 'bg-amber/10 text-amber' : 'bg-teal/10 text-teal'}`}>
                    <Fingerprint className="h-5 w-5" />
                </div>
                <div className="hidden sm:block">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Current Status</p>
                    <p className="text-sm font-semibold text-foreground">{currentStatus === 'IN' ? 'Working' : 'Outside'}</p>
                </div>
                <button 
                   onClick={handleClockAction}
                   disabled={currentStatus === 'LOADING' || isProcessing}
                   className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 ${
                     currentStatus === 'IN' 
                     ? 'bg-amber text-amber-foreground shadow-lg shadow-amber/20' 
                     : 'bg-teal text-primary-foreground shadow-lg shadow-teal/20'
                   }`}
                >
                    {isProcessing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : currentStatus === 'IN' ? (
                        <><LogOut className="h-4 w-4" /> End Shift</>
                    ) : (
                        <><LogIn className="h-4 w-4" /> Start Shift</>
                    )}
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Time This Month" value="168:42" icon={Clock} variant="teal" />
          <MetricCard title="Avg. Arrival" value="08:47" icon={TrendingUp} variant="default" />
          <MetricCard title="Days Late" value={daysLate} icon={AlertTriangle} variant={daysLate > 3 ? 'amber' : 'default'} />
          <MetricCard title="Working Days" value={`${calendar.filter(d => d.status === 'present' || d.status === 'late').length}/${calendar.filter(d => d.status !== 'weekend' && d.status !== 'future').length}`} icon={Calendar} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2 bg-card border border-border rounded-lg p-4">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
              {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="text-center text-xs text-muted-foreground font-medium">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay() }, (_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {calendar.map(day => (
                <button
                  key={day.day}
                  onClick={() => setSelectedDay(selectedDay === day.day ? null : day.day)}
                  className={`aspect-square rounded-lg border flex items-center justify-center text-sm font-mono transition-all hover:scale-105 ${calendarColors[day.status]} ${selectedDay === day.day ? 'ring-2 ring-teal' : ''}`}
                >
                  {day.day}
                </button>
              ))}
            </div>
            <div className="flex gap-4 mt-4 flex-wrap">
              {[['present', 'Present'], ['late', 'Late'], ['absent', 'Absent'], ['half_day', 'Half Day']].map(([k, v]) => (
                <div key={k} className="flex items-center gap-1.5">
                  <div className={`h-3 w-3 rounded-sm ${calendarColors[k].split(' ')[0]}`} />
                  <span className="text-xs text-muted-foreground">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {selectedDay && (
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  {new Date(new Date().getFullYear(), new Date().getMonth(), selectedDay).toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' })}
                </h3>
                <div className="space-y-2">
                  {[
                    { time: '08:42', direction: 'IN' as const, scanner: 'Main Entrance' },
                    { time: '12:35', direction: 'OUT' as const, scanner: 'Cafeteria' },
                    { time: '13:05', direction: 'IN' as const, scanner: 'Cafeteria' },
                    { time: '18:12', direction: 'OUT' as const, scanner: 'Main Entrance' },
                  ].map((evt, i) => (
                    <div key={i} className="flex items-center gap-3 bg-secondary/30 rounded-lg px-3 py-2">
                      <StatusBadge variant={evt.direction === 'IN' ? 'in' : 'away'} />
                      <span className="text-sm font-mono text-foreground">{evt.time}</span>
                      <span className="text-xs text-muted-foreground">{evt.scanner}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Donut Chart */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Time Distribution</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={donutData} innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3} strokeWidth={0}>
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(228, 18%, 12%)', border: '1px solid hsl(228, 15%, 22%)', borderRadius: '8px', color: 'hsl(220, 14%, 90%)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-2">
                {donutData.map(d => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-xs text-muted-foreground">{d.name} ({d.value}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
