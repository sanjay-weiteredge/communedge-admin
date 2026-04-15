import { useState } from "react";
import { Plus, Pencil, Trash2, ExternalLink, Building2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminService } from "@/services/adminService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";


interface Partner {
  id: string;
  name: string;
  category: string;
  logo_url: string;
  website_url: string;
  display_order: number;
  is_active: boolean;
  createdAt: string;
}

const VCFirmsPage = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<Partner | null>(null);
  const [form, setForm] = useState({ name: "", category: "", logo_url: "", website_url: "", display_order: 0 });
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const { data: partners = [], isLoading } = useQuery({
    queryKey: ["admin-partners"],
    queryFn: adminService.getPartners,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  const totalPages = Math.ceil(partners.length / pageSize);
  const paginatedPartners = partners.slice((page - 1) * pageSize, page * pageSize);




  const saveMutation = useMutation({
    mutationFn: (data: any) => {
      if (editItem) return adminService.updatePartner(editItem.id, data);
      return adminService.createPartner(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-partners"] });
      toast.success(editItem ? "Partner updated" : "Partner added");
      setOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save partner");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.deletePartner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-partners"] });
      toast.success("Partner deleted");
    },
  });

  const resetForm = () => {
    setEditItem(null);
    setForm({ name: "", category: "", logo_url: "", website_url: "", display_order: 0 });
  };

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Name is required");
    saveMutation.mutate(form);
  };

  const handleEdit = (item: Partner) => {
    setEditItem(item);
    setForm({
      name: item.name,
      category: item.category,
      logo_url: item.logo_url,
      website_url: item.website_url,
      display_order: item.display_order
    });
    setOpen(true);
  };

  const columns = [
    {
      header: "Logo",
      accessor: (row: Partner) => (
        <div className="h-10 w-10 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden">
          {row.logo_url ? (
            <img src={row.logo_url} className="h-full w-full object-contain p-1" alt={row.name} />
          ) : (
            <Building2 className="h-5 w-5 text-slate-300" />
          )}
        </div>
      ),
      className: "w-16"
    },
    { header: "Name", accessor: (row: Partner) => <span className="font-bold text-slate-700">{row.name}</span> },
    {
      header: "Website", accessor: (row: Partner) => (
        row.website_url ? (
          <a href={row.website_url} target="_blank" rel="noopener" className="text-primary hover:underline text-sm flex items-center gap-1 font-medium">
            {row.website_url.replace(/https?:\/\//, "").split('/')[0]} <ExternalLink className="h-3 w-3" />
          </a>
        ) : <span className="text-slate-400 text-xs">No website</span>
      ), className: "hidden md:table-cell"
    },
    {
      header: "Focus Areas", accessor: (row: Partner) => (
        <div className="flex gap-1 flex-wrap">
          {row.category?.split(',').map(f => <Badge key={f} variant="secondary" className="text-[10px] bg-slate-100 text-slate-600 border-none px-2">{f.trim()}</Badge>)}
        </div>
      )
    },
    { header: "Order", accessor: "display_order" as keyof Partner, className: "w-16 text-center" },
    { header: "Status", accessor: (row: Partner) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
    {
      header: "Actions", accessor: (row: Partner) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary hover:bg-primary/5" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/5" onClick={(e) => { e.stopPropagation(); if (confirm("Are you sure?")) deleteMutation.mutate(row.id); }}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ), className: "w-24"
    },
  ];

  return (
    <div className="space-y-6">
      <PageMeta
        title="VC Firms"
        description="Manage venture capital firm partnerships and investors in the ecosystem."
      />
      <PageHeader
        title="VC Firms & Partners"

        description="Manage venture capital firm partnerships and investors"
        action={
          <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button className="rounded-xl shadow-lg shadow-primary/20"><Plus className="h-4 w-4 mr-2" /> Add Partner</Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2rem]">
              <DialogHeader><DialogTitle className="font-display font-black text-2xl text-slate-800">{editItem ? "Edit" : "Add"} Partner</DialogTitle></DialogHeader>
              <div className="space-y-5 mt-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Name</Label>
                  <Input className="rounded-xl" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Sequoia Capital" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Website URL</Label>
                  <Input className="rounded-xl" value={form.website_url} onChange={e => setForm(f => ({ ...f, website_url: e.target.value }))} placeholder="https://sequoiacap.com" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Logo URL</Label>
                  <Input className="rounded-xl" value={form.logo_url} onChange={e => setForm(f => ({ ...f, logo_url: e.target.value }))} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Focus Areas (comma separated)</Label>
                  <Input className="rounded-xl" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="AI, SaaS, Fintech" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Display Order</Label>
                  <Input className="rounded-xl" type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: parseInt(e.target.value) || 0 }))} />
                </div>
                <Button
                  className="w-full h-12 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-primary/20 mt-2"
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending ? "Saving..." : (editItem ? "Update" : "Add") + " Partner"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={paginatedPartners} />

      {partners.length > pageSize && (
        <div className="flex items-center justify-between mt-6 px-2">
          <p className="text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-900 font-bold">{Math.min(partners.length, (page - 1) * pageSize + 1)}-{Math.min(partners.length, page * pageSize)}</span> of <span className="text-slate-900 font-bold">{partners.length}</span> partners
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
  );
};

export default VCFirmsPage;
