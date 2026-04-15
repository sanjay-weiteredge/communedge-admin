import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TrendingUp, Trash2, Eye, Flame, Award, BarChart3, MessageSquare, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { adminService } from "@/services/adminService";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";

import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const TrendingPage = () => {
  const queryClient = useQueryClient();
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;


  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["approvedPosts"],
    queryFn: adminService.getApprovedPosts,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  const totalPages = Math.ceil(posts.length / pageSize);
  const paginatedPosts = posts.slice((page - 1) * pageSize, page * pageSize);


  const pinTrendingMutation = useMutation({
    mutationFn: adminService.pinTrendingPost,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["approvedPosts"] });
      toast.success(data.message || "Trending status updated");
    },
    onError: () => toast.error("Failed to update trending status"),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approvedPosts"] });
      toast.success("Post deleted successfully");
    },
    onError: () => toast.error("Failed to delete post"),
  });

  const selectedPost = posts?.find((p: any) => p.id === selectedPostId);

  const columns = [
    {
      header: "Post Content", accessor: (row: any) => (
        <div className="flex gap-4 max-w-lg items-center">
          {row.media_url ? (
            <div className="h-10 w-10 shrink-0 rounded-lg overflow-hidden border border-slate-100 shadow-sm">
              <img src={row.media_url} alt="Post" className="h-full w-full object-cover" />
            </div>
          ) : (
            <div className="h-10 w-10 shrink-0 rounded-lg bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 shadow-inner">
              <Flame className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-slate-900 text-sm leading-tight line-clamp-1">{row.title || 'Untitled Post'}</p>
            <div className="flex items-center gap-1.5 pt-0.5">
              {row.startup?.logo_url && (
                <img
                  src={row.startup.logo_url}
                  className="h-3 w-3 rounded-full object-cover"
                  alt="Logo"
                />
              )}
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{row.startup?.name}</p>
            </div>
          </div>
        </div>
      )
    },
    {
      header: "Trending Rank", accessor: (row: any, index: number) => (
        <div className="flex items-center gap-2">
          <span className="font-black text-slate-900 h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">
            #{index + 1}
          </span>
          {row.is_pinned_trending && (
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black uppercase h-5 tracking-widest">
              <TrendingUp className="h-2.5 w-2.5 mr-1" /> Pinned
            </Badge>
          )}
        </div>
      )
    },
    {
      header: "Algorithm Score", accessor: (row: any) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-primary">
            <BarChart3 className="h-3.5 w-3.5" />
            <span className="font-black text-sm">{Math.floor(row.metrics?.trending_score || 0)}</span>
          </div>
          <p className="text-[10px] text-muted-foreground font-medium">calculated locally</p>
        </div>
      )
    },
    {
      header: "Engagement", accessor: (row: any) => (
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-700">{row.metrics?.total_upvotes || 0}</span>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Votes</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-700">{row.metrics?.total_views || 0}</span>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Views</span>
          </div>
        </div>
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
            title="View Post"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 w-8 p-0 ${row.is_pinned_trending ? 'bg-primary/10 text-primary' : 'text-slate-300 hover:text-primary'}`}
            onClick={(e) => { e.stopPropagation(); pinTrendingMutation.mutate(row.id); }}
            title={row.is_pinned_trending ? "Unpin from Trending" : "Pin to Trending"}
          >
            <TrendingUp className={`h-4 w-4 ${row.is_pinned_trending ? 'fill-primary/20' : ''}`} />
          </Button>
        </div>
      ), className: "w-32"
    },
  ];

  return (
    <div className="space-y-6">
      <PageMeta
        title="Trending Management"
        description="Curate and manage trending posts to showcase platform engagement."
      />
      <PageHeader
        title="Trending Controls"
        description="Manage the momentum radar by pinning posts or monitoring algorithm performance"
      />

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <DataTable columns={columns} data={paginatedPosts} />
          </div>

          {posts.length > pageSize && (
            <div className="flex items-center justify-between px-2">
              <p className="text-sm text-slate-500 font-medium">
                Showing <span className="text-slate-900 font-bold">{Math.min(posts.length, (page - 1) * pageSize + 1)}-{Math.min(posts.length, page * pageSize)}</span> of <span className="text-slate-900 font-bold">{posts.length}</span> posts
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
        </div>
      )}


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
                <div className="flex items-center gap-2">
                  {selectedPost.is_pinned_trending && (
                    <Badge className="bg-primary text-white text-[9px] font-black uppercase tracking-widest border-none px-2 h-5">PINNED</Badge>
                  )}
                  <Badge className="rounded-full bg-green-50 text-green-600 border-none font-black text-[9px] tracking-widest px-2.5 h-5 flex items-center uppercase">Approved</Badge>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <h4 className="font-bold text-slate-900">{selectedPost.title}</h4>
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
                  className={`flex-1 rounded-xl ${selectedPost.is_pinned_trending ? 'bg-slate-200 text-slate-600' : 'bg-primary text-white'} h-10 font-black uppercase tracking-wider text-[11px] shadow-sm`}
                  onClick={() => { pinTrendingMutation.mutate(selectedPost.id); setSelectedPostId(null); }}
                >
                  {selectedPost.is_pinned_trending ? 'Unpin from Trending' : 'Pin to Trending'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TrendingPage;
