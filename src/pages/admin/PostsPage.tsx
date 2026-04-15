import { useState, useRef, useEffect } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, MoreHorizontal, Loader2, MessageSquare, Trash2, Eye, EyeOff, MessageSquareOff, User as UserIcon, Building, TrendingUp, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { adminService } from "@/services/adminService";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { PageMeta } from "@/components/admin/PageMeta";


const PostsPage = () => {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [selectedPost, setSelectedPost] = useState<any | null>(null);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);

    // Intersection Observer Ref for Infinite Scroll
    const observerRef = useRef<HTMLDivElement>(null);

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
    } = useInfiniteQuery({
        queryKey: ["admin-all-posts", search],
        queryFn: ({ pageParam = 1 }) => adminService.getAllPosts(pageParam as number, 12, search),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            // Case 1: Paginated Object response
            if (lastPage && typeof lastPage === 'object' && !Array.isArray(lastPage)) {
                if (lastPage.currentPage < lastPage.totalPages) {
                    return lastPage.currentPage + 1;
                }
            }
            // Case 2: Direct Array response (assume if array is full, there might be more)
            if (Array.isArray(lastPage)) {
                if (lastPage.length === 12) { // 12 is our current limit
                    return allPages.length + 1;
                }
            }
            return undefined;
        },

        staleTime: 1000 * 60 * 5, // 5 minutes
    });

    // Handle Infinite Scroll implementation
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            { threshold: 0.1 }
        );

        if (observerRef.current) observer.observe(observerRef.current);
        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const allPosts = data?.pages.flatMap((page) => {
        if (Array.isArray(page)) return page;
        return page.posts || [];
    }) || [];

    // De-duplicate by ID to prevent flicker or duplicate keys if backend doesn't paginate strictly
    const posts = Array.from(new Map(allPosts.map(p => [p.id, p])).values());



    // Mutations
    const deleteMutation = useMutation({
        mutationFn: adminService.deletePost,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-all-posts"] });
            toast.success("Post deleted successfully");
        },
        onError: () => toast.error("Failed to delete post"),
    });

    const toggleCommentsMutation = useMutation({
        mutationFn: adminService.togglePostComments,
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["admin-all-posts"] });
            toast.success(result.message);
            // Update selected post if it's open
            if (selectedPost) {
                setSelectedPost((prev: any) => prev ? { ...prev, comments_enabled: !prev.comments_enabled } : null);
            }
        },
    });

    const deleteCommentMutation = useMutation({
        mutationFn: adminService.deleteComment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-all-posts"] });
            toast.success("Comment deleted");
        },
    });

    const hideCommentMutation = useMutation({
        mutationFn: ({ id, hide }: { id: string; hide: boolean }) =>
            hide ? adminService.hideComment(id) : adminService.restoreComment(id),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["admin-all-posts"] });
            toast.success(variables.hide ? "Comment hidden" : "Comment restored");
        },
    });

    const approvePostMutation = useMutation({
        mutationFn: adminService.approvePost,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-all-posts"] });
            toast.success("Post approved and published");
        },
        onError: () => toast.error("Failed to approve post"),
    });

    const rejectPostMutation = useMutation({
        mutationFn: adminService.rejectPost,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-all-posts"] });
            toast.success("Post rejected");
        },
        onError: () => toast.error("Failed to reject post"),
    });


    return (
        <div className="space-y-6">
            <PageMeta title="Post Moderation" description="Manage platform posts and community discussions." />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <PageHeader
                    title="Global Post Moderation"
                    description="High-density overview of startup activity and community engagement"
                />
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search posts or startups..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="pl-9 bg-background/50 border-muted focus-visible:ring-primary h-11 rounded-xl"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : posts.length > 0 ? (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {posts.map((post) => {
                            let displayMedia = post.media_url;
                            try {
                                if (post.media_url && post.media_url.startsWith('[') && post.media_url.endsWith(']')) {
                                    const arr = JSON.parse(post.media_url);
                                    displayMedia = arr[0];
                                }
                            } catch (e) { }

                            return (
                                <div key={post.id} className="group relative bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 flex flex-col h-full">
                                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                                        {displayMedia ? (
                                            <img src={displayMedia} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-secondary/30">
                                                <Building className="h-10 w-10 text-muted-foreground/30" />
                                            </div>
                                        )}

                                        <div className="absolute top-3 left-3 flex gap-2">
                                            <div className="backdrop-blur-md bg-black/40 px-2 py-1 rounded-lg border border-white/10 shadow-lg">
                                                <Badge variant="outline" className={`border-none text-[10px] font-bold uppercase tracking-wider ${post.status === 'APPROVED' ? 'text-green-400' : post.status === 'PENDING' ? 'text-yellow-400' : 'text-red-400'}`}>
                                                    {post.status}
                                                </Badge>
                                            </div>
                                        </div>

                                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full backdrop-blur-md bg-white/20 hover:bg-white/40 border-white/20 shadow-xl">
                                                        <MoreHorizontal className="h-4 w-4 text-white" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48 rounded-xl">
                                                    <DropdownMenuItem onClick={() => { setSelectedPost(post); setIsCommentsOpen(true); }}>
                                                        <MessageSquare className="mr-2 h-4 w-4" /> View Comments
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => toggleCommentsMutation.mutate(post.id)}>
                                                        {post.comments_enabled ? <MessageSquareOff className="mr-2 h-4 w-4" /> : <MessageSquare className="mr-2 h-4 w-4" />}
                                                        {post.comments_enabled ? "Disable Comments" : "Enable Comments"}
                                                    </DropdownMenuItem>

                                                    {post.status === 'PENDING' && (
                                                        <>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem onClick={() => approvePostMutation.mutate(post.id)} className="text-green-600">
                                                                <TrendingUp className="mr-2 h-4 w-4" /> Approve & Publish
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => rejectPostMutation.mutate(post.id)} className="text-orange-600">
                                                                <Trash2 className="mr-2 h-4 w-4" /> Reject Post
                                                            </DropdownMenuItem>
                                                        </>
                                                    )}

                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={() => { if (confirm("Permanently delete this post?")) deleteMutation.mutate(post.id); }} className="text-red-600">
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete Post
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>



                                            </DropdownMenu>
                                        </div>
                                    </div>

                                    <div className="p-4 flex-1 flex flex-col">
                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center gap-2">
                                                {post.startup?.logo_url && <img src={post.startup.logo_url} className="h-4 w-4 rounded-full object-cover" alt="" />}
                                                <span className="text-[10px] uppercase font-black tracking-widest text-primary/80 truncate">{post.startup?.name}</span>
                                            </div>
                                            <h3 className="font-bold text-sm line-clamp-2 leading-snug">{post.title}</h3>
                                        </div>

                                        <div className="pt-4 mt-auto border-t border-border/30 flex items-center justify-between">
                                            <div className="flex items-center gap-3 text-muted-foreground/60">
                                                <div className="flex items-center gap-1">
                                                    <MessageSquare className="h-3.5 w-3.5" />
                                                    <span className="text-xs font-bold">{post.comments?.length || 0}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Eye className="h-3.5 w-3.5" />
                                                    <span className="text-xs font-bold">{post.metrics?.total_views || 0}</span>
                                                </div>
                                            </div>
                                            <span className="text-[9px] font-black text-muted-foreground/40 uppercase">
                                                {new Date(post.created_at || post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="absolute bottom-4 left-4 right-4 translate-y-16 group-hover:translate-y-0 transition-all duration-300">
                                        <Button className="w-full bg-primary font-black text-[10px] uppercase tracking-widest shadow-2xl h-10 rounded-xl" onClick={() => { setSelectedPost(post); setIsCommentsOpen(true); }}>
                                            Moderate Content
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div ref={observerRef} className="py-10 flex justify-center border-t border-dashed border-slate-100 mt-10">
                        {isFetchingNextPage ? (
                            <div className="flex items-center gap-3 px-8 py-4 bg-white rounded-2xl shadow-xl border border-primary/5">
                                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                                <span className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Syncing Feed...</span>
                            </div>
                        ) : hasNextPage ? (
                            <div className="h-1 bg-transparent w-full" />
                        ) : (
                            <div className="text-slate-300 font-black text-[10px] uppercase tracking-[0.4em]">End of Transmission</div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-32 bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[3rem]">
                    <Search className="h-12 w-12 text-slate-200 mb-4" />
                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No Signal Detected</p>
                </div>
            )}

            <Dialog open={isCommentsOpen} onOpenChange={setIsCommentsOpen}>
                <DialogContent className="sm:max-w-[800px] h-[90vh] p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl flex flex-col">
                    {(() => {
                        // Deriving the most recent post data from the query results for reactive updates
                        const activePost = posts.find(p => p.id === selectedPost?.id) || selectedPost;
                        if (!activePost) return null;

                        return (
                            <div className="flex flex-col h-full bg-white overflow-hidden">
                                {/* Fixed Header */}
                                <div className="p-8 pb-6 border-b border-slate-50 shrink-0">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <h3 className="text-2xl font-black text-slate-900 leading-tight">{activePost.title}</h3>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Discussion Moderator &bull; {activePost.startup?.name}</p>
                                        </div>
                                        <Badge className={activePost.comments_enabled ? "bg-green-50 text-green-600 border-none" : "bg-red-50 text-red-600 border-none"}>
                                            {activePost.comments_enabled ? "Active Feed" : "Locked Feed"}
                                        </Badge>
                                    </div>
                                </div>

                                {/* Scrollable Body */}
                                <div className="flex-1 overflow-y-auto px-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                                    <div className="py-6 space-y-8">
                                        {/* Post Content and Media Section */}
                                        <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 shadow-sm">
                                            <p className="text-sm font-medium text-slate-700 leading-relaxed mb-6">{activePost.content}</p>

                                            {(() => {
                                                const mediaUrls = (() => {
                                                    // Prioritize the new 'media_urls' array from backend
                                                    if (activePost.media_urls && Array.isArray(activePost.media_urls)) {
                                                        return activePost.media_urls;
                                                    }
                                                    try {
                                                        if (activePost.media_url?.startsWith('[') && activePost.media_url?.endsWith(']')) {
                                                            return JSON.parse(activePost.media_url);
                                                        }
                                                    } catch (e) { }
                                                    return [activePost.media_url].filter(Boolean);
                                                })();

                                                if (mediaUrls.length > 0) {
                                                    return (
                                                        <div className="relative group/carousel px-10">
                                                            <Carousel className="w-full">
                                                                <CarouselContent>
                                                                    {mediaUrls.map((url: string, index: number) => (
                                                                        <CarouselItem key={index}>
                                                                            <div className="aspect-video relative rounded-2xl overflow-hidden shadow-2xl bg-black/5">
                                                                                <img
                                                                                    src={url}
                                                                                    className="w-full h-full object-contain"
                                                                                    alt={`Post media ${index + 1}`}
                                                                                />
                                                                            </div>
                                                                        </CarouselItem>
                                                                    ))}
                                                                </CarouselContent>
                                                                {mediaUrls.length > 1 && (
                                                                    <>
                                                                        <CarouselPrevious className="h-8 w-8 -left-6 opacity-40 group-hover/carousel:opacity-100 transition-opacity" />
                                                                        <CarouselNext className="h-8 w-8 -right-6 opacity-40 group-hover/carousel:opacity-100 transition-opacity" />
                                                                    </>
                                                                )}
                                                            </Carousel>
                                                            <div className="text-center mt-3">
                                                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
                                                                    {mediaUrls.length} File{mediaUrls.length > 1 ? 's' : ''} Attached
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            })()}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Community Feedback</h4>
                                            <Separator className="flex-1 bg-slate-100" />
                                        </div>

                                        <div className="space-y-4">
                                            {activePost.comments?.length > 0 ? (
                                                activePost.comments.map((comment: any) => (
                                                    <div key={comment.id} className={`p-5 rounded-2xl border transition-all ${comment.status === 'HIDDEN' ? 'bg-slate-50 border-dashed opacity-60' : 'bg-white border-slate-100 shadow-sm'}`}>
                                                        <div className="flex justify-between items-start mb-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-400 text-[10px]">
                                                                    {(() => {
                                                                        const name = comment.author?.role === 'STARTUP'
                                                                            ? (comment.author?.startup?.name || comment.author?.name)
                                                                            : comment.author?.name;
                                                                        return (name || comment.author?.email || 'U').charAt(0).toUpperCase();
                                                                    })()}
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs font-black text-slate-800">
                                                                        {(() => {
                                                                            if (comment.author?.role === 'STARTUP') {
                                                                                return comment.author?.startup?.name || comment.author?.name || comment.author?.email;
                                                                            }
                                                                            return comment.author?.name || comment.author?.email;
                                                                        })()}
                                                                    </p>
                                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{new Date(comment.created_at || comment.createdAt).toLocaleDateString()}</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex gap-1">
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => hideCommentMutation.mutate({ id: comment.id, hide: comment.status !== 'HIDDEN' })}>
                                                                    {comment.status === 'HIDDEN' ? <Eye className="h-4 w-4 text-green-600" /> : <EyeOff className="h-4 w-4 text-orange-400" />}
                                                                </Button>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => { if (confirm("Delete comment?")) deleteCommentMutation.mutate(comment.id); }}>
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm font-medium text-slate-600 leading-relaxed pl-11">{comment.content}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="py-20 text-center border-2 border-dashed border-slate-50 rounded-3xl">
                                                    <MessageSquareOff className="h-10 w-10 text-slate-100 mx-auto mb-3" />
                                                    <p className="text-xs font-black text-slate-300 uppercase tracking-widest">No Community Feedback</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Fixed Footer */}
                                <div className="p-8 pt-6 border-t border-slate-50 bg-slate-50/50 flex justify-between items-center shrink-0">
                                    <Button
                                        variant="outline"
                                        className="h-10 rounded-xl px-6 border-slate-200 text-slate-500 hover:text-slate-900 font-bold text-[10px] uppercase tracking-widest transition-all"
                                        onClick={() => toggleCommentsMutation.mutate(activePost.id)}
                                    >
                                        {activePost.comments_enabled ? "Turn off Comments" : "Enable Comments"}
                                    </Button>

                                    <Button
                                        className="h-11 rounded-xl px-10 bg-slate-900 hover:bg-slate-800 font-black text-[10px] uppercase tracking-widest text-white shadow-xl"
                                        onClick={() => setIsCommentsOpen(false)}
                                    >
                                        Back
                                    </Button>
                                </div>
                            </div>
                        );
                    })()}


                </DialogContent>
            </Dialog>
        </div>
    );
};

export default PostsPage;
