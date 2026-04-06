import { useState } from "react";
import { Plus, Trash2, GripVertical, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { mockCarouselImages, CarouselImage } from "@/lib/mock-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

const CarouselPage = () => {
  const [images, setImages] = useState<CarouselImage[]>(mockCarouselImages);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", imageUrl: "", link: "" });

  const handleAdd = () => {
    if (!form.title.trim() || !form.imageUrl.trim()) return toast.error("Title and image URL are required");
    setImages(prev => [...prev, { ...form, id: Date.now().toString(), order: prev.length + 1, status: "active", createdAt: new Date().toISOString().split("T")[0] }]);
    toast.success("Image added");
    setOpen(false);
    setForm({ title: "", imageUrl: "", link: "" });
  };

  const toggleStatus = (id: string) => {
    setImages(prev => prev.map(i => i.id === id ? { ...i, status: i.status === "active" ? "inactive" : "active" } : i));
  };

  const handleDelete = (id: string) => {
    setImages(prev => prev.filter(i => i.id !== id));
    toast.success("Image deleted");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Carousel Images"
        description="Manage homepage carousel slides"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Image</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">Add Carousel Image</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Launch Week 2024" /></div>
                <div><Label>Image URL</Label><Input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." /></div>
                <div><Label>Link</Label><Input value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} placeholder="/events" /></div>
                <Button className="w-full" onClick={handleAdd}>Add Image</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {images.map((img) => (
          <Card key={img.id} className="border border-border overflow-hidden">
            <div className="aspect-video bg-muted relative">
              <img src={img.imageUrl} alt={img.title} className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2">
                <StatusBadge status={img.status} />
              </div>
              <div className="absolute top-2 right-2 flex gap-1">
                <span className="bg-card/80 backdrop-blur-sm text-foreground text-xs px-2 py-1 rounded-md font-medium flex items-center gap-1">
                  <GripVertical className="h-3 w-3" /> #{img.order}
                </span>
              </div>
            </div>
            <CardContent className="p-4">
              <h3 className="font-medium text-foreground text-sm">{img.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{img.link}</p>
              <div className="flex gap-2 mt-3">
                <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => toggleStatus(img.id)}>
                  {img.status === "active" ? <><EyeOff className="h-3 w-3 mr-1" /> Hide</> : <><Eye className="h-3 w-3 mr-1" /> Show</>}
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs text-destructive" onClick={() => handleDelete(img.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CarouselPage;
