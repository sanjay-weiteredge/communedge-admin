import { useState } from "react";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { mockVCFirms, VCFirm } from "@/lib/mock-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const VCFirmsPage = () => {
  const [firms, setFirms] = useState<VCFirm[]>(mockVCFirms);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<VCFirm | null>(null);
  const [form, setForm] = useState({ name: "", website: "", logoUrl: "", focus: "" });

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Name is required");
    const focusArr = form.focus.split(",").map(s => s.trim()).filter(Boolean);
    if (editItem) {
      setFirms(prev => prev.map(i => i.id === editItem.id ? { ...i, name: form.name, website: form.website, logoUrl: form.logoUrl, focus: focusArr } : i));
      toast.success("VC Firm updated");
    } else {
      setFirms(prev => [...prev, { name: form.name, website: form.website, logoUrl: form.logoUrl, focus: focusArr, id: Date.now().toString(), status: "active", createdAt: new Date().toISOString().split("T")[0] }]);
      toast.success("VC Firm added");
    }
    setOpen(false);
    setEditItem(null);
    setForm({ name: "", website: "", logoUrl: "", focus: "" });
  };

  const handleEdit = (item: VCFirm) => {
    setEditItem(item);
    setForm({ name: item.name, website: item.website, logoUrl: item.logoUrl, focus: item.focus.join(", ") });
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    setFirms(prev => prev.filter(i => i.id !== id));
    toast.success("VC Firm deleted");
  };

  const columns = [
    { header: "Name", accessor: (row: VCFirm) => <span className="font-medium text-foreground">{row.name}</span> },
    { header: "Website", accessor: (row: VCFirm) => (
      <a href={row.website} target="_blank" rel="noopener" className="text-primary hover:underline text-sm flex items-center gap-1">
        {row.website.replace(/https?:\/\//, "")} <ExternalLink className="h-3 w-3" />
      </a>
    ), className: "hidden md:table-cell" },
    { header: "Focus", accessor: (row: VCFirm) => (
      <div className="flex gap-1 flex-wrap">
        {row.focus.map(f => <Badge key={f} variant="secondary" className="text-[10px]">{f}</Badge>)}
      </div>
    ) },
    { header: "Status", accessor: (row: VCFirm) => <StatusBadge status={row.status} /> },
    { header: "Actions", accessor: (row: VCFirm) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}><Pencil className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}><Trash2 className="h-3.5 w-3.5" /></Button>
      </div>
    ), className: "w-24" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="VC Firms"
        description="Manage venture capital firm partnerships"
        action={
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditItem(null); setForm({ name: "", website: "", logoUrl: "", focus: "" }); } }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add VC Firm</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">{editItem ? "Edit" : "Add"} VC Firm</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Sequoia Capital" /></div>
                <div><Label>Website</Label><Input value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} placeholder="https://sequoiacap.com" /></div>
                <div><Label>Logo URL</Label><Input value={form.logoUrl} onChange={e => setForm(f => ({ ...f, logoUrl: e.target.value }))} placeholder="https://..." /></div>
                <div><Label>Focus Areas (comma separated)</Label><Input value={form.focus} onChange={e => setForm(f => ({ ...f, focus: e.target.value }))} placeholder="AI, SaaS, Fintech" /></div>
                <Button className="w-full" onClick={handleSave}>{editItem ? "Update" : "Add"} VC Firm</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={firms} />
    </div>
  );
};

export default VCFirmsPage;
