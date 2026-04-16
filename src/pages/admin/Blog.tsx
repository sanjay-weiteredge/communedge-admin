import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, MoreHorizontal, Loader2, Plus, Trash2, Edit, ExternalLink, Image as ImageIcon, Layout, Type, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { blogService, Blog } from "@/services/blogService";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { PageMeta } from "@/components/admin/PageMeta";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const BlogPage = () => {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

    // Form State
    const [formData, setFormData] = useState<Partial<Blog>>({
        title: "",
        slug: "",
        content: "",
        author: "Admin",
        image_url: "",
        category: "Updates",
        status: "PUBLISHED"
    });

    const { data: blogs = [], isLoading } = useQuery({
        queryKey: ["admin-blogs"],
        queryFn: blogService.getAllBlogs,
    });

    // Mutations
    const createMutation = useMutation({
        mutationFn: blogService.createBlog,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
            toast.success("Blog post created successfully");
            closeForm();
        },
        onError: (error: any) => toast.error(error.message || "Failed to create blog"),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string, data: Partial<Blog> }) => blogService.updateBlog(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
            toast.success("Blog post updated successfully");
            closeForm();
        },
        onError: (error: any) => toast.error(error.message || "Failed to update blog"),
    });

    const deleteMutation = useMutation({
        mutationFn: blogService.deleteBlog,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
            toast.success("Blog post deleted");
        },
        onError: () => toast.error("Failed to delete blog"),
    });

    const filteredBlogs = blogs.filter(blog =>
        blog.title.toLowerCase().includes(search.toLowerCase()) ||
        blog.category?.toLowerCase().includes(search.toLowerCase())
    );

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .replace(/[^\w ]+/g, '')
            .replace(/ +/g, '-');
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        setFormData(prev => ({
            ...prev,
            title,
            slug: editingBlog ? prev.slug : generateSlug(title)
        }));
    };

    const openCreateForm = () => {
        setEditingBlog(null);
        setFormData({
            title: "",
            slug: "",
            content: "",
            author: "Admin",
            image_url: "",
            category: "Updates",
            status: "PUBLISHED"
        });
        setIsFormOpen(true);
    };

    const openEditForm = (blog: Blog) => {
        setEditingBlog(blog);
        setFormData({
            title: blog.title,
            slug: blog.slug,
            content: blog.content,
            author: blog.author,
            image_url: blog.image_url,
            category: blog.category,
            status: "PUBLISHED"
        });
        setIsFormOpen(true);
    };

    const closeForm = () => {
        setIsFormOpen(false);
        setEditingBlog(null);
    };

    const handleSubmit = () => {
        if (!formData.title || !formData.content || !formData.slug) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (editingBlog) {
            updateMutation.mutate({ id: editingBlog.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const columns = [
        {
            header: "Blog Post",
            accessor: (row: Blog) => (
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center overflow-hidden">
                        {row.image_url ? (
                            <img src={row.image_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                            <ImageIcon className="h-5 w-5 text-primary/40" />
                        )}
                    </div>
                    <div>
                        <p className="font-bold text-sm text-foreground leading-tight">{row.title}</p>
                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{row.category || 'Uncategorized'}</p>
                    </div>
                </div>
            )
        },
        {
            header: "Slug",
            accessor: (row: Blog) => (
                <code className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">/{row.slug}</code>
            )
        },
        {
            header: "Status",
            accessor: (row: Blog) => (
                <Badge variant={row.status === 'PUBLISHED' ? 'default' : 'secondary'} className="text-[10px] uppercase font-black px-2 py-0">
                    {row.status}
                </Badge>
            )
        },
        {
            header: "Published",
            accessor: (row: Blog) => {
                const date = row.published_at || row.created_at;
                return (
                    <span className="text-xs text-muted-foreground font-medium">
                        {date ? new Date(date).toLocaleDateString() : 'N/A'}
                    </span>
                );
            }
        },
        {
            header: "",
            accessor: (row: Blog) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/5 hover:text-primary transition-colors">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl">
                        <DropdownMenuItem onClick={() => openEditForm(row)} className="gap-2">
                            <Edit className="h-4 w-4" /> Edit Content
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => { if (confirm("Are you sure you want to delete this blog post?")) deleteMutation.mutate(row.id); }}
                            className="gap-2 text-red-600 focus:text-red-600 focus:bg-red-50"
                        >
                            <Trash2 className="h-4 w-4" /> Delete Permanently
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
            className: "w-12"
        },
    ];

    return (
        <div className="space-y-6">
            <PageMeta title="Blog Management" description="Create and manage your platform's editorial content and updates." />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <PageHeader title="Editorial & Blog" description="Manage your stories, updates, and platform insights" />
                <Button onClick={openCreateForm} className="bg-primary hover:bg-primary/90 text-white font-black text-[10px] uppercase tracking-[0.2em] h-11 px-6 rounded-xl shadow-lg shadow-primary/20 gap-2">
                    <Plus className="h-4 w-4" /> Compose Story
                </Button>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search titles or categories..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 h-11 bg-background/50 border-muted rounded-xl focus-visible:ring-primary shadow-sm"
                />
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 bg-card rounded-[2.5rem] border border-dashed border-border/50">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Indexing Archives...</p>
                </div>
            ) : (
                <div className="bg-card rounded-[2.5rem] border border-border/50 overflow-hidden shadow-sm">
                    <DataTable columns={columns} data={filteredBlogs} />
                    {filteredBlogs.length === 0 && (
                        <div className="py-20 flex flex-col items-center justify-center">
                            <Layout className="h-12 w-12 text-muted-foreground/20 mb-4" />
                            <p className="text-sm font-bold text-muted-foreground/60">No stories found. Start by composing your first blog post!</p>
                        </div>
                    )}
                </div>
            )}

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="sm:max-w-4xl h-[90vh] p-0 rounded-[2.5rem] border-none shadow-2xl overflow-hidden flex flex-col">
                    <div className="flex flex-col h-full bg-white overflow-hidden">
                        <div className="p-8 border-b border-slate-50 bg-slate-50/30">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black text-slate-900 leading-tight">
                                    {editingBlog ? "Edit Story" : "Compose New Story"}
                                </DialogTitle>
                                <DialogDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                                    {editingBlog ? `Revising: ${editingBlog.title}` : "Drafting a new editorial piece for the platform"}
                                </DialogDescription>
                            </DialogHeader>
                        </div>

                        <ScrollArea className="flex-1">
                            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-white pb-10">
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-2">
                                            <Type className="h-3 w-3" /> Post Title *
                                        </Label>
                                        <Input
                                            placeholder="Enter a compelling title..."
                                            value={formData.title}
                                            onChange={handleTitleChange}
                                            className="h-12 rounded-xl focus-visible:ring-primary font-bold"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-2">
                                            <Layout className="h-3 w-3" /> URL Slug *
                                        </Label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-300">/</span>
                                            <Input
                                                placeholder="url-friendly-slug"
                                                value={formData.slug}
                                                onChange={e => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                                                className="h-12 rounded-xl focus-visible:ring-primary pl-6 font-medium text-slate-600"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-2">
                                                <User className="h-3 w-3" /> Author
                                            </Label>
                                            <Input
                                                value={formData.author}
                                                onChange={e => setFormData(prev => ({ ...prev, author: e.target.value }))}
                                                className="h-12 rounded-xl focus-visible:ring-primary"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-2">
                                                <Layout className="h-3 w-3" /> Category
                                            </Label>
                                            <Input
                                                placeholder="e.g. Updates"
                                                value={formData.category}
                                                onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                                className="h-12 rounded-xl focus-visible:ring-primary"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400 flex items-center gap-2">
                                            <ImageIcon className="h-3 w-3" /> Cover Image URL
                                        </Label>
                                        <Input
                                            placeholder="https://..."
                                            value={formData.image_url}
                                            onChange={e => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                                            className="h-12 rounded-xl focus-visible:ring-primary"
                                        />
                                        {formData.image_url && (
                                            <div className="mt-2 aspect-video rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                                                <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-6 flex flex-col h-full">
                                    <div className="space-y-2 flex-1 flex flex-col">
                                        <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400">Content *</Label>
                                        <Textarea
                                            placeholder="Write your story here..."
                                            value={formData.content}
                                            onChange={e => setFormData(prev => ({ ...prev, content: e.target.value }))}
                                            className="flex-1 min-h-[300px] rounded-2xl focus-visible:ring-primary leading-relaxed resize-none p-4"
                                        />
                                    </div>
                                </div>
                            </div>
                        </ScrollArea>

                        <div className="p-8 pt-6 border-t border-slate-50 bg-slate-50/30 flex justify-end gap-3">
                            <Button variant="outline" onClick={closeForm} className="h-11 rounded-xl px-6 border-slate-200 text-slate-500 hover:text-slate-900 font-bold text-[10px] uppercase tracking-widest">
                                Discard
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={createMutation.isPending || updateMutation.isPending}
                                className="h-11 rounded-xl px-10 bg-slate-900 hover:bg-slate-800 font-black text-[10px] uppercase tracking-widest text-white shadow-xl min-w-[160px]"
                            >
                                {(createMutation.isPending || updateMutation.isPending) ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    editingBlog ? "Update Story" : "Publish Story"
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default BlogPage;
