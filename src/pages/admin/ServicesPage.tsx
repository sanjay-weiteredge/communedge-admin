import { useState } from "react";
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminService } from "@/services/adminService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";

import { cn } from "@/lib/utils";

const ServicesPage = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("categories");
  const [open, setOpen] = useState(false);

  // States for Categories
  const [editCategory, setEditCategory] = useState<any>(null);
  const [catForm, setCatForm] = useState({ name: "", description: "" });

  // States for Plans
  const [editPlan, setEditPlan] = useState<any>(null);
  const [planForm, setPlanForm] = useState({ name: "", description: "", price: "", service_id: "" });

  const [pageCategories, setPageCategories] = useState(1);
  const [pagePlans, setPagePlans] = useState(1);
  const pageSize = 5;


  // ── Queries ────────────────────────────────────────────────────────────────
  const { data: categories = [] } = useQuery({
    queryKey: ["admin-service-categories"],
    queryFn: adminService.getServices,
    staleTime: 1000 * 60 * 5,
  });

  const { data: plans = [] } = useQuery({
    queryKey: ["admin-service-plans"],
    queryFn: adminService.getServicePlans,
    staleTime: 1000 * 60 * 5,
  });

  // ── Mutations — Categories ────────────────────────────────────────────────
  const saveCatMutation = useMutation({
    mutationFn: (data: any) => editCategory ? adminService.updateService(editCategory.id, data) : adminService.createService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-service-categories"] });
      toast.success(editCategory ? "Category updated" : "Category added");
      setOpen(false);
      resetForms();
    },
  });

  const deleteCatMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-service-categories"] });
      toast.success("Category deleted");
    },
  });

  // ── Mutations — Plans ─────────────────────────────────────────────────────
  const savePlanMutation = useMutation({
    mutationFn: (data: any) => editPlan ? adminService.updateServicePlan(editPlan.id, data) : adminService.createServicePlan(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-service-plans"] });
      toast.success(editPlan ? "Plan updated" : "Plan added");
      setOpen(false);
      resetForms();
    },
  });

  const deletePlanMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteServicePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-service-plans"] });
      toast.success("Plan deleted");
    },
  });

  const resetForms = () => {
    setEditCategory(null);
    setEditPlan(null);
    setCatForm({ name: "", description: "" });
    setPlanForm({ name: "", description: "", price: "", service_id: "" });
  };

  const handleSave = () => {
    if (activeTab === "categories") {
      if (!catForm.name.trim()) return toast.error("Name is required");
      saveCatMutation.mutate(catForm);
    } else {
      if (!planForm.name.trim() || !planForm.service_id) return toast.error("Name and Category are required");
      savePlanMutation.mutate(planForm);
    }
  };

  // ── Column Definitions ─────────────────────────────────────────────────────
  const categoryColumns = [
    {
      header: "S.No",
      accessor: (_: any, index: number) => <span className="text-[10px] font-black text-slate-400">{(index + 1).toString().padStart(2, '0')}</span>,
      className: "w-12 text-center"
    },
    { header: "Name", accessor: (row: any) => <span className="font-bold text-slate-700">{row.name}</span> },
    { header: "Description", accessor: (row: any) => <span className="text-slate-500 line-clamp-1">{row.description}</span>, className: "hidden md:table-cell" },
    { header: "Status", accessor: (row: any) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
    {
      header: "Actions", accessor: (row: any) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-orange-50" onClick={(e) => { e.stopPropagation(); setEditCategory(row); setCatForm({ name: row.name, description: row.description || "" }); setOpen(true); }}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/5" onClick={(e) => { e.stopPropagation(); if (confirm("Are you sure?")) deleteCatMutation.mutate(row.id); }}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ), className: "w-24"
    },
  ];

  const totalPagesCategories = Math.ceil(categories.length / pageSize);
  const paginatedCategories = categories.slice((pageCategories - 1) * pageSize, pageCategories * pageSize);

  const totalPagesPlans = Math.ceil(plans.length / pageSize);
  const paginatedPlans = plans.slice((pagePlans - 1) * pageSize, pagePlans * pageSize);

  const planColumns = [

    {
      header: "S.No",
      accessor: (_: any, index: number) => <span className="text-[10px] font-black text-slate-400">{(index + 1).toString().padStart(2, '0')}</span>,
      className: "w-12 text-center"
    },
    { header: "Plan Name", accessor: (row: any) => <span className="font-bold text-slate-700">{row.name}</span> },
    { header: "Group", accessor: (row: any) => <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-black uppercase text-slate-500">{row.parentService?.name || "Uncategorized"}</span> },
    { header: "Price", accessor: (row: any) => <span className="font-black text-blue-600 tracking-tight">{row.price}</span> },
    { header: "Status", accessor: (row: any) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
    {
      header: "Actions", accessor: (row: any) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-blue-50" onClick={(e) => { e.stopPropagation(); setEditPlan(row); setPlanForm({ name: row.name, description: row.description || "", price: row.price || "", service_id: row.service_id }); setOpen(true); }}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/5" onClick={(e) => { e.stopPropagation(); if (confirm("Are you sure?")) deletePlanMutation.mutate(row.id); }}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ), className: "w-24"
    },
  ];

  return (
    <div className="space-y-6">
      <PageMeta
        title="Services"
        description="Manage the product and service offerings available on the platform."
      />
      <PageHeader
        title="Services Management"
        description="Organize categories and define service plans"
        action={
          <Dialog open={open} onOpenChange={(v) => { if (!v) resetForms(); setOpen(v); }}>
            <DialogTrigger asChild>
              <Button className={cn("rounded-xl shadow-lg transition-all", activeTab === "categories" ? "bg-orange-500 hover:bg-orange-600 shadow-orange-500/20" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20")}>
                <Plus className="h-4 w-4 mr-2" />
                Add {activeTab === "categories" ? "Category" : "Plan"}
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2rem]">
              <DialogHeader>
                <DialogTitle className="font-display font-black text-2xl text-slate-800">
                  {editCategory || editPlan ? "Edit" : "Add"} {activeTab === "categories" ? "Category" : "Plan"}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 mt-4">
                {activeTab === "categories" ? (
                  <>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Category Name</Label>
                      <Input className="rounded-xl" value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} placeholder="Strategy & Ops" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description</Label>
                      <Textarea className="rounded-xl" value={catForm.description} onChange={e => setCatForm(f => ({ ...f, description: e.target.value }))} />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Category</Label>
                      <Select value={planForm.service_id} onValueChange={val => setPlanForm(f => ({ ...f, service_id: val }))}>
                        <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select Category" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {categories.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Plan Name</Label>
                      <Input className="rounded-xl" value={planForm.name} onChange={e => setPlanForm(f => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Price Display</Label>
                      <Input className="rounded-xl" value={planForm.price} onChange={e => setPlanForm(f => ({ ...f, price: e.target.value }))} placeholder="$99/mo" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description</Label>
                      <Textarea className="rounded-xl" value={planForm.description} onChange={e => setPlanForm(f => ({ ...f, description: e.target.value }))} />
                    </div>
                  </>
                )}

                <Button
                  className={cn("w-full h-12 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg transition-all", activeTab === "categories" ? "bg-orange-500 hover:bg-orange-600 shadow-orange-500/20" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20")}
                  onClick={handleSave}
                  disabled={saveCatMutation.isPending || savePlanMutation.isPending}
                >
                  {saveCatMutation.isPending || savePlanMutation.isPending ? "Saving..." : (editCategory || editPlan ? "Update" : "Add") + " " + (activeTab === "categories" ? "Category" : "Plan")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <Tabs defaultValue="categories" className="w-full" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
          <TabsList className="bg-slate-50 border border-slate-100 p-1 rounded-2xl h-14">
            <TabsTrigger
              value="categories"
              className="rounded-xl h-full px-6 data-[state=active]:bg-white data-[state=active]:text-orange-500 data-[state=active]:shadow-sm font-bold text-sm"
            >
              Categories
              <span className="ml-2 bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full text-[10px]">{categories.length}</span>
            </TabsTrigger>
            <TabsTrigger
              value="plans"
              className="rounded-xl h-full px-6 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm font-bold text-sm"
            >
              Service Plans
              <span className="ml-2 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-[10px]">{plans.length}</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="categories" className="mt-0">
          <DataTable columns={categoryColumns} data={paginatedCategories} />
          {categories.length > pageSize && (
            <div className="flex items-center justify-between mt-6 px-2">
              <p className="text-sm text-slate-500 font-medium">
                Showing <span className="text-slate-900 font-bold">{Math.min(categories.length, (pageCategories - 1) * pageSize + 1)}-{Math.min(categories.length, pageCategories * pageSize)}</span> of <span className="text-slate-900 font-bold">{categories.length}</span> categories
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl border-slate-200" onClick={() => setPageCategories(p => Math.max(1, p - 1))} disabled={pageCategories === 1}>
                  <ChevronLeft className="h-4 w-4 mr-2" /> Previous
                </Button>
                <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl border-slate-200" onClick={() => setPageCategories(p => Math.min(totalPagesCategories, p + 1))} disabled={pageCategories >= totalPagesCategories}>
                  Next <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
        <TabsContent value="plans" className="mt-0">
          <DataTable columns={planColumns} data={paginatedPlans} />
          {plans.length > pageSize && (
            <div className="flex items-center justify-between mt-6 px-2">
              <p className="text-sm text-slate-500 font-medium">
                Showing <span className="text-slate-900 font-bold">{Math.min(plans.length, (pagePlans - 1) * pageSize + 1)}-{Math.min(plans.length, pagePlans * pageSize)}</span> of <span className="text-slate-900 font-bold">{plans.length}</span> plans
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl border-slate-200" onClick={() => setPagePlans(p => Math.max(1, p - 1))} disabled={pagePlans === 1}>
                  <ChevronLeft className="h-4 w-4 mr-2" /> Previous
                </Button>
                <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl border-slate-200" onClick={() => setPagePlans(p => Math.min(totalPagesPlans, p + 1))} disabled={pagePlans >= totalPagesPlans}>
                  Next <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

      </Tabs>
    </div>
  );
};

export default ServicesPage;
