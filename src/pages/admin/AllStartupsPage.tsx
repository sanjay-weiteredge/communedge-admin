import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    Search, Loader2, ExternalLink, Trash2, Eye, MapPin, Calendar, Users,
    BarChart3, MessageSquare, Mail, Linkedin, Twitter, Instagram, Facebook
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { startupService } from "@/services/startupService";
import { adminService } from "@/services/adminService";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const AllStartupsPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [selectedStartupId, setSelectedStartupId] = useState<string | null>(null);
    const queryClient = useQueryClient();

    const { data: startupsData, isLoading } = useQuery({
        queryKey: ["allStartups", page, searchTerm],
        queryFn: () => startupService.getAllStartups(page, 10, searchTerm),
    });

    const { data: startupDetails, isLoading: isLoadingDetails } = useQuery({
        queryKey: ["startupDetails", selectedStartupId],
        queryFn: () => selectedStartupId ? startupService.getStartupById(selectedStartupId) : null,
        enabled: !!selectedStartupId,
    });

    const deleteMutation = useMutation({
        mutationFn: adminService.deleteStartup,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["allStartups"] });
            toast.success("Startup deleted successfully");
        },
        onError: () => toast.error("Failed to delete startup"),
    });

    const columns = [
        {
            header: "Startup", accessor: (row: any) => (
                <div className="flex items-center gap-3">
                    {row.logo_url && (
                        <img src={row.logo_url} alt={row.name} className="h-8 w-8 rounded object-cover border border-border" />
                    )}
                    <div>
                        <p className="font-medium text-foreground text-sm uppercase">{row.name}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">{row.tagline}</p>
                    </div>
                </div>
            )
        },
        { header: "Primary Industry", accessor: (row: any) => <span className="text-sm text-muted-foreground">{row.industry?.name || 'N/A'}</span> },
        {
            header: "Website", accessor: (row: any) => row.website_url ? (
                <a href={row.website_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 text-sm">
                    View <ExternalLink className="h-3 w-3" />
                </a>
            ) : <span className="text-xs text-muted-foreground">No link</span>
        },
        { header: "Status", accessor: (row: any) => <StatusBadge status={row.status.toLowerCase() as any} /> },
        {
            header: "Actions", accessor: (row: any) => (
                <div className="flex gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                        onClick={(e) => { e.stopPropagation(); setSelectedStartupId(row.id); }}
                        title="View Details"
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                        onClick={(e) => { e.stopPropagation(); if (confirm(`Delete ${row.name} and all related data?`)) deleteMutation.mutate(row.id); }}
                        title="Delete Startup"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ), className: "w-24"
        },
    ];

    const formatDate = (dateString?: string) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString(undefined, { dateStyle: 'long' });
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Startup Directory" description="Manage and monitor all verified startups" />

            <div className="flex items-center gap-4 mb-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, tagline or industry..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex h-64 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="space-y-4">
                    <DataTable columns={columns} data={startupsData?.startups || []} />

                    <div className="flex items-center justify-between px-2">
                        <p className="text-sm text-muted-foreground">
                            Showing page {startupsData?.currentPage} of {startupsData?.totalPages} ({startupsData?.total} total)
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => p + 1)}
                                disabled={page >= (startupsData?.totalPages || 0)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <Dialog open={!!selectedStartupId} onOpenChange={(open) => !open && setSelectedStartupId(null)}>
                <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden border-none shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] rounded-[2.5rem]">
                    {isLoadingDetails ? (
                        <div className="h-96 flex items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : startupDetails && (
                        <div className="flex flex-col h-full bg-slate-50/50">
                            {/* Header / Banner area */}
                            <div className="relative h-56 w-full overflow-hidden shrink-0">
                                {startupDetails.banner_url ? (
                                    <img src={startupDetails.banner_url} alt="Banner" className="w-full h-full object-cover grayscale-[0.05] brightness-[0.85]" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] flex items-center justify-center">
                                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
                                    </div>
                                )}

                                {/* Overlay Gradient */}
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                                {/* Top Actions */}
                                <div className="absolute top-6 right-8 flex items-center gap-3 z-20">
                                    <StatusBadge status={startupDetails.status.toLowerCase() as any} />
                                    {startupDetails.website_url && (
                                        <Button variant="secondary" size="sm" asChild className="rounded-full bg-white/10 backdrop-blur-xl border-white/20 text-white hover:bg-white/20 h-9 px-4 font-bold shadow-2xl">
                                            <a href={startupDetails.website_url} target="_blank" rel="noopener noreferrer">
                                                Visit Site <ExternalLink className="ml-2 h-3.5 w-3.5" />
                                            </a>
                                        </Button>
                                    )}
                                </div>

                                {/* Logo & Name Over the Banner */}
                                <div className="absolute -bottom-1 left-10 flex items-end gap-6 pb-6 z-10 w-full pr-10">
                                    <div className="relative group shrink-0">
                                        <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full scale-90 group-hover:scale-110 transition-transform duration-700 opacity-60" />
                                        <img
                                            src={startupDetails.logo_url}
                                            alt={startupDetails.name}
                                            className="relative h-28 w-28 rounded-[2rem] object-cover border-4 border-white shadow-[0_15px_30px_-10px_rgba(0,0,0,0.3)] bg-white"
                                        />
                                    </div>
                                    <div className="pb-1.5 space-y-1 flex-1 min-w-0">
                                        <h2 className="text-4xl font-display font-black tracking-tight text-white uppercase drop-shadow-2xl leading-none truncate">
                                            {startupDetails.name}
                                        </h2>
                                        <p className="text-white/90 font-semibold text-lg max-w-2xl line-clamp-1 drop-shadow-xl opacity-90">
                                            {startupDetails.tagline}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 overflow-hidden grid grid-cols-12 gap-0">
                                {/* Left Content Area */}
                                <div className="col-span-8 p-8 overflow-hidden bg-white/40 backdrop-blur-[2px]">
                                    <ScrollArea className="h-[calc(90vh-14rem)] pr-8 -mr-8">
                                        <div className="space-y-8 pb-10">
                                            {/* About Section */}
                                            <section className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-1.5 bg-primary rounded-full" />
                                                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Company Mission</h3>
                                                </div>
                                                <div className="relative p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm">
                                                    <p className="text-lg text-slate-700 leading-relaxed font-medium italic">
                                                        "{startupDetails.description}"
                                                    </p>
                                                </div>
                                            </section>

                                            {/* Stats Highlight */}
                                            <div className="grid grid-cols-3 gap-4">
                                                {[
                                                    { label: 'Platform Visibility', value: startupDetails.metrics?.total_views || 0, icon: Eye, color: 'text-blue-500', bg: 'bg-blue-50/40' },
                                                    { label: 'Content Velocity', value: startupDetails.posts?.length || 0, icon: MessageSquare, color: 'text-indigo-500', bg: 'bg-indigo-50/40' },
                                                    { label: 'Trending Index', value: Math.floor(startupDetails.metrics?.trending_score || 0), icon: BarChart3, color: 'text-primary', bg: 'bg-primary/5' },
                                                ].map((stat, i) => (
                                                    <div key={i} className={`p-5 rounded-[1.5rem] ${stat.bg} border border-white flex items-center justify-between text-left gap-3 shadow-sm`}>
                                                        <div>
                                                            <p className="text-3xl font-black tracking-tighter text-slate-900 leading-none">{stat.value}</p>
                                                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1.5">{stat.label}</p>
                                                        </div>
                                                        <div className={`h-9 w-9 rounded-xl ${stat.bg} border border-white shadow-inner flex items-center justify-center shrink-0`}>
                                                            <stat.icon className={`h-4.5 w-4.5 ${stat.color}`} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Founders Grid */}
                                            {startupDetails.founders?.length > 0 && (
                                                <section className="space-y-5">
                                                    <div className="flex items-center justify-between px-1">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-8 w-1.5 bg-primary rounded-full" />
                                                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Founding Team</h3>
                                                        </div>
                                                        <Badge variant="secondary" className="rounded-full bg-slate-100/80 text-slate-500 border-none font-bold px-3 py-1 text-[9px] uppercase">
                                                            {startupDetails.founders.length} Members
                                                        </Badge>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        {startupDetails.founders.map((founder: any) => (
                                                            <div key={founder.id} className="group p-5 rounded-[1.5rem] bg-white border border-slate-100 hover:border-primary/20 hover:shadow-[0_10px_30px_-10px_rgba(var(--primary),0.08)] transition-all duration-300 flex items-center gap-4">
                                                                {founder.photo_url ? (
                                                                    <img
                                                                        src={founder.photo_url}
                                                                        alt={founder.name}
                                                                        className="h-12 w-12 rounded-xl object-cover shrink-0 border border-slate-100"
                                                                    />
                                                                ) : (
                                                                    <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center font-black text-xl text-slate-300 border border-slate-50 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300 shadow-inner shrink-0">
                                                                        {founder.name?.charAt(0)}
                                                                    </div>
                                                                )}
                                                                <div className="space-y-0.5 min-w-0 flex-1">
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <p className="font-bold text-slate-900 leading-tight group-hover:text-primary transition-colors truncate">{founder.name}</p>
                                                                        {founder.linkedin_url && (
                                                                            <a href={founder.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-[#0077B5] transition-colors">
                                                                                <Linkedin className="h-3 w-3" />
                                                                            </a>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{founder.role || 'Founder'}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </section>
                                            )}
                                        </div>
                                    </ScrollArea>
                                </div>

                                {/* Right Sidebar Details */}
                                <div className="col-span-4 bg-white border-l border-slate-100 p-8 overflow-hidden relative">
                                    <div className="absolute top-0 right-0 h-40 w-40 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20 opacity-40 shrink-0" />

                                    <ScrollArea className="h-[calc(90vh-14rem)] pr-2">
                                        <div className="space-y-8 relative z-10 pb-20">
                                            <div className="space-y-3">
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                                                    <div className="h-1 w-1 bg-primary rounded-full" /> Industry Sector
                                                </h4>
                                                <div className="p-4 rounded-[1.25rem] bg-primary/5 border border-primary/10 shadow-sm">
                                                    <p className="text-primary font-black uppercase tracking-tight text-base leading-tight">
                                                        {startupDetails.industry?.name}
                                                    </p>
                                                </div>
                                            </div>

                                            {startupDetails.industries?.length > 0 && (
                                                <div className="space-y-3">
                                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                                                        <div className="h-1 w-1 bg-primary rounded-full" /> Focus Areas
                                                    </h4>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {startupDetails.industries.map((ind: any) => (
                                                            <Badge key={ind.id} variant="outline" className="px-3 py-1 rounded-lg text-[9px] font-black border-slate-100 bg-slate-50 text-slate-400 hover:text-primary transition-colors">
                                                                {ind.name.toUpperCase()}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <Separator className="bg-slate-100 opacity-50" />

                                            <div className="space-y-4">
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                                                    <div className="h-1 w-1 bg-primary rounded-full" /> Connect
                                                </h4>
                                                <div className="flex gap-2">
                                                    {startupDetails.linkedin_url && (
                                                        <a href={startupDetails.linkedin_url} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-[#0077B5] hover:border-[#0077B5]/20 hover:bg-[#0077B5]/5 transition-all">
                                                            <Linkedin className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {startupDetails.twitter_url && (
                                                        <a href={startupDetails.twitter_url} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-[#1DA1F2] hover:border-[#1DA1F2]/20 hover:bg-[#1DA1F2]/5 transition-all">
                                                            <Twitter className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {startupDetails.instagram_url && (
                                                        <a href={startupDetails.instagram_url} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-[#E4405F] hover:border-[#E4405F]/20 hover:bg-[#E4405F]/5 transition-all">
                                                            <Instagram className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                    {startupDetails.facebook_url && (
                                                        <a href={startupDetails.facebook_url} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-[#1877F2] hover:border-[#1877F2]/20 hover:bg-[#1877F2]/5 transition-all">
                                                            <Facebook className="h-4 w-4" />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                                                    <div className="h-1 w-1 bg-primary rounded-full" /> Administration
                                                </h4>
                                                <div className="space-y-6">
                                                    <div className="flex items-center gap-4 group">
                                                        <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors shrink-0">
                                                            <Mail className="h-5 w-5" />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Owner Contact</p>
                                                            <p className="text-xs font-bold text-slate-700 break-all leading-tight">{startupDetails.owner?.email}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-4 group">
                                                        <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors shrink-0">
                                                            <Calendar className="h-5 w-5" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Registration</p>
                                                            <p className="text-xs font-bold text-slate-700 leading-tight">{formatDate(startupDetails.createdAt)}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </ScrollArea>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AllStartupsPage;
