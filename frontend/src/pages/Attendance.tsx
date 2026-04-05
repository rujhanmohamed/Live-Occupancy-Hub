import { useState, useMemo, useEffect, Fragment } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { StatusBadge } from '@/components/StatusBadge';
import { attendanceService } from '@/lib/services/attendanceService';
import { AccessLog } from '@/lib/mock/types';
import { Download, Pencil, ChevronDown, ChevronRight, Loader2, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function Attendance() {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState('week');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);
  const [correctionModal, setCorrectionModal] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const perPage = 25;

  useEffect(() => {
    attendanceService.getAttendanceLogs().then(setLogs);
    attendanceService.getEmployees().then(setEmployees);
  }, []);

  const records = useMemo(() => {
    // Group logs by employee and date to create "Attendance Records"
    const grouped: Record<string, any> = {};
    logs.forEach(log => {
      // Handle cases where timestamp might be missing or empty
      const ts = log.timestamp || new Date().toISOString();
      const date = ts.split('T')[0];
      const key = `${log.employeeId}-${date}`;
      if (!grouped[key]) {
        const emp = employees.find(e => e.id === log.employeeId);
        grouped[key] = {
          id: key,
          employeeId: log.employeeId,
          employeeName: log.employeeName,
          employeeCode: emp?.fingerprintId || 'N/A',
          date,
          firstEntry: '--',
          lastExit: '--',
          totalPresent: '00:00',
          breakTime: '00:00',
          status: 'Present',
          events: []
        };
      }
      
      const time = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      grouped[key].events.push({ time, direction: log.eventType, scanner: log.deviceLocation });
    });

    return Object.values(grouped).map(rec => {
      rec.events.sort((a: any, b: any) => a.time.localeCompare(b.time));
      rec.firstEntry = rec.events.find((e: any) => e.direction === 'IN')?.time || '--';
      rec.lastExit = [...rec.events].reverse().find((e: any) => e.direction === 'OUT')?.time || '--';
      return rec;
    });
  }, [logs, employees]);

  const filteredRecords = useMemo(() => {
    const now = new Date();
    return records.filter(r => {
      const activeDate = r.date || new Date().toISOString().split('T')[0];
      if (dateRange === 'today') return activeDate === now.toISOString().split('T')[0];
      if (dateRange === 'week') {
        const d = new Date(r.date);
        return (now.getTime() - d.getTime()) < 7 * 86400000;
      }
      return true;
    });
  }, [records, dateRange]);

  const paginatedRecords = filteredRecords.slice(page * perPage, (page + 1) * perPage);
  const totalPages = Math.ceil(filteredRecords.length / perPage);

  const handleExport = async (format: string) => {
    setExporting(format);
    await new Promise(r => setTimeout(r, 1500));
    setExporting(null);
    toast.success(`${format.toUpperCase()} exported successfully`);
  };

  const statusVariant = (s: string) => {
    if (s === 'Present') return 'present';
    if (s === 'Late') return 'late';
    if (s === 'Absent') return 'absent';
    return 'half_day';
  };

  return (
    <DashboardLayout allowedRoles={['ADMIN', 'HR']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-foreground">Attendance Report</h1>
          <div className="flex items-center gap-3">
            <div className="flex bg-secondary border border-border rounded-lg overflow-hidden">
              {['today', 'week', 'month'].map(range => (
                <button
                  key={range}
                  onClick={() => { setDateRange(range); setPage(0); }}
                  className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${dateRange === range ? 'bg-teal text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : 'Today'}
                </button>
              ))}
            </div>
            <button onClick={() => handleExport('csv')} disabled={!!exporting} className="flex items-center gap-2 px-3 py-1.5 bg-secondary border border-border rounded-lg text-xs font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50">
              {exporting === 'csv' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              CSV
            </button>
            <button onClick={() => handleExport('pdf')} disabled={!!exporting} className="flex items-center gap-2 px-3 py-1.5 bg-secondary border border-border rounded-lg text-xs font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50">
              {exporting === 'pdf' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              PDF
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider w-8"></th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Employee</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Code</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">First In</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Out</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Present</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Break</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRecords.map(rec => (
                  <Fragment key={rec.id}>
                    <tr
                      key={rec.id}
                      className={`hover:bg-secondary/20 transition-colors cursor-pointer ${rec.status === 'Late' ? 'border-l-2 border-l-amber' : rec.status === 'Absent' ? 'opacity-50' : ''}`}
                      onClick={() => setExpandedRow(expandedRow === rec.id ? null : rec.id)}
                    >
                      <td className="p-3">
                        {expandedRow === rec.id ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                      </td>
                      <td className="p-3 text-sm text-foreground font-medium">{rec.employeeName}</td>
                      <td className="p-3 text-sm font-mono text-muted-foreground">{rec.employeeCode}</td>
                      <td className="p-3 text-sm font-mono text-muted-foreground">{rec.date}</td>
                      <td className="p-3 text-sm font-mono text-foreground">{rec.firstEntry}</td>
                      <td className="p-3 text-sm font-mono text-foreground">{rec.lastExit}</td>
                      <td className="p-3 text-sm font-mono text-teal font-semibold">{rec.totalPresent}</td>
                      <td className="p-3 text-sm font-mono text-muted-foreground">{rec.breakTime}</td>
                      <td className="p-3">
                        <StatusBadge variant={statusVariant(rec.status)} />
                      </td>
                      <td className="p-3">
                        {rec.corrected && <Pencil className="h-3.5 w-3.5 text-amber" />}
                      </td>
                    </tr>
                    {expandedRow === rec.id && rec.events.length > 0 && (
                      <tr key={`${rec.id}-expanded`}>
                        <td colSpan={10} className="bg-secondary/20 p-4">
                          <div className="flex flex-wrap gap-4">
                            {rec.events.map((evt, i) => (
                              <div key={i} className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2">
                                <StatusBadge variant={evt.direction === 'IN' ? 'in' : 'away'} />
                                <span className="text-sm font-mono text-foreground">{evt.time}</span>
                                <span className="text-xs text-muted-foreground">· {evt.scanner}</span>
                              </div>
                            ))}
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); setCorrectionModal(rec.id); toast.info('Correction modal — demo only'); }}
                            className="mt-3 text-xs text-teal hover:underline"
                          >
                            Correct Attendance
                          </button>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-between p-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Showing {page * perPage + 1}–{Math.min((page + 1) * perPage, filteredRecords.length)} of {filteredRecords.length}
            </span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={`px-2.5 py-1 text-xs rounded transition-colors ${page === i ? 'bg-teal text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
