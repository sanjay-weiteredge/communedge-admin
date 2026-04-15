import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, MoreHorizontal, Loader2, ChevronLeft, ChevronRight, ExternalLink, Linkedin, User, Building2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { adminService } from "@/services/adminService";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";
import { Badge } from "@/components/ui/badge";

const FounderCell = ({ row }: { row: any }) => {
    const [imageError, setImageError] = useState(false);
    const nameInitial = row.name?.charAt(0) || "F";

    return (
        <div className="flex items-center gap-3">
            {row.photo_url && !imageError ? (
                <img
                    src={row.photo_url}
                    alt={row.name}
                    className="h-8 w-8 rounded-full object-cover border border-border"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs border border-primary/20">
                    {nameInitial}
                </div>
            )}
            <div>
                <p className="font-medium text-foreground text-sm">{row.name}</p>
                <p className="text-xs text-muted-foreground">{row.role || 'Founder'}</p>
            </div>
        </div>
    );
};

const FoundersPage = () => {

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [selectedFounder, setSelectedFounder] = useState<any | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const limit = 5;

    const { data: foundersData, isLoading } = useQuery({
        queryKey: ["admin-founders", page, limit, search],
        queryFn: () => adminService.getFounders(page, limit, search),
        staleTime: 1000 * 60 * 5, // 5 minutes cache
    });

    const founders = foundersData?.founders || [];
    const totalPages = foundersData?.totalPages || 1;
    const totalItems = foundersData?.totalItems || 0;


    const columns = [
        {
            header: "Founder",
            accessor: (row: any) => <FounderCell row={row} />
        },
        { header: "Startup", accessor: (row: any) => row.startup?.name || 'N/A' },
        {
            header: "LinkedIn",
            accessor: (row: any) => row.linkedin_url ? (
                <a href={row.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm font-medium flex items-center gap-1">
                    Profile <ExternalLink className="h-3 w-3" />
                </a>
            ) : 'N/A'
        },
        {
            header: "Joined",
            accessor: (row: any) => {
                const date = row.createdAt || row.created_at;
                return date ? new Date(date).toLocaleDateString() : 'N/A';
            }
        },
        {
            header: "", accessor: (row: any) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => {
                            setSelectedFounder(row);
                            setIsDetailsOpen(true);
                        }}>
                            View Details
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ), className: "w-12"
        },
    ];

    return (
        <div className="space-y-6">
            <PageMeta
                title="Founders"
                description="Manage and review founder profiles and their associated startup projects."
            />
            <PageHeader title="Founder Management" description="Overview of startup founders and their roles" />
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search founders..."
                    value={search}
                    onChange={e => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    className="pl-9"
                />
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <>
                    <DataTable columns={columns} data={founders} />
                    <div className="flex items-center justify-between mt-4">
                        <p className="text-sm text-muted-foreground">
                            Showing {founders.length} of {totalItems} founders
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1 || isLoading}
                            >
                                <ChevronLeft className="h-4 w-4 mr-1" />
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages || isLoading}
                            >
                                Next
                                <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                        </div>
                    </div>
                </>
            )}

            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Founder Details</DialogTitle>
                        <DialogDescription>
                            Detailed information about the selected founder.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedFounder && (
                        <div className="space-y-6 py-4">
                            <div className="flex items-center gap-4">
                                <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-primary/20 bg-muted flex items-center justify-center">
                                    {selectedFounder.photo_url ? (
                                        <img src={selectedFounder.photo_url} alt={selectedFounder.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <User className="h-10 w-10 text-muted-foreground" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-foreground">{selectedFounder.name}</h3>
                                    <p className="text-sm text-muted-foreground font-medium">{selectedFounder.role || 'Founder'}</p>
                                    <div className="flex gap-2 mt-1">
                                        <Badge variant="secondary" className="text-[10px] uppercase">Founder</Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Startup</p>
                                    <div className="flex items-center gap-2 text-sm font-medium">
                                        <Building2 className="h-4 w-4 text-primary" />
                                        {selectedFounder.startup?.name}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Joined On</p>
                                    <div className="flex items-center gap-2 text-sm font-medium">
                                        <Calendar className="h-4 w-4 text-primary" />
                                        {new Date(selectedFounder.createdAt || selectedFounder.created_at).toLocaleDateString(undefined, {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </div>
                                </div>
                            </div>

                            {selectedFounder.linkedin_url && (
                                <div className="space-y-2 pt-2">
                                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">Links</p>
                                    <a
                                        href={selectedFounder.linkedin_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 text-sm text-primary hover:underline font-medium p-2 rounded-md bg-primary/5 border border-primary/10 w-fit"
                                    >
                                        <Linkedin className="h-4 w-4" />
                                        LinkedIn Profile
                                    </a>
                                </div>
                            )}

                            <div className="pt-4 border-t flex justify-end">
                                <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>Close</Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default FoundersPage;
