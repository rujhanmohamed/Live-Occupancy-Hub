import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, getRoleRedirect } from '@/lib/auth-context';
import { Radio, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const [employeeCode, setEmployeeCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeCode.trim() || !password.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    const success = await login(employeeCode, password);
    setLoading(false);
    if (success) {
      const stored = JSON.parse(localStorage.getItem('occutrack_user') || '{}');
      toast.success(`Welcome back, ${stored.name}`);
      navigate(getRoleRedirect(stored.role));
    } else {
      toast.error('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--teal)/0.08),transparent_60%)]" />
      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Radio className="h-8 w-8 text-teal animate-live-pulse" />
            <h1 className="text-3xl font-bold text-foreground tracking-tight">OccuTrack</h1>
          </div>
          <p className="text-muted-foreground text-sm">Enterprise Attendance & Occupancy Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-8 space-y-6 shadow-2xl shadow-black/20">
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Employee Code
            </label>
            <input
              type="text"
              value={employeeCode}
              onChange={e => setEmployeeCode(e.target.value)}
              placeholder="e.g. ADMIN001"
              className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-foreground font-mono placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-teal/50 focus:border-teal/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-foreground font-mono placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-teal/50 focus:border-teal/50 transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 bg-card/50 border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground font-medium mb-2">Demo Credentials:</p>
          <div className="space-y-1 text-xs font-mono text-muted-foreground">
            <p><span className="text-teal">ADMIN001</span> / admin123 — Super Admin</p>
            <p><span className="text-amber">HR001</span> / hr123 — HR Manager</p>
            <p><span className="text-foreground">EMP001</span> / emp123 — Employee</p>
          </div>
        </div>
      </div>
    </div>
  );
}
