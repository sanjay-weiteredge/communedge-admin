import { Users, Building2, Factory, TrendingUp, Clock, Loader2, FileText, CheckCircle2, Rocket, Lightbulb, Landmark, Hourglass, Layers } from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { PageHeader } from "@/components/admin/PageHeader";
import { adminService } from "@/services/adminService";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";

import { PageMeta } from "@/components/admin/PageMeta";

const AdminDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-dashboard-stats"],
    queryFn: adminService.getDashboardStats,
  });

  const { data: mentors = [], isLoading: mentorsLoading } = useQuery({
    queryKey: ["admin-mentors"],
    queryFn: adminService.getMentors,
  });

  const { data: partners = [], isLoading: partnersLoading } = useQuery({
    queryKey: ["admin-partners"],
    queryFn: adminService.getPartners,
  });

  const loading = statsLoading || mentorsLoading || partnersLoading;


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin opacity-20" />
        <p className="text-sm font-medium text-muted-foreground animate-pulse">Syncing platform metrics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageMeta
        title="Dashboard"
        description="Real-time overview of the CommunEdge ecosystem and platform metrics."
      />
      <PageHeader title="Dashboard" description="Real-time overview of the CommunEdge ecosystem" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Users" value={(stats?.totalUsers || 0).toLocaleString()} icon={Users} trend="Active base" variant="emerald" />
        <StatCard title="Startups" value={stats?.totalStartups || 0} icon={Rocket} trend="Verified" variant="blue" />
        <StatCard title="Mentors" value={mentors.length} icon={Lightbulb} variant="amber" />
        <StatCard title="VC Firms" value={partners.length} icon={Landmark} variant="indigo" />
        <StatCard title="Pending" value={stats?.pendingApprovals || 0} icon={Hourglass} variant="rose" />
        <StatCard title="Industries" value={stats?.activeIndustries || 0} icon={Layers} variant="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="pb-3 border-b bg-muted/5">
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" /> Pending Startup Approvals
              </div>
              <Link to="/admin/startups" state={{ defaultTab: "pending" }} className="text-[10px] text-primary hover:underline">View All</Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/40">
              {stats?.recentPendingStartups?.length === 0 ? (
                <div className="p-8 text-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500/20 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground font-medium">Clear queue! No pending startups.</p>
                </div>
              ) : (
                stats?.recentPendingStartups?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/10 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{item.name}</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{item.category}</p>
                    </div>
                    <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200 text-[9px] font-black tracking-tighter uppercase px-2 py-0.5">
                      REVIEW
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="pb-3 border-b bg-muted/5">
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-accent" /> Pending Post Moderation
              </div>
              <Link to="/admin/startups" state={{ defaultTab: "posts" }} className="text-[10px] text-accent hover:underline font-bold uppercase tracking-wider">View All</Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/40">
              {stats?.recentPendingPosts?.length === 0 ? (
                <div className="p-8 text-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500/20 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground font-medium">All updates are published.</p>
                </div>
              ) : (
                stats?.recentPendingPosts?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/10 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{item.name}</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{item.category}</p>
                    </div>
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-600 border-indigo-200 text-[9px] font-black tracking-tighter uppercase px-2 py-0.5">
                      MODERATE
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
