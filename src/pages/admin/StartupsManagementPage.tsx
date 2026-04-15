import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    Search, Loader2, ExternalLink, Trash2, Eye, MapPin, Calendar, Users,
    BarChart3, MessageSquare, Mail, Linkedin, Twitter, Instagram, Facebook,
    Check, X, Clock, ShieldCheck, FileText, Image as ImageIcon, TrendingUp, Star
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageMeta } from "@/components/admin/PageMeta";


const StartupsManagementPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [selectedStartupId, setSelectedStartupId] = useState<string | null>(null);
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState("verified");
    const queryClient = useQueryClient();
    const location = useLocation();

    useEffect(() => {
        const state = location.state as { defaultTab?: string };
        if (state?.defaultTab) {
            setActiveTab(state.defaultTab);
            // Clear state after reading it to avoid re-triggering on manual navigation
            window.history.replaceState({}, document.title);
        }
    }, [location]);

    // Queries for Verified Startups
    const { data: startupsData, isLoading: isLoadingStartups } = useQuery({
        queryKey: ["allStartups", page, searchTerm],
        queryFn: () => startupService.getAllStartups(page, 5, searchTerm),
        enabled: activeTab === "verified",
        staleTime: 1000 * 60 * 5, // 5 minutes cache
    });



    // Queries for Pending Startups
    const { data: pendingStartups, isLoading: isLoadingPending } = useQuery({
        queryKey: ["pendingStartups"],
        queryFn: adminService.getPendingStartups,
        enabled: activeTab === "pending",
        staleTime: 1000 * 60 * 2, // 2 minutes cache for pending
    });

    const { data: rejectedStartups, isLoading: isLoadingRejected } = useQuery({
        queryKey: ["rejectedStartups"],
        queryFn: adminService.getRejectedStartups,
        enabled: activeTab === "rejected",
        staleTime: 1000 * 60 * 2, // 2 minutes cache
    });


    // Queries for Pending Posts
    const { data: pendingPosts, isLoading: isLoadingPosts } = useQuery({
        queryKey: ["pendingPosts"],
        queryFn: adminService.getPendingPosts,
        enabled: activeTab === "posts",
        staleTime: 1000 * 60 * 2, // 2 minutes cache for pending
    });


    // Query for Detailed View
    const { data: startupDetails, isLoading: isLoadingDetails } = useQuery({
        queryKey: ["startupDetails", selectedStartupId],
        queryFn: () => selectedStartupId ? startupService.getStartupById(selectedStartupId) : null,
        enabled: !!selectedStartupId,
    });

    // Post Preview Data
    const selectedPost = pendingPosts?.find((p: any) => p.id === selectedPostId);

    // Mutations
    const deleteMutation = useMutation({
        mutationFn: adminService.deleteStartup,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["allStartups"] });
            queryClient.invalidateQueries({ queryKey: ["pendingStartups"] });
            queryClient.invalidateQueries({ queryKey: ["rejectedStartups"] });
            toast.success("Startup deleted successfully");
        },
        onError: () => toast.error("Failed to delete startup"),
    });

    const approveMutation = useMutation({
        mutationFn: adminService.approveStartup,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pendingStartups"] });
            queryClient.invalidateQueries({ queryKey: ["rejectedStartups"] });
            queryClient.invalidateQueries({ queryKey: ["allStartups"] });
            toast.success("Startup approved and promoted");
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

    // Post Mutations
    const approvePostMutation = useMutation({
        mutationFn: adminService.approvePost,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pendingPosts"] });
            toast.success("Post approved successfully");
        },
        onError: () => toast.error("Failed to approve post"),
    });

    const rejectPostMutation = useMutation({
        mutationFn: adminService.rejectPost,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pendingPosts"] });
            toast.success("Post rejected");
        },
        onError: () => toast.error("Failed to reject post"),
    });

    const featureMutation = useMutation({
        mutationFn: adminService.featureStartup,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["allStartups"] });
            toast.success(data.message || "Startup featuring updated");
        },
        onError: () => toast.error("Failed to update featuring status"),
    });

    const pinTrendingMutation = useMutation({
        mutationFn: adminService.pinTrendingPost,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["startupDetails"] });
            toast.success(data.message || "Trending status updated");
        },
        onError: () => toast.error("Failed to update trending status"),
    });

    const verifiedColumns = [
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
                        className={`h-8 w-8 p-0 rounded-full ${row.is_featured ? 'bg-amber-100 text-amber-600' : 'text-slate-300 hover:text-amber-500 hover:bg-amber-50'}`}
                        onClick={(e) => { e.stopPropagation(); featureMutation.mutate(row.id); }}
                        title={row.is_featured ? "Remove from Featured" : "Feature on Homepage"}
                    >
                        <Star className={`h-4 w-4 ${row.is_featured ? 'fill-amber-600' : ''}`} />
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

    const pendingColumns = [
        {
            header: "Startup", accessor: (row: any) => (
                <div>
                    <p className="font-medium text-foreground text-sm uppercase">{row.name}</p>
                    <p className="text-xs text-muted-foreground">{row.tagline || 'No tagline'}</p>
                </div>
            )
        },
        { header: "Owner", accessor: (row: any) => <span className="text-sm text-muted-foreground">{row.owner?.email || 'N/A'}</span> },
        { header: "Industry", accessor: (row: any) => <span className="text-sm text-muted-foreground">{row.industry}</span> },
        {
            header: "Actions", accessor: (row: any) => (
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        className="h-8 bg-green-600 hover:bg-green-700 text-white font-bold px-3 rounded-lg flex items-center gap-1.5"
                        onClick={(e) => { e.stopPropagation(); approveMutation.mutate(row.id); }}
                    >
                        <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-orange-600 hover:bg-orange-50 font-bold px-3 rounded-lg flex items-center gap-1.5"
                        onClick={(e) => { e.stopPropagation(); if (confirm('Reject this application?')) rejectMutation.mutate(row.id); }}
                    >
                        <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                </div>
            ), className: "w-48"
        },
    ];

    const rejectedColumns = [
        {
            header: "Startup", accessor: (row: any) => (
                <div>
                    <p className="font-medium text-foreground text-sm uppercase">{row.name}</p>
                    <p className="text-xs text-muted-foreground">{row.tagline || 'No tagline'}</p>
                </div>
            )
        },
        { header: "Owner", accessor: (row: any) => <span className="text-sm text-muted-foreground">{row.owner?.email || 'N/A'}</span> },
        { header: "Industry", accessor: (row: any) => <span className="text-sm text-muted-foreground">{row.industry?.name || 'N/A'}</span> },
        {
            header: "Actions", accessor: (row: any) => (
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        className="h-8 bg-green-600 hover:bg-green-700 text-white font-bold px-3 rounded-lg flex items-center gap-1.5"
                        onClick={(e) => { e.stopPropagation(); approveMutation.mutate(row.id); }}
                    >
                        <Check className="h-3.5 w-3.5" /> Re-Approve
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:bg-destructive/10 font-bold px-3 rounded-lg flex items-center gap-1.5"
                        onClick={(e) => { e.stopPropagation(); if (confirm('Permanently delete this startup?')) deleteMutation.mutate(row.id); }}
                    >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                </div>
            ), className: "w-48"
        },
    ];

    const postColumns = [
        {
            header: "Post Content", accessor: (row: any) => (
                <div className="flex gap-4 max-w-lg">
                    {row.media_url ? (
                        <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-100 overflow-hidden border border-slate-100 shadow-sm">
                            <img src={row.media_url} alt="Post" className="h-full w-full object-cover" />
                        </div>
                    ) : (
                        <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 shadow-inner">
                            <FileText className="h-6 w-6" />
                        </div>
                    )}
                    <div className="min-w-0 flex flex-col justify-center">
                        <p className="font-bold text-slate-900 text-sm leading-tight mb-1 line-clamp-1">{row.content}</p>
                        <div className="flex items-center gap-1.5 pt-0.5">
                            {row.startup?.logo_url && (
                                <img
                                    src={row.startup.logo_url.startsWith('http') ? row.startup.logo_url : `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/uploads/${row.startup.logo_url}`}
                                    className="h-3.5 w-3.5 rounded-full object-cover"
                                    alt="Logo"
                                />
                            )}
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest truncate">{row.startup?.name}</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            header: "Type", accessor: (row: any) => (
                <Badge variant="outline" className="rounded-lg text-[10px] font-black uppercase tracking-widest bg-slate-50 text-slate-400 border-slate-100">
                    {row.media_type || 'TEXT'}
                </Badge>
            )
        },
        {
            header: "Actions", accessor: (row: any) => (
                <div className="flex gap-1.5">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                        onClick={(e) => { e.stopPropagation(); setSelectedPostId(row.id); }}
                        title="Quick Preview"
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                        size="sm"
                        className="h-8 bg-primary hover:bg-primary/90 text-white font-bold px-3 rounded-lg flex items-center gap-1.5"
                        onClick={(e) => { e.stopPropagation(); approvePostMutation.mutate(row.id); }}
                    >
                        <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:bg-destructive/10 font-bold px-3 rounded-lg flex items-center gap-1.5"
                        onClick={(e) => { e.stopPropagation(); if (confirm('Reject this post?')) rejectPostMutation.mutate(row.id); }}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                </div>
            ), className: "w-48"
        },
    ];

    const formatDate = (dateString?: string) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString(undefined, { dateStyle: 'long' });
    };

    return (
        <div className="space-y-6">
            <PageMeta
                title="Startup Management"
                description="Monitor and moderate startup applications, posts, and ecosystem growth."
            />
            <PageHeader
                title="Startup Management"

                description="Moderate startups, approvals, and ecosystem activity"
            />

            <Tabs value={activeTab} className="w-full" onValueChange={setActiveTab}>
                <div className="flex items-center justify-between mb-4">
                    <TabsList className="bg-slate-100/50 p-1 rounded-xl border border-slate-200">
                        <TabsTrigger
                            value="verified"
                            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 flex items-center gap-2"
                        >
                            <ShieldCheck className="h-4 w-4" />
                            Verified Startups
                            {startupsData?.total > 0 && (
                                <Badge variant="secondary" className="ml-1 bg-primary/10 text-primary border-none text-[10px]">
                                    {startupsData.total}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger
                            value="pending"
                            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 flex items-center gap-2"
                        >
                            <Clock className="h-4 w-4" />
                            Pending Startups
                            {pendingStartups?.length > 0 && (
                                <Badge variant="secondary" className="ml-1 bg-orange-100 text-orange-600 border-none text-[10px]">
                                    {pendingStartups.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger
                            value="rejected"
                            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 flex items-center gap-2"
                        >
                            <X className="h-4 w-4" />
                            Rejected Startups
                            {rejectedStartups?.length > 0 && (
                                <Badge variant="secondary" className="ml-1 bg-red-100 text-red-600 border-none text-[10px]">
                                    {rejectedStartups.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger
                            value="posts"
                            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 flex items-center gap-2"
                        >
                            <MessageSquare className="h-4 w-4" />
                            Pending Posts
                            {pendingPosts?.length > 0 && (
                                <Badge variant="secondary" className="ml-1 bg-indigo-100 text-indigo-600 border-none text-[10px]">
                                    {pendingPosts.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                    </TabsList>
                </div>

                {activeTab === "verified" && (
                    <div className="relative w-full mb-6">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="Search verified startups by name, tagline, or industry sector..."
                            className="pl-12 h-14 rounded-2xl bg-white border-slate-200 shadow-sm focus-visible:ring-primary/20 text-base"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                )}

                <TabsContent value="verified" className="mt-0 space-y-4">
                    {isLoadingStartups ? (
                        <div className="flex h-64 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <DataTable columns={verifiedColumns} data={startupsData?.startups || []} />

                            <div className="flex items-center justify-between px-2">
                                <p className="text-xs text-muted-foreground font-medium">
                                    Displaying {startupsData?.startups?.length} of {startupsData?.total} startups
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 rounded-lg"
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 rounded-lg"
                                        onClick={() => setPage(p => p + 1)}
                                        disabled={page >= (startupsData?.totalPages || 0)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="pending" className="mt-0">
                    {isLoadingPending ? (
                        <div className="flex h-64 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <DataTable columns={pendingColumns} data={pendingStartups || []} />
                    )}
                </TabsContent>

                <TabsContent value="rejected" className="mt-0">
                    {isLoadingRejected ? (
                        <div className="flex h-64 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <DataTable columns={rejectedColumns} data={rejectedStartups || []} />
                    )}
                </TabsContent>

                <TabsContent value="posts" className="mt-0">
                    {isLoadingPosts ? (
                        <div className="flex h-64 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <DataTable columns={postColumns} data={pendingPosts || []} />
                    )}
                </TabsContent>
            </Tabs>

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

                                            {/* Founding Team Section */}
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

                                            {/* Approved Posts Section */}
                                            {startupDetails.posts?.length > 0 && (
                                                <section className="space-y-5">
                                                    <div className="flex items-center justify-between px-1">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-8 w-1.5 bg-primary rounded-full" />
                                                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Approved Posts</h3>
                                                        </div>
                                                        <Badge variant="secondary" className="rounded-full bg-slate-100/80 text-slate-500 border-none font-bold px-3 py-1 text-[9px] uppercase">
                                                            {startupDetails.posts.length} Posts
                                                        </Badge>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4 pb-10">
                                                        {startupDetails.posts.map((post: any) => (
                                                            <div key={post.id} className="group overflow-hidden rounded-[1.5rem] bg-white border border-slate-100 hover:border-primary/20 hover:shadow-lg transition-all duration-300">
                                                                {post.media_url ? (
                                                                    <div className="aspect-video w-full overflow-hidden bg-slate-100">
                                                                        <img
                                                                            src={post.media_url}
                                                                            alt={post.title}
                                                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                                        />
                                                                    </div>
                                                                ) : (
                                                                    <div className="aspect-video w-full bg-slate-50 flex items-center justify-center">
                                                                        <ImageIcon className="h-8 w-8 text-slate-200" />
                                                                    </div>
                                                                )}
                                                                <div className="p-4 space-y-2">
                                                                    <div className="flex items-center justify-between">
                                                                        <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest py-0 h-4 border-slate-100 text-slate-400">
                                                                            {post.post_type}
                                                                        </Badge>
                                                                        <span className="text-[8px] font-bold text-slate-300">
                                                                            {new Date(post.createdAt).toLocaleDateString()}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <p className="text-xs font-bold text-slate-700 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                                                                            {post.content}
                                                                        </p>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            className={`h-8 w-8 p-0 shrink-0 rounded-full ${post.is_pinned_trending ? 'bg-primary/10 text-primary' : 'text-slate-300 hover:text-primary hover:bg-primary/5'}`}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                pinTrendingMutation.mutate(post.id);
                                                                            }}
                                                                            title={post.is_pinned_trending ? "Unpin from Trending" : "Pin to Trending"}
                                                                        >
                                                                            <TrendingUp className={`h-4 w-4 ${post.is_pinned_trending ? 'fill-primary/20' : ''}`} />
                                                                        </Button>
                                                                    </div>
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

            <Dialog open={!!selectedPostId} onOpenChange={(open) => !open && setSelectedPostId(null)}>
                <DialogContent className="max-w-md p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl">
                    {selectedPost && (
                        <div className="bg-white">
                            <div className="p-5 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                                <div className="flex items-center gap-3">
                                    <div className="h-9 w-9 rounded-full bg-white border border-slate-100 flex items-center justify-center overflow-hidden shadow-sm">
                                        {selectedPost.startup?.logo_url ? (
                                            <img
                                                src={selectedPost.startup.logo_url}
                                                className="h-full w-full object-cover"
                                                alt="Logo"
                                            />
                                        ) : (
                                            <div className="font-black text-slate-300 text-xs">{selectedPost.startup?.name?.charAt(0)}</div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm leading-none mb-1">{selectedPost.startup?.name}</p>
                                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none">{selectedPost.post_type || 'Update'}</p>
                                    </div>
                                </div>
                                <Badge className="rounded-full bg-indigo-50 text-indigo-600 border-none font-black text-[9px] tracking-widest px-2.5 h-5 flex items-center">PENDING</Badge>
                            </div>

                            <div className="p-5 space-y-4">
                                <p className="text-slate-700 text-sm leading-relaxed font-medium">{selectedPost.content}</p>

                                {selectedPost.media_url && (
                                    <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-50 shadow-inner">
                                        <img
                                            src={selectedPost.media_url}
                                            alt="Post Content"
                                            className="w-full h-auto object-contain max-h-[320px] mx-auto"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex gap-2">
                                <Button
                                    className="flex-1 rounded-xl bg-primary hover:bg-primary/90 h-10 font-black uppercase tracking-wider text-[11px] shadow-sm"
                                    onClick={() => { approvePostMutation.mutate(selectedPost.id); setSelectedPostId(null); }}
                                >
                                    Approve Post
                                </Button>
                                <Button
                                    variant="ghost"
                                    className="rounded-xl text-slate-400 hover:text-destructive hover:bg-destructive/5 h-10 font-bold px-4"
                                    onClick={() => { if (confirm('Reject post?')) rejectPostMutation.mutate(selectedPost.id); setSelectedPostId(null); }}
                                >
                                    Reject
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default StartupsManagementPage;
