import { useState, useRef } from "react";
import { Plus, Trash2, Pencil, Upload, ImageIcon as LucideImageIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminService } from "@/services/adminService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

interface BannerCategory {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
  type: string;
  is_active: boolean;
  createdAt: string;
}

const CarouselPage = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [editBanner, setEditBanner] = useState<BannerCategory | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [page, setPage] = useState(1);
  const pageSize = 5;


  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: async () => {
      const all: BannerCategory[] = await adminService.getCategories();
      return all.filter(c => c.type === "BANNER");
    },
  });

  const totalPages = Math.ceil(categories.length / pageSize);
  const paginatedBanners = categories.slice((page - 1) * pageSize, page * pageSize);


  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("type", "BANNER");
      if (file) formData.append("image", file);

      if (editBanner) {
        return adminService.updateCategory(editBanner.id, formData);
      } else {
        return adminService.createCategory(formData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      toast.success(editBanner ? "Banner updated" : "Banner added");
      setOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save banner");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      toast.success("Banner deleted");
    },
  });

  const resetForm = () => {
    setEditBanner(null);
    setForm({ name: "", description: "" });
    setFile(null);
    setPreview(null);
  };

  const handleEdit = (banner: BannerCategory) => {
    setEditBanner(banner);
    setForm({ name: banner.name, description: banner.description || "" });
    setPreview(banner.imageUrl);
    setOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Title is required");
    if (!file && !editBanner) return toast.error("Image file is required");
    saveMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Carousel Banners"
        description="Manage high-impact banners for the platform homepage"
        action={
          <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button className="rounded-xl shadow-lg shadow-primary/10 bg-indigo-600 hover:bg-indigo-700 text-white">
                <Plus className="h-4 w-4 mr-2" /> Add Banner
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] sm:max-w-[450px] p-6 overflow-hidden">
              <DialogHeader className="mb-2">
                <DialogTitle className="font-display font-black text-2xl text-slate-800">
                  {editBanner ? "Update Banner" : "New Banner"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div
                  className="relative h-32 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors overflow-hidden group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {preview ? (
                    <>
                      <img src={preview} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Upload className="text-white h-6 w-6" />
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-4">
                      <LucideImageIcon className="h-6 w-6 text-slate-300 mx-auto mb-1" />
                      <p className="text-xs font-bold text-slate-400">Upload Image</p>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Banner Title</Label>
                    <Input className="rounded-xl h-10 text-sm" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="E.g. Summer Startup Launch" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description / Tagline</Label>
                    <Input className="rounded-xl h-10 text-sm" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Click to learn more about the event" />
                  </div>
                </div>

                <Button
                  className="w-full h-12 rounded-xl text-xs font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20"
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending ? "Connecting..." : (editBanner ? "Update Banner" : "Publish Banner")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedBanners.map((img) => (
          <Card key={img.id} className="border-none shadow-xl shadow-slate-200/50 overflow-hidden group hover:shadow-2xl transition-all duration-500 rounded-[2rem]">
            <div className="aspect-video bg-slate-100 relative group-hover:scale-[1.02] transition-transform duration-700">
              <img src={img.imageUrl} alt={img.name} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4">
                <StatusBadge status={img.is_active ? "active" : "inactive"} />
              </div>
            </div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <h3 className="font-display font-black text-xl text-slate-800 line-clamp-1">{img.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{img.description || "No description"}</p>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-12 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100"
                  onClick={() => handleEdit(img)}
                  disabled={saveMutation.isPending}
                >
                  <Pencil className="h-3 w-3" /> Update
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-12 w-12 rounded-xl text-destructive bg-red-50 border-red-100 hover:bg-red-100"
                  onClick={() => { if (confirm("Permanently delete this banner?")) deleteMutation.mutate(img.id); }}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {categories.length > pageSize && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-900 font-bold">{Math.min(categories.length, (page - 1) * pageSize + 1)}-{Math.min(categories.length, page * pageSize)}</span> of <span className="text-slate-900 font-bold">{categories.length}</span> banners
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-10 px-4 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all font-bold"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-10 px-4 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all font-bold"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {categories.length === 0 && !isLoading && (
        <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-100 rounded-[3rem]">
          <LucideImageIcon className="h-12 w-12 text-slate-200 mx-auto mb-4" />
          <h3 className="font-display font-black text-2xl text-slate-400">No Banners Found</h3>
          <p className="text-slate-400 text-sm mt-2">Add your first promotional banner to get started.</p>
        </div>
      )}
    </div>
  );
};

export default CarouselPage;

