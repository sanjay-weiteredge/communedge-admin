import { Users, Building2, Factory, Briefcase, TrendingUp, Star, Clock } from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { PageHeader } from "@/components/admin/PageHeader";
import { dashboardStats, mockTrendingItems, mockFeaturedItems } from "@/lib/mock-data";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminDashboard = () => {
  const pendingTrending = mockTrendingItems.filter(i => i.approvalStatus === "pending");
  const pendingFeatured = mockFeaturedItems.filter(i => i.approvalStatus === "pending");

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Overview of your CommunEdge platform" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Users" value={dashboardStats.totalUsers.toLocaleString()} icon={Users} trend="+12% this month" variant="primary" />
        <StatCard title="Startups" value={dashboardStats.totalStartups} icon={TrendingUp} trend="+8 this week" variant="accent" />
        <StatCard title="Mentors" value={dashboardStats.totalMentors} icon={Users} />
        <StatCard title="VC Firms" value={dashboardStats.totalVCFirms} icon={Building2} />
        <StatCard title="Pending" value={dashboardStats.pendingApprovals} icon={Clock} variant="accent" />
        <StatCard title="Industries" value={dashboardStats.activeIndustries} icon={Factory} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-display font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Pending Trending Approvals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingTrending.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending items</p>
            ) : (
              pendingTrending.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                  </div>
                  <StatusBadge status={item.approvalStatus} />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-display font-semibold flex items-center gap-2">
              <Star className="h-4 w-4 text-accent" /> Pending Featured Approvals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingFeatured.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending items</p>
            ) : (
              pendingFeatured.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                  </div>
                  <StatusBadge status={item.approvalStatus} />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
