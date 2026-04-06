import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { mockIndustries, Industry } from "@/lib/mock-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const IndustriesPage = () => {
  const [industries, setIndustries] = useState<Industry[]>(mockIndustries);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<Industry | null>(null);
  const [form, setForm] = useState({ name: "", description: "", icon: "" });

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Name is required");
    if (editItem) {
      setIndustries(prev => prev.map(i => i.id === editItem.id ? { ...i, ...form } : i));
      toast.success("Industry updated");
    } else {
      setIndustries(prev => [...prev, { ...form, id: Date.now().toString(), startupCount: 0, status: "active", createdAt: new Date().toISOString().split("T")[0] }]);
      toast.success("Industry added");
    }
    setOpen(false);
    setEditItem(null);
    setForm({ name: "", description: "", icon: "" });
  };

  const handleEdit = (item: Industry) => {
    setEditItem(item);
    setForm({ name: item.name, description: item.description, icon: item.icon });
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    setIndustries(prev => prev.filter(i => i.id !== id));
    toast.success("Industry deleted");
  };

  const columns = [
    { header: "Icon", accessor: (row: Industry) => <span className="text-xl">{row.icon}</span>, className: "w-12" },
    { header: "Name", accessor: (row: Industry) => <span className="font-medium text-foreground">{row.name}</span> },
    { header: "Description", accessor: "description" as keyof Industry, className: "hidden md:table-cell" },
    { header: "Startups", accessor: (row: Industry) => <span className="font-medium">{row.startupCount}</span>, className: "text-center" },
    { header: "Status", accessor: (row: Industry) => <StatusBadge status={row.status} /> },
    { header: "Actions", accessor: (row: Industry) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    ), className: "w-24" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Industries"
        description="Manage industry categories for startups"
        action={
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditItem(null); setForm({ name: "", description: "", icon: "" }); } }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Industry</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-display">{editItem ? "Edit" : "Add"} Industry</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Icon (emoji)</Label><Input value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} placeholder="🤖" /></div>
                <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="AI & Machine Learning" /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Build intelligent systems..." /></div>
                <Button className="w-full" onClick={handleSave}>{editItem ? "Update" : "Add"} Industry</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={industries} />
    </div>
  );
};

export default IndustriesPage;
