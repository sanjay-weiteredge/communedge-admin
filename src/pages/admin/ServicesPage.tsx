import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { mockServices, Service } from "@/lib/mock-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const ServicesPage = () => {
  const [services, setServices] = useState<Service[]>(mockServices);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<Service | null>(null);
  const [form, setForm] = useState({ name: "", description: "", category: "", price: "" });

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Name is required");
    if (editItem) {
      setServices(prev => prev.map(i => i.id === editItem.id ? { ...i, ...form } : i));
      toast.success("Service updated");
    } else {
      setServices(prev => [...prev, { ...form, id: Date.now().toString(), status: "active", createdAt: new Date().toISOString().split("T")[0] }]);
      toast.success("Service added");
    }
    setOpen(false);
    setEditItem(null);
    setForm({ name: "", description: "", category: "", price: "" });
  };

  const handleEdit = (item: Service) => {
    setEditItem(item);
    setForm({ name: item.name, description: item.description, category: item.category, price: item.price });
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    setServices(prev => prev.filter(i => i.id !== id));
    toast.success("Service deleted");
  };

  const columns = [
    { header: "Name", accessor: (row: Service) => <span className="font-medium text-foreground">{row.name}</span> },
    { header: "Category", accessor: (row: Service) => <Badge variant="secondary" className="text-[10px]">{row.category}</Badge> },
    { header: "Description", accessor: "description" as keyof Service, className: "hidden md:table-cell max-w-[200px] truncate" },
    { header: "Price", accessor: (row: Service) => <span className="font-semibold text-foreground">{row.price}</span> },
    { header: "Status", accessor: (row: Service) => <StatusBadge status={row.status} /> },
    { header: "Actions", accessor: (row: Service) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}><Pencil className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}><Trash2 className="h-3.5 w-3.5" /></Button>
      </div>
    ), className: "w-24" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services"
        description="Manage platform services and offerings"
        action={
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditItem(null); setForm({ name: "", description: "", category: "", price: "" }); } }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Service</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">{editItem ? "Edit" : "Add"} Service</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Pitch Deck Review" /></div>
                <div><Label>Category</Label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Fundraising" /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
                <div><Label>Price</Label><Input value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="$299" /></div>
                <Button className="w-full" onClick={handleSave}>{editItem ? "Update" : "Add"} Service</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={services} />
    </div>
  );
};

export default ServicesPage;
