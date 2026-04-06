import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { mockTrendingItems, TrendingItem } from "@/lib/mock-data";
import { toast } from "sonner";

const TrendingPage = () => {
  const [items, setItems] = useState<TrendingItem[]>(mockTrendingItems);

  const handleApprove = (id: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, approvalStatus: "approved" as const } : i));
    toast.success("Item approved for Trending");
  };

  const handleReject = (id: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, approvalStatus: "rejected" as const } : i));
    toast.success("Item rejected");
  };

  const columns = [
    { header: "#", accessor: (row: TrendingItem) => <span className="font-bold text-muted-foreground">{row.rank}</span>, className: "w-10" },
    { header: "Startup", accessor: (row: TrendingItem) => (
      <div>
        <p className="font-medium text-foreground text-sm">{row.name}</p>
        <p className="text-xs text-muted-foreground">{row.description}</p>
      </div>
    ) },
    { header: "Category", accessor: (row: TrendingItem) => <span className="text-sm text-muted-foreground">{row.category}</span> },
    { header: "Status", accessor: (row: TrendingItem) => <StatusBadge status={row.approvalStatus} /> },
    { header: "Submitted", accessor: "submittedAt" as keyof TrendingItem, className: "hidden md:table-cell" },
    { header: "Actions", accessor: (row: TrendingItem) => row.approvalStatus === "pending" ? (
      <div className="flex gap-1">
        <Button size="sm" className="h-7 text-xs" onClick={(e) => { e.stopPropagation(); handleApprove(row.id); }}>
          <Check className="h-3 w-3 mr-1" /> Approve
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs text-destructive" onClick={(e) => { e.stopPropagation(); handleReject(row.id); }}>
          <X className="h-3 w-3 mr-1" /> Reject
        </Button>
      </div>
    ) : null, className: "w-48" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Trending This Week" description="Approve or reject startups for the trending section" />
      <DataTable columns={columns} data={items} />
    </div>
  );
};

export default TrendingPage;
