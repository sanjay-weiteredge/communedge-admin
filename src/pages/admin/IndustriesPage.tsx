import { useState } from "react";
import { Plus, Pencil, Trash2, LayoutGrid, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminService } from "@/services/adminService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";


interface Industry {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  iconUrl: string;
  type: string;
  startupCount?: number;
  is_active: boolean;
  createdAt: string;
}

const IndustriesPage = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<Industry | null>(null);
  const [form, setForm] = useState({ name: "", description: "", iconUrl: "", type: "INDUSTRY" });
  const [page, setPage] = useState(1);
  const pageSize = 5;


  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: adminService.getCategories,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });


  // Filter for INDUSTRY type only
  const allIndustries = categories.filter((cat: Industry) => cat.type === "INDUSTRY");
  const totalPages = Math.ceil(allIndustries.length / pageSize);
  const paginatedIndustries = allIndustries.slice((page - 1) * pageSize, page * pageSize);


  const saveMutation = useMutation({
    mutationFn: (formData: any) => {
      if (editItem) {
        return adminService.updateCategory(editItem.id, formData);
      }
      return adminService.createCategory(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success(editItem ? "Industry updated" : "Industry created");
      setOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save industry");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success("Industry deleted");
    },
  });

  const resetForm = () => {
    setEditItem(null);
    setForm({ name: "", description: "", iconUrl: "", type: "INDUSTRY" });
  };

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Name is required");

    const submitData = {
      name: form.name,
      description: form.description,
      type: "INDUSTRY",
      iconUrl: form.iconUrl,
      is_active: true
    };

    saveMutation.mutate(submitData);
  };

  const handleEdit = (item: Industry) => {
    setEditItem(item);
    setForm({
      name: item.name,
      description: item.description,
      iconUrl: item.iconUrl || "",
      type: item.type
    });
    setOpen(true);
  };

  const columns = [
    {
      header: "Logo",
      accessor: (row: Industry) => (
        <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden">
          {row.iconUrl ? (
            <img src={row.iconUrl} className="h-full w-full object-cover" alt={row.name} />
          ) : row.imageUrl ? (
            <img src={row.imageUrl} className="h-full w-full object-cover" alt={row.name} />
          ) : (
            <LayoutGrid className="h-5 w-5 text-slate-300" />
          )}
        </div>
      ),
      className: "w-16"
    },
    { header: "Name", accessor: (row: Industry) => <span className="font-bold text-slate-700">{row.name}</span> },
    { header: "Description", accessor: (row: Industry) => <span className="text-slate-500 line-clamp-1">{row.description}</span>, className: "hidden md:table-cell" },
    { header: "Startups", accessor: (row: Industry) => <span className="font-bold text-slate-600">{row.startupCount || 0}</span>, className: "text-center" },
    { header: "Status", accessor: (row: Industry) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
    {
      header: "Actions", accessor: (row: Industry) => (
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
        title="Industries"
        description="Manage and moderate industry categories for startups on the platform."
      />
      <PageHeader
        title="Industries"

        description="Manage industry categories for startups"
        action={
          <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button className="rounded-xl shadow-lg shadow-primary/20"><Plus className="h-4 w-4 mr-2" /> Add Industry</Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2rem]">
              <DialogHeader>
                <DialogTitle className="font-display font-black text-2xl text-slate-800">{editItem ? "Edit" : "Add"} Industry</DialogTitle>
              </DialogHeader>
              <div className="space-y-5 mt-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Name</Label>
                  <Input className="rounded-xl" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="AI & Machine Learning" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Icon URL</Label>
                  <Input className="rounded-xl" value={form.iconUrl} onChange={e => setForm(f => ({ ...f, iconUrl: e.target.value }))} placeholder="https://cdn.jsdelivr.net/npm/lucide-static/icons/truck.svg" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description</Label>
                  <Textarea className="rounded-xl min-h-[100px]" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Build intelligent systems..." />
                </div>
                <Button
                  className="w-full h-12 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-primary/20 mt-2"
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending ? "Saving..." : (editItem ? "Update" : "Add") + " Industry"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={paginatedIndustries} />

      {allIndustries.length > pageSize && (
        <div className="flex items-center justify-between mt-6 px-2">
          <p className="text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-900 font-bold">{Math.min(allIndustries.length, (page - 1) * pageSize + 1)}-{Math.min(allIndustries.length, page * pageSize)}</span> of <span className="text-slate-900 font-bold">{allIndustries.length}</span> industries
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

export default IndustriesPage;
