import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminService } from "@/services/adminService";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";


interface Startup {
    id: string;
    name: string;
    tagline: string;
    industry: string;
    status: string;
    updatedAt: string;
    owner?: {
        email: string;
    };
}

const PendingStartupsPage = () => {
    const queryClient = useQueryClient();

    const { data: startups, isLoading } = useQuery<Startup[]>({
        queryKey: ["pendingStartups"],
        queryFn: adminService.getPendingStartups,
        staleTime: 1000 * 60 * 2, // 2 minutes cache for pending items
    });


    const approveMutation = useMutation({
        mutationFn: adminService.approveStartup,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pendingStartups"] });
            toast.success("Startup approved and promoted to STARTUP role");
        },
        onError: () => toast.error("Failed to approve startup"),
    });

    const rejectMutation = useMutation({
        mutationFn: adminService.rejectStartup,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pendingStartups"] });
            toast.success("Startup rejected");
        },
        onError: () => toast.error("Failed to reject startup"),
    });

    const columns = [
        {
            header: "Startup", accessor: (row: Startup) => (
                <div>
                    <p className="font-medium text-foreground text-sm">{row.name}</p>
                    <p className="text-xs text-muted-foreground">{row.tagline || 'No tagline'}</p>
                </div>
            )
        },
        { header: "Owner", accessor: (row: Startup) => <span className="text-sm text-muted-foreground">{row.owner?.email || 'N/A'}</span> },
        { header: "Industry", accessor: (row: Startup) => <span className="text-sm text-muted-foreground">{row.industry}</span> },
        { header: "Status", accessor: (row: Startup) => <StatusBadge status={row.status.toLowerCase() as any} /> },
        { header: "Last Updated", accessor: (row: Startup) => new Date(row.updatedAt).toLocaleDateString(), className: "hidden md:table-cell" },
        {
            header: "Actions", accessor: (row: Startup) => (
                <div className="flex gap-1">
                    <Button
                        size="sm"
                        className="h-7 text-xs bg-green-600 hover:bg-green-700"
                        onClick={(e) => { e.stopPropagation(); approveMutation.mutate(row.id); }}
                    >
                        <Check className="h-3 w-3 mr-1" /> Approve
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs text-orange-600 border-orange-200 hover:bg-orange-50"
                        onClick={(e) => { e.stopPropagation(); rejectMutation.mutate(row.id); }}
                    >
                        <X className="h-3 w-3 mr-1" /> Reject
                    </Button>
                </div>
            ), className: "w-48"
        },
    ];

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <PageMeta
                title="Pending Startups"
                description="Review and approve new startup applications seeking verification."
            />
            <PageHeader title="Pending Startups" description="Review and approve new startup applications" />

            <DataTable columns={columns} data={startups || []} />
        </div>
    );
};

export default PendingStartupsPage;
