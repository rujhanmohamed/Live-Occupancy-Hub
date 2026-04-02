import { LayoutDashboard, FileText, User, Settings, BarChart3, LogOut, Radio } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { AvatarCircle } from './AvatarCircle';
import { StatusBadge } from './StatusBadge';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';

const navItems = [
  { title: 'Live Dashboard', url: '/dashboard', icon: LayoutDashboard, roles: ['super_admin', 'hr_manager'] },
  { title: 'Attendance', url: '/attendance', icon: FileText, roles: ['super_admin', 'hr_manager'] },
  { title: 'My Attendance', url: '/my-attendance', icon: User, roles: ['super_admin', 'hr_manager', 'employee'] },
  { title: 'Admin Panel', url: '/admin', icon: Settings, roles: ['super_admin'] },
  { title: 'Analytics', url: '/analytics', icon: BarChart3, roles: ['super_admin', 'hr_manager'] },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { user, logout } = useAuth();
  const location = useLocation();

  const visibleItems = navItems.filter(item => user && item.roles.includes(user.role));

  const roleBadge = user?.role === 'super_admin' ? 'online' : user?.role === 'hr_manager' ? 'inside' : 'on_break';

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent>
        <SidebarGroup>
          {!collapsed && (
            <div className="px-3 py-4 mb-2">
              <div className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-teal animate-live-pulse" />
                <span className="font-bold text-lg text-foreground tracking-tight">OccuTrack</span>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <span className="h-2 w-2 rounded-full bg-teal animate-live-pulse" />
                <span className="text-xs text-teal font-mono">LIVE</span>
              </div>
            </div>
          )}
          <SidebarGroupLabel className={collapsed ? 'sr-only' : ''}>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-sidebar-accent/50 transition-colors"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        {!collapsed && user && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <AvatarCircle name={user.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{user.employeeCode}</p>
              </div>
            </div>
            <StatusBadge variant={roleBadge as any} className="w-full justify-center" />
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-danger hover:bg-danger/10 rounded-md transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        )}
        {collapsed && (
          <button onClick={logout} className="p-2 text-muted-foreground hover:text-danger transition-colors mx-auto">
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
