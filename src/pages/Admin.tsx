import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { mockUsers, mockScanners, generateLiveEvents } from '@/lib/mock-data';
import { StatusBadge } from '@/components/StatusBadge';
import { AvatarCircle } from '@/components/AvatarCircle';
import { Plus, Edit, UserX, Search } from 'lucide-react';
import { toast } from 'sonner';

type Tab = 'employees' | 'scanners' | 'audit';

export default function Admin() {
  const [tab, setTab] = useState<Tab>('employees');
  const [search, setSearch] = useState('');
  const auditLog = useMemo(() => generateLiveEvents(50), []);

  return (
    <DashboardLayout allowedRoles={['super_admin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Admin Control Panel</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-secondary/50 border border-border rounded-lg p-1 w-fit">
          {(['employees', 'scanners', 'audit'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setSearch(''); }}
              className={`px-4 py-2 text-sm font-medium rounded-md capitalize transition-colors ${tab === t ? 'bg-teal text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {t === 'audit' ? 'Audit Log' : t}
            </button>
          ))}
        </div>

        {/* Employee Tab */}
        {tab === 'employees' && (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input type="text" placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-secondary border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-teal/50" />
              </div>
              <button onClick={() => toast.info('Add employee modal — demo')} className="flex items-center gap-2 px-4 py-2 bg-teal text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                <Plus className="h-4 w-4" /> Add Employee
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Employee</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Code</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Department</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mockUsers.filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase())).map(emp => (
                    <tr key={emp.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <AvatarCircle name={emp.name} size="sm" />
                          <span className="text-sm font-medium text-foreground">{emp.name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-sm font-mono text-muted-foreground">{emp.employeeCode}</td>
                      <td className="p-3 text-sm text-muted-foreground">{emp.department}</td>
                      <td className="p-3 text-xs font-mono text-muted-foreground">{emp.role}</td>
                      <td className="p-3"><StatusBadge variant="online" /></td>
                      <td className="p-3 flex gap-2">
                        <button className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Edit className="h-3.5 w-3.5" /></button>
                        <button className="p-1.5 rounded-md text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"><UserX className="h-3.5 w-3.5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Scanner Tab */}
        {tab === 'scanners' && (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Scanner</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Location</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Seen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mockScanners.map(s => (
                    <tr key={s.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-3 text-sm font-mono text-foreground">{s.name}</td>
                      <td className="p-3 text-sm text-foreground">{s.location}</td>
                      <td className="p-3 text-xs font-mono text-muted-foreground">{s.type}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${s.status === 'online' ? 'bg-teal animate-live-pulse' : 'bg-danger'}`} />
                          <StatusBadge variant={s.status} />
                        </div>
                      </td>
                      <td className="p-3 text-xs font-mono text-muted-foreground">{s.lastHeartbeat.toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Audit Log Tab */}
        {tab === 'audit' && (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Timestamp</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Employee</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Scanner</th>
                    <th className="text-left p-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Direction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {auditLog.map(evt => (
                    <tr key={evt.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-3 text-xs font-mono text-muted-foreground">{evt.timestamp.toLocaleString()}</td>
                      <td className="p-3 text-sm text-foreground">{evt.employeeName}</td>
                      <td className="p-3 text-sm text-muted-foreground">{evt.scannerLocation}</td>
                      <td className="p-3"><StatusBadge variant={evt.direction === 'IN' ? 'in' : 'away'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
