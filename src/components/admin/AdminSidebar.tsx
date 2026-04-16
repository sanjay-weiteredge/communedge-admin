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
  Clock,
  CreditCard,
  ClipboardList,
  MessageSquare,
  Layout,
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
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import logoImg from "@/assets/logo.png";

const mainItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
];

const manageItems = [
  { title: "Industries", url: "/admin/industries", icon: Factory },
  { title: "VC Firms", url: "/admin/vc-firms", icon: Building2 },
  { title: "Mentors", url: "/admin/mentors", icon: Users },
  { title: "Services", url: "/admin/services", icon: Briefcase },
  { title: "Submissions", url: "/admin/submissions", icon: ClipboardList },
  { title: "Startup Management", url: "/admin/startups", icon: TrendingUp },
];

const contentItems = [
  { title: "Carousel Images", url: "/admin/carousel", icon: ImageIcon },
  { title: "Trending This Week", url: "/admin/trending", icon: TrendingUp },
  { title: "Featured This Week", url: "/admin/featured", icon: Star },
  { title: "Post Management", url: "/admin/posts", icon: MessageSquare },
  { title: "Editorial & Blog", url: "/admin/blog", icon: Layout },
];

const userItems = [
  { title: "User Management", url: "/admin/users", icon: UserCog },
  { title: "Founders", url: "/admin/founders", icon: Users },
];

import { useQueryClient } from "@tanstack/react-query";
import { adminService } from "@/services/adminService";
import { blogService } from "@/services/blogService";

interface SidebarSectionProps {
  label: string;
  items: typeof mainItems;
  collapsed: boolean;
}

const SidebarSection = ({ label, items, collapsed }: SidebarSectionProps) => {
  const queryClient = useQueryClient();
  const location = useLocation();

  const handlePrefetch = (url: string) => {
    // Skip prefetching for Carousel and Posts as requested
    if (url.includes("carousel") || url.includes("posts")) return;

    if (url === "/admin") {
      queryClient.prefetchQuery({ queryKey: ["admin-dashboard-stats"], queryFn: adminService.getDashboardStats });
      queryClient.prefetchQuery({ queryKey: ["admin-mentors"], queryFn: adminService.getMentors });
      queryClient.prefetchQuery({ queryKey: ["admin-partners"], queryFn: adminService.getPartners });
    } else if (url.includes("industries")) {
      queryClient.prefetchQuery({ queryKey: ["admin-categories"], queryFn: adminService.getCategories });
    } else if (url.includes("vc-firms")) {
      queryClient.prefetchQuery({ queryKey: ["admin-partners"], queryFn: adminService.getPartners });
    } else if (url.includes("mentors")) {
      queryClient.prefetchQuery({ queryKey: ["admin-mentors"], queryFn: adminService.getMentors });
    } else if (url.includes("services")) {
      queryClient.prefetchQuery({ queryKey: ["admin-services"], queryFn: adminService.getServices });
    } else if (url.includes("submissions")) {
      queryClient.prefetchQuery({ queryKey: ["admin-submissions"], queryFn: adminService.getSubmissions });
    } else if (url.includes("startups")) {
      queryClient.prefetchQuery({ queryKey: ["admin-approved-startups"], queryFn: adminService.getApprovedStartups });
      queryClient.prefetchQuery({ queryKey: ["admin-pending-startups"], queryFn: adminService.getPendingStartups });
    } else if (url.includes("users")) {
      queryClient.prefetchQuery({ queryKey: ["admin-users", 1, 10, ""], queryFn: () => adminService.getUsers(1, 10, "") });
    } else if (url.includes("founders")) {
      queryClient.prefetchQuery({ queryKey: ["admin-founders", 1, 10, ""], queryFn: () => adminService.getFounders(1, 10, "") });
    } else if (url.includes("trending")) {
      queryClient.prefetchQuery({ queryKey: ["admin-trending-posts"], queryFn: adminService.getApprovedPosts });
    } else if (url.includes("featured")) {
      queryClient.prefetchQuery({ queryKey: ["admin-approved-startups"], queryFn: adminService.getApprovedStartups });
    } else if (url.includes("blog")) {
      queryClient.prefetchQuery({ queryKey: ["admin-blogs"], queryFn: blogService.getAllBlogs });
    }
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-sidebar-foreground/50 uppercase text-[10px] tracking-widest font-semibold">
        {!collapsed && label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild onMouseEnter={() => handlePrefetch(item.url)}>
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
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success("Successfully logged out");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
            <img src={logoImg} alt="CommunEdge Logo" className="h-full w-full object-contain" />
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

      <SidebarContent className="no-scrollbar">
        <SidebarSection label="Overview" items={mainItems} collapsed={collapsed} />
        <SidebarSection label="Manage" items={manageItems} collapsed={collapsed} />
        <SidebarSection label="Content" items={contentItems} collapsed={collapsed} />
        <SidebarSection label="Users" items={userItems} collapsed={collapsed} />
      </SidebarContent>

      <SidebarFooter className="p-4">
        <Separator className="bg-sidebar-border mb-3" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-sidebar-accent flex items-center justify-center text-sidebar-foreground text-xs font-medium shrink-0">
            {user?.email?.charAt(0).toUpperCase() || 'A'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">Admin</p>
              <p className="text-[10px] text-sidebar-foreground/50 truncate">{user?.email || 'admin@communedge.com'}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors p-2 rounded-md hover:bg-sidebar-accent"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
