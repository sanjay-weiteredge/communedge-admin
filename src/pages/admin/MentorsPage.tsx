import { useState } from "react";
import { Plus, Pencil, Trash2, Linkedin, Twitter, Mail, User, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminService } from "@/services/adminService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";


interface Mentor {
  id: string;
  name: string;
  title: string;
  company: string;
  bio: string;
  expertise: string[];
  avatar_url: string;
  linkedin_url: string;
  twitter_url: string;
  email: string;
  display_order: number;
  is_active: boolean;
  createdAt: string;
}

const MentorsPage = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<Mentor | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [form, setForm] = useState({
    name: "", title: "", company: "", bio: "",
    expertise: "", linkedin_url: "", twitter_url: "",
    email: "", display_order: 0
  });

  const { data: mentors = [], isLoading } = useQuery({
    queryKey: ["admin-mentors"],
    queryFn: adminService.getMentors,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  const totalPages = Math.ceil(mentors.length / pageSize);
  const paginatedMentors = mentors.slice((page - 1) * pageSize, page * pageSize);




  const saveMutation = useMutation({
    mutationFn: (data: FormData) => {
      if (editItem) return adminService.updateMentor(editItem.id, data);
      return adminService.createMentor(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-mentors"] });
      toast.success(editItem ? "Mentor updated" : "Mentor added");
      setOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save mentor");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.deleteMentor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-mentors"] });
      toast.success("Mentor deleted");
    },
  });

  const resetForm = () => {
    setEditItem(null);
    setSelectedFile(null);
    setForm({
      name: "", title: "", company: "", bio: "",
      expertise: "", linkedin_url: "", twitter_url: "",
      email: "", display_order: 0
    });
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.title.trim()) return toast.error("Name and Title are required");

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value.toString());
    });

    if (selectedFile) {
      formData.append("avatar", selectedFile);
    }

    saveMutation.mutate(formData);
  };

  const handleEdit = (item: Mentor) => {
    setEditItem(item);
    setForm({
      name: item.name,
      title: item.title,
      company: item.company || "",
      bio: item.bio || "",
      expertise: item.expertise?.join(", ") || "",
      linkedin_url: item.linkedin_url || "",
      twitter_url: item.twitter_url || "",
      email: item.email || "",
      display_order: item.display_order || 0
    });
    setOpen(true);
  };

  const columns = [
    {
      header: "Mentor",
      accessor: (row: Mentor) => (
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-[1.2rem] bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden shadow-sm">
            {row.avatar_url ? (
              <img src={row.avatar_url} className="h-full w-full object-cover" alt={row.name} />
            ) : (
              <User className="h-5 w-5 text-slate-300" />
            )}
          </div>
          <div>
            <p className="font-bold text-slate-800 leading-tight">{row.name}</p>
            <p className="text-[11px] text-slate-500 font-medium">{row.title} {row.company && `@ ${row.company}`}</p>
          </div>
        </div>
      )
    },
    {
      header: "Expertise",
      accessor: (row: Mentor) => (
        <div className="flex gap-1 flex-wrap max-w-[200px]">
          {row.expertise?.map(e => <Badge key={e} variant="secondary" className="text-[10px] bg-primary/5 text-primary border-none px-2">{e}</Badge>)}
        </div>
      ),
      className: "hidden md:table-cell"
    },
    {
      header: "Social",
      accessor: (row: Mentor) => (
        <div className="flex gap-2">
          {row.linkedin_url && <a href={row.linkedin_url} target="_blank" className="text-slate-400 hover:text-[#0077b5] transition-colors"><Linkedin className="h-3.5 w-3.5" /></a>}
          {row.twitter_url && <a href={row.twitter_url} target="_blank" className="text-slate-400 hover:text-[#1da1f2] transition-colors"><Twitter className="h-3.5 w-3.5" /></a>}
          {row.email && <a href={`mailto:${row.email}`} className="text-slate-400 hover:text-primary transition-colors"><Mail className="h-3.5 w-3.5" /></a>}
        </div>
      )
    },
    { header: "Order", accessor: "display_order" as keyof Mentor, className: "w-16 text-center" },
    { header: "Status", accessor: (row: Mentor) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
    {
      header: "Actions", accessor: (row: Mentor) => (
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
        title="Mentors"
        description="Manage the visionary mentors supporting our startup ecosystem."
      />
      <PageHeader
        title="Mentors"

        description="Manage the visionary mentors supporting our startup ecosystem"
        action={
          <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button className="rounded-xl shadow-lg shadow-primary/20"><Plus className="h-4 w-4 mr-2" /> Add Mentor</Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-display font-black text-2xl text-slate-800">{editItem ? "Edit" : "Add"} Mentor</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-5 mt-4">
                <div className="col-span-2 space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Profile Photo</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-[1.5rem] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                      {selectedFile ? (
                        <img src={URL.createObjectURL(selectedFile)} className="h-full w-full object-cover" alt="Preview" />
                      ) : editItem?.avatar_url ? (
                        <img src={editItem.avatar_url} className="h-full w-full object-cover" alt="Current" />
                      ) : (
                        <User className="h-6 w-6 text-slate-300" />
                      )}
                    </div>
                    <Input
                      type="file"
                      accept="image/*"
                      className="rounded-xl text-xs"
                      onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Name</Label>
                  <Input className="rounded-xl" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="John Doe" />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Title</Label>
                  <Input className="rounded-xl" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Principal Architect" />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Company</Label>
                  <Input className="rounded-xl" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} placeholder="Global Tech" />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contact Email</Label>
                  <Input className="rounded-xl" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@example.com" />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Expertise (comma separated)</Label>
                  <Input className="rounded-xl" value={form.expertise} onChange={e => setForm(f => ({ ...f, expertise: e.target.value }))} placeholder="AWS, Distributed Systems, Team Leadership" />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Bio</Label>
                  <Textarea className="rounded-xl min-h-[80px]" value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Short professional summary..." />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">LinkedIn URL</Label>
                  <Input className="rounded-xl" value={form.linkedin_url} onChange={e => setForm(f => ({ ...f, linkedin_url: e.target.value }))} placeholder="https://linkedin.com/in/..." />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Twitter URL</Label>
                  <Input className="rounded-xl" value={form.twitter_url} onChange={e => setForm(f => ({ ...f, twitter_url: e.target.value }))} placeholder="https://twitter.com/..." />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Display Order</Label>
                  <Input className="rounded-xl" type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: parseInt(e.target.value) || 0 }))} />
                </div>
              </div>
              <DialogFooter className="mt-6">
                <Button
                  className="w-full h-12 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-primary/20"
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending ? "Saving..." : (editItem ? "Update" : "Add") + " Mentor"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable columns={columns} data={paginatedMentors} />

      {mentors.length > pageSize && (
        <div className="flex items-center justify-between mt-6 px-2">
          <p className="text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-900 font-bold">{Math.min(mentors.length, (page - 1) * pageSize + 1)}-{Math.min(mentors.length, page * pageSize)}</span> of <span className="text-slate-900 font-bold">{mentors.length}</span> mentors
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

export default MentorsPage;
