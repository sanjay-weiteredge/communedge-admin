import {
  LayoutDashboard,
  Factory,
  Building2,
  Users,
  Briefcase,
  ImageIcon,
  TrendingUp,
  Star,
  UserCog,
  LogOut,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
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
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const mainItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
];

const manageItems = [
  { title: "Industries", url: "/admin/industries", icon: Factory },
  { title: "VC Firms", url: "/admin/vc-firms", icon: Building2 },
  { title: "Mentors", url: "/admin/mentors", icon: Users },
  { title: "Services", url: "/admin/services", icon: Briefcase },
];

const contentItems = [
  { title: "Carousel Images", url: "/admin/carousel", icon: ImageIcon },
  { title: "Trending This Week", url: "/admin/trending", icon: TrendingUp },
  { title: "Featured This Week", url: "/admin/featured", icon: Star },
];

const userItems = [
  { title: "User Management", url: "/admin/users", icon: UserCog },
];

interface SidebarSectionProps {
  label: string;
  items: typeof mainItems;
  collapsed: boolean;
}

const SidebarSection = ({ label, items, collapsed }: SidebarSectionProps) => {
  const location = useLocation();
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-sidebar-foreground/50 uppercase text-[10px] tracking-widest font-semibold">
        {!collapsed && label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild>
                <NavLink
                  to={item.url}
                  end={item.url === "/admin"}
                  className="transition-colors hover:bg-sidebar-accent"
                  activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                >
                  <item.icon className="mr-2 h-4 w-4 shrink-0" />
                  {!collapsed && <span>{item.title}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
            C
          </div>
          {!collapsed && (
            <div>
              <h2 className="font-display font-bold text-sm text-sidebar-foreground">
                CommunEdge
              </h2>
              <p className="text-[10px] text-sidebar-foreground/50">Admin Panel</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <Separator className="bg-sidebar-border" />

      <SidebarContent>
        <SidebarSection label="Overview" items={mainItems} collapsed={collapsed} />
        <SidebarSection label="Manage" items={manageItems} collapsed={collapsed} />
        <SidebarSection label="Content" items={contentItems} collapsed={collapsed} />
        <SidebarSection label="Users" items={userItems} collapsed={collapsed} />
      </SidebarContent>

      <SidebarFooter className="p-4">
        <Separator className="bg-sidebar-border mb-3" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-sidebar-accent flex items-center justify-center text-sidebar-foreground text-xs font-medium shrink-0">
            A
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">Admin</p>
              <p className="text-[10px] text-sidebar-foreground/50 truncate">admin@communedge.com</p>
            </div>
          )}
          {!collapsed && (
            <button className="text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors">
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
