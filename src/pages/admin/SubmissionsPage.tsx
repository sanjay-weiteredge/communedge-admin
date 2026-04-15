import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, MoreHorizontal, Loader2, Mail, Phone, Building, Clock, CheckCircle2, XCircle, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { adminService } from "@/services/adminService";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";

const SubmissionsPage = () => {

    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [selectedSubmission, setSelectedSubmission] = useState<any | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [page, setPage] = useState(1);
    const pageSize = 5;



    const { data: submissions = [], isLoading } = useQuery({
        queryKey: ["admin-submissions"],
        queryFn: adminService.getSubmissions,
        staleTime: 1000 * 60 * 5, // 5 minutes cache
    });

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, status }: { id: string, status: string }) => adminService.updateSubmissionStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-submissions"] });
            toast.success("Status updated successfully");
            setIsDetailsOpen(false);
        },
        onError: () => toast.error("Failed to update status"),
    });

    const handleStatusUpdate = (id: string, newStatus: string) => {
        updateStatusMutation.mutate({ id, status: newStatus });
    };


    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
            case 'IN_PROGRESS':
                return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">In Progress</Badge>;
            case 'RESOLVED':
                return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Resolved</Badge>;
            case 'CANCELLED':
                return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Cancelled</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const filteredSubmissions = Array.isArray(submissions) ? submissions.filter(s =>
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase()) ||
        s.company_name?.toLowerCase().includes(search.toLowerCase())
    ) : [];

    const totalPages = Math.ceil(filteredSubmissions.length / pageSize);
    const paginatedSubmissions = filteredSubmissions.slice((page - 1) * pageSize, page * pageSize);


    const columns = [
        {
            header: "User", accessor: (row: any) => (
                <div>
                    <p className="font-medium text-sm">{row.name}</p>
                    <p className="text-xs text-muted-foreground">{row.email}</p>
                </div>
            )
        },
        { header: "Company", accessor: (row: any) => row.company_name || 'N/A' },
        {
            header: "Service", accessor: (row: any) => (
                <div>
                    <p className="text-sm font-medium">{row.plan?.parentService?.name || row.mentor_name || 'General Inquiry'}</p>
                    {row.plan?.name && <p className="text-[10px] text-muted-foreground uppercase tracking-tight">{row.plan.name}</p>}
                </div>
            )
        },
        { header: "Status", accessor: (row: any) => getStatusBadge(row.status) },
        { header: "Date", accessor: (row: any) => new Date(row.createdAt || row.created_at).toLocaleDateString() },
        {
            header: "", accessor: (row: any) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => {
                            setSelectedSubmission(row);
                            setIsDetailsOpen(true);
                        }}>
                            View Details
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleStatusUpdate(row.id, 'IN_PROGRESS')}>Mark In Progress</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(row.id, 'RESOLVED')}>Mark Resolved</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(row.id, 'CANCELLED')} className="text-red-600">Cancel Request</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ), className: "w-12"
        },
    ];

    return (
        <div className="space-y-6">
            <PageMeta
                title="Service Submissions"
                description="Manage and respond to service requests and user inquiries."
            />
            <PageHeader title="Service Submissions" description="Manage contact forms and service interest requests" />


            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search submissions..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9"
                />
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <>
                    <DataTable columns={columns} data={paginatedSubmissions} />

                    {filteredSubmissions.length > pageSize && (
                        <div className="flex items-center justify-between mt-6 px-2">
                            <p className="text-sm text-slate-500 font-medium">
                                Showing <span className="text-slate-900 font-bold">{Math.min(filteredSubmissions.length, (page - 1) * pageSize + 1)}-{Math.min(filteredSubmissions.length, page * pageSize)}</span> of <span className="text-slate-900 font-bold">{filteredSubmissions.length}</span> submissions
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-9 px-4 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all font-bold"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-2" />
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-9 px-4 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all font-bold"
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages}
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4 ml-2" />
                                </Button>
                            </div>
                        </div>
                    )}

                    {filteredSubmissions.length === 0 && (
                        <div className="text-center py-10 bg-muted/20 rounded-lg border border-dashed text-muted-foreground">
                            No submissions found.
                        </div>
                    )}
                </>

            )}

            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Submission Details</DialogTitle>
                        <DialogDescription>
                            Full details of the service inquiry from {selectedSubmission?.name}.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedSubmission && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Contact Details</p>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm font-medium">
                                            <Mail className="h-4 w-4 text-primary" /> {selectedSubmission.email}
                                        </div>
                                        {selectedSubmission.phone && (
                                            <div className="flex items-center gap-2 text-sm font-medium">
                                                <Phone className="h-4 w-4 text-primary" /> {selectedSubmission.phone}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <Building className="h-4 w-4" /> {selectedSubmission.company_name || 'Individual'}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Requested Item</p>
                                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                                        <p className="text-sm font-bold text-foreground">{selectedSubmission.plan?.parentService?.name || selectedSubmission.mentor_name || 'General Query'}</p>
                                        {selectedSubmission.plan?.name && <p className="text-xs text-primary font-medium mt-1">Plan: {selectedSubmission.plan.name}</p>}
                                        {!selectedSubmission.plan?.name && selectedSubmission.mentor_name && <p className="text-xs text-muted-foreground mt-1">Mentor Support</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Timeline</p>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-3">
                                            {getStatusBadge(selectedSubmission.status)}
                                        </div>
                                        <span className="text-[11px] text-muted-foreground mt-1">
                                            Submitted: {new Date(selectedSubmission.createdAt || selectedSubmission.created_at).toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Message Details</p>
                                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto">
                                        {selectedSubmission.general_details || 'No additional message provided.'}
                                    </div>
                                </div>
                            </div>

                            <div className="col-span-1 md:col-span-2 pt-4 border-t">
                                <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider mb-3 text-center">Actions</p>
                                <div className="flex flex-wrap justify-center gap-3">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 h-9 px-4"
                                        onClick={() => handleStatusUpdate(selectedSubmission.id, 'IN_PROGRESS')}
                                        disabled={selectedSubmission.status === 'IN_PROGRESS'}
                                    >
                                        <Clock className="h-4 w-4" /> In Progress
                                    </Button>
                                    <Button
                                        variant="default"
                                        size="sm"
                                        className="gap-2 h-9 px-4 bg-green-600 hover:bg-green-700"
                                        onClick={() => handleStatusUpdate(selectedSubmission.id, 'RESOLVED')}
                                        disabled={selectedSubmission.status === 'RESOLVED'}
                                    >
                                        <CheckCircle2 className="h-4 w-4" /> Resolve
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="gap-2 h-9 px-4 text-red-600 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => handleStatusUpdate(selectedSubmission.id, 'CANCELLED')}
                                        disabled={selectedSubmission.status === 'CANCELLED'}
                                    >
                                        <XCircle className="h-4 w-4" /> Cancel
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default SubmissionsPage;
