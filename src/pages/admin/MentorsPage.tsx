import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { mockMentors, Mentor } from "@/lib/mock-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const MentorsPage = () => {
  const [mentors, setMentors] = useState<Mentor[]>(mockMentors);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<Mentor | null>(null);
  const [form, setForm] = useState({ name: "", title: "", company: "", expertise: "", avatarUrl: "" });

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Name is required");
    const expertiseArr = form.expertise.split(",").map(s => s.trim()).filter(Boolean);
    if (editItem) {
      setMentors(prev => prev.map(i => i.id === editItem.id ? { ...i, ...form, expertise: expertiseArr } : i));
      toast.success("Mentor updated");
    } else {
      setMentors(prev => [...prev, { ...form, expertise: expertiseArr, id: Date.now().toString(), status: "active", createdAt: new Date().toISOString().split("T")[0] }]);
      toast.success("Mentor added");
    }
    setOpen(false);
    setEditItem(null);
    setForm({ name: "", title: "", company: "", expertise: "", avatarUrl: "" });
  };

  const handleEdit = (item: Mentor) => {
    setEditItem(item);
    setForm({ name: item.name, title: item.title, company: item.company, expertise: item.expertise.join(", "), avatarUrl: item.avatarUrl });
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    setMentors(prev => prev.filter(i => i.id !== id));
    toast.success("Mentor deleted");
  };

  const columns = [
    { header: "Name", accessor: (row: Mentor) => (
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-semibold text-xs">{row.name.charAt(0)}</div>
        <div>
          <p className="font-medium text-foreground text-sm">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.title} at {row.company}</p>
        </div>
      </div>
    ) },
    { header: "Expertise", accessor: (row: Mentor) => (
      <div className="flex gap-1 flex-wrap">
        {row.expertise.map(e => <Badge key={e} variant="secondary" className="text-[10px]">{e}</Badge>)}
      </div>
    ), className: "hidden md:table-cell" },
    { header: "Status", accessor: (row: Mentor) => <StatusBadge status={row.status} /> },
    { header: "Actions", accessor: (row: Mentor) => (
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}><Pencil className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}><Trash2 className="h-3.5 w-3.5" /></Button>
      </div>
    ), className: "w-24" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mentors"
        description="Manage mentor profiles and assignments"
        action={
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditItem(null); setForm({ name: "", title: "", company: "", expertise: "", avatarUrl: "" }); } }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Mentor</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">{editItem ? "Edit" : "Add"} Mentor</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Sarah Chen" /></div>
                <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="CTO" /></div>
                <div><Label>Company</Label><Input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} placeholder="TechCorp" /></div>
                <div><Label>Expertise (comma separated)</Label><Input value={form.expertise} onChange={e => setForm(f => ({ ...f, expertise: e.target.value }))} placeholder="AI, Engineering" /></div>
                <div><Label>Avatar URL</Label><Input value={form.avatarUrl} onChange={e => setForm(f => ({ ...f, avatarUrl: e.target.value }))} placeholder="https://..." /></div>
                <Button className="w-full" onClick={handleSave}>{editItem ? "Update" : "Add"} Mentor</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={mentors} />
    </div>
  );
};

export default MentorsPage;
