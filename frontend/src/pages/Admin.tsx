import { useState, useMemo, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { attendanceService } from '@/lib/services/attendanceService';
import { Employee, Device, AccessLog } from '@/lib/mock/types';
import { StatusBadge } from '@/components/StatusBadge';
import { AvatarCircle } from '@/components/AvatarCircle';
import { Plus, Edit, UserX, Search } from 'lucide-react';
import { toast } from 'sonner';

type Tab = 'employees' | 'scanners' | 'audit';

export default function Admin() {
  const [tab, setTab] = useState<Tab>('employees');
  const [search, setSearch] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [auditLog, setAuditLog] = useState<AccessLog[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    role: 'USER' as any,
    password: '',
    fingerprintId: '',
    shiftStart: '09:00:00',
    shiftEnd: '18:00:00'
  });

  useEffect(() => {
    if (tab === 'employees') attendanceService.getEmployees().then(setEmployees);
    if (tab === 'scanners') attendanceService.getDevices().then(setDevices);
    if (tab === 'audit') attendanceService.getAttendanceLogs().then(setAuditLog);
  }, [tab]);

  const fetchEmployees = async () => {
    attendanceService.getEmployees().then(setEmployees);
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        await attendanceService.addEmployee({
            ...formData,
            isActive: true
        });
        toast.success('Employee registered successfully');
        setIsAdding(false);
        setFormData({ name: '', email: '', department: '', role: 'USER', password: '', fingerprintId: '', shiftStart: '09:00:00', shiftEnd: '18:00:00' });
        fetchEmployees();
    } catch (err) {
        toast.error('Failed to register employee');
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    try {
        await attendanceService.deleteEmployee(id);
        setEmployees(prev => prev.filter(e => e.id !== id));
        toast.success('Employee deleted');
    } catch (err) {
        toast.error('Failed to delete employee');
    }
  };

  return (
    <DashboardLayout allowedRoles={['ADMIN']}>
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
              <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 px-4 py-2 bg-teal text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                <Plus className="h-4 w-4" /> Add Employee
              </button>
            </div>

            {/* Add Employee Modal */}
            {isAdding && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-card border border-border w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-border">
                    <h2 className="text-xl font-bold text-foreground">Register New Employee</h2>
                    <p className="text-sm text-muted-foreground mt-1">Fill out the details to add to the secure database.</p>
                  </div>
                  <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
                        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50" placeholder="John Doe" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Business Email</label>
                        <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50" placeholder="john@company.com" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Department</label>
                          <input required type="text" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50" placeholder="Engineering" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">System Role</label>
                          <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as any})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50">
                            <option value="USER">User (Regular)</option>
                            <option value="HR">HR Manager</option>
                            <option value="ADMIN">Administrator</option>
                          </select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Initial Password</label>
                        <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50" placeholder="Minimum 6 characters (Optional)" />
                        <p className="text-[10px] text-muted-foreground">If left blank, 'password123' will be used.</p>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fingerprint / Card ID</label>
                        <input required type="text" value={formData.fingerprintId} onChange={e => setFormData({...formData, fingerprintId: e.target.value})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50" placeholder="FP-77889" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shift Start</label>
                          <input required type="time" value={formData.shiftStart.substring(0, 5)} onChange={e => setFormData({...formData, shiftStart: e.target.value + ':00'})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shift End</label>
                          <input required type="time" value={formData.shiftEnd.substring(0, 5)} onChange={e => setFormData({...formData, shiftEnd: e.target.value + ':00'})} className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-teal/50" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-border mt-6">
                      <button type="button" onClick={() => setIsAdding(false)} className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
                      <button type="submit" className="flex-1 px-4 py-2 bg-teal text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">Save Record</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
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
                  {employees.filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase())).map(emp => (
                    <tr key={emp.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <AvatarCircle name={emp.name} size="sm" />
                          <span className="text-sm font-medium text-foreground">{emp.name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-sm font-mono text-muted-foreground">{emp.fingerprintId}</td>
                      <td className="p-3 text-sm text-muted-foreground">{emp.department}</td>
                      <td className="p-3 text-xs font-mono text-muted-foreground">{emp.role}</td>
                      <td className="p-3"><StatusBadge variant="online" /></td>
                      <td className="p-3 flex gap-2">
                        <button className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Edit className="h-3.5 w-3.5" /></button>
                        <button 
                           onClick={() => handleDeleteEmployee(emp.id)}
                           className="p-1.5 rounded-md text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
                        >
                           <UserX className="h-3.5 w-3.5" />
                        </button>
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
                  {devices.map(s => (
                    <tr key={s.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-3 text-sm font-mono text-foreground">{s.name}</td>
                      <td className="p-3 text-sm text-foreground">{s.location}</td>
                      <td className="p-3 text-xs font-mono text-muted-foreground">{s.directionMode}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${s.isOnline ? 'bg-teal animate-live-pulse' : 'bg-danger'}`} />
                          <StatusBadge variant={s.isOnline ? 'online' : 'offline'} />
                        </div>
                      </td>
                      <td className="p-3 text-xs font-mono text-muted-foreground">{s.lastPing ? new Date(s.lastPing).toLocaleTimeString() : 'Never'}</td>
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
                      <td className="p-3 text-xs font-mono text-muted-foreground">{new Date(evt.timestamp).toLocaleString()}</td>
                      <td className="p-3 text-sm text-foreground">{evt.employeeName}</td>
                      <td className="p-3 text-sm text-muted-foreground">{evt.deviceLocation}</td>
                      <td className="p-3"><StatusBadge variant={evt.eventType === 'IN' ? 'in' : 'away'} /></td>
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
