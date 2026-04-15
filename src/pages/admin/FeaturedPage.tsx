import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Star, ShieldCheck, MapPin, Eye, Trash2, Loader2, BarChart3, TrendingUp, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { adminService } from "@/services/adminService";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";

import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const FeaturedPage = () => {
  const queryClient = useQueryClient();
  const [selectedStartupId, setSelectedStartupId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;


  const { data: startups = [], isLoading } = useQuery({
    queryKey: ["approvedStartups"],
    queryFn: adminService.getApprovedStartups,
    staleTime: 1000 * 60 * 10, // 10 minutes cache
  });

  const totalPages = Math.ceil(startups.length / pageSize);
  const paginatedStartups = startups.slice((page - 1) * pageSize, page * pageSize);



  const featureMutation = useMutation({
    mutationFn: adminService.featureStartup,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["approvedStartups"] });
      toast.success(data.message || "Startup featuring updated");
    },
    onError: () => toast.error("Failed to update featuring status"),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.deleteStartup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approvedStartups"] });
      toast.success("Startup deleted successfully");
    },
    onError: () => toast.error("Failed to delete startup"),
  });

  const selectedStartup = startups?.find((s: any) => s.id === selectedStartupId);

  const columns = [
    {
      header: "Startup", accessor: (row: any) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shadow-sm">
            {row.logo_url ? (
              <img src={row.logo_url} alt={row.name} className="h-full w-full object-cover" />
            ) : (
              <span className="font-black text-slate-200 text-xs">{row.name?.charAt(0)}</span>
            )}
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm leading-tight">{row.name}</p>
            <p className="text-[10px] text-slate-400 font-medium">{row.industry?.name || 'Venture'}</p>
          </div>
        </div>
      )
    },
    {
      header: "Growth", accessor: (row: any) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-slate-700">
            <TrendingUp className="h-3.5 w-3.5 text-primary" />
            <span className="font-black text-sm">{Math.floor(row.metrics?.trending_score || 0)}</span>
          </div>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-tighter">Engagement</p>
        </div>
      )
    },
    {
      header: "Views", accessor: (row: any) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-700">{row.metrics?.total_views || 0}</span>
          <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Traffic</p>
        </div>
      )
    },
    {
      header: "Actions", accessor: (row: any) => (
        <div className="flex items-center gap-1">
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
            className="h-8 w-8 p-0 text-slate-300 hover:bg-slate-50 hover:text-primary rounded-full"
            onClick={(e) => { e.stopPropagation(); setSelectedStartupId(row.id); }}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      ), className: "w-32"
    }
  ];

  return (
    <div className="space-y-6">
      <PageMeta
        title="Featured Management"
        description="Curate the pinnacle of the ecosystem by managing featured startups."
      />
      <PageHeader
        title="Featured Startups"

        description="Promote top startups to the homepage 'Feature This Week' carousel"
      />

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <DataTable columns={columns} data={paginatedStartups} />
          </div>

          {startups.length > pageSize && (
            <div className="flex items-center justify-between px-2">
              <p className="text-sm text-slate-500 font-medium">
                Showing <span className="text-slate-900 font-bold">{Math.min(startups.length, (page - 1) * pageSize + 1)}-{Math.min(startups.length, page * pageSize)}</span> of <span className="text-slate-900 font-bold">{startups.length}</span> startups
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


      <Dialog open={!!selectedStartupId} onOpenChange={(open) => !open && setSelectedStartupId(null)}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
          {selectedStartup && (
            <div className="bg-white">
              <div className="relative h-48 bg-slate-900">
                {selectedStartup.banner_url && (
                  <img src={selectedStartup.banner_url} className="w-full h-full object-cover opacity-60" alt="Banner" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                <div className="absolute -bottom-10 left-8">
                  <div className="h-20 w-20 rounded-[1.5rem] bg-white border-4 border-white shadow-xl flex items-center justify-center overflow-hidden">
                    {selectedStartup.logo_url ? (
                      <img src={selectedStartup.logo_url} className="h-full w-full object-cover" alt="Logo" />
                    ) : (
                      <span className="font-black text-slate-200 text-2xl">{selectedStartup.name?.charAt(0)}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-14 px-8 pb-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">{selectedStartup.name}</h2>
                    <p className="text-primary font-bold">{selectedStartup.tagline}</p>
                  </div>
                  <div className="flex gap-2">
                    {selectedStartup.is_verified && <Badge className="bg-primary text-white uppercase font-black text-[9px] tracking-widest h-6 px-3">Verified</Badge>}
                    {selectedStartup.is_featured && <Badge className="bg-amber-500 text-white uppercase font-black text-[9px] tracking-widest h-6 px-3">Featured</Badge>}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Location</p>
                    <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary" /> {selectedStartup.location || 'Global'}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Industry</p>
                    <p className="text-sm font-bold text-slate-700">{selectedStartup.industry?.name || 'AI & Tech'}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Team Size</p>
                    <p className="text-sm font-bold text-slate-700">{selectedStartup.team_size || '10-50'} members</p>
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">About Startup</p>
                  <p className="text-slate-600 text-sm leading-relaxed font-medium">
                    {selectedStartup.description}
                  </p>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-50">
                  <Button
                    className={`flex-1 rounded-2xl h-12 font-black uppercase tracking-widest text-xs shadow-lg transition-all ${selectedStartup.is_featured ? 'bg-slate-100 text-slate-400 hover:bg-slate-200' : 'bg-amber-500 text-white hover:bg-amber-600'}`}
                    onClick={() => { featureMutation.mutate(selectedStartup.id); setSelectedStartupId(null); }}
                  >
                    <Star className={`h-4 w-4 mr-2 ${selectedStartup.is_featured ? '' : 'fill-white'}`} />
                    {selectedStartup.is_featured ? 'Remove from Featured' : 'Feature on Homepage'}
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-2xl h-12 px-6 font-bold text-slate-400"
                    onClick={() => setSelectedStartupId(null)}
                  >
                    Close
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

export default FeaturedPage;
