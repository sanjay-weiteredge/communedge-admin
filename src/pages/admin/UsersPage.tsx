import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, MoreHorizontal, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { UserInfo } from "@/lib/mock-data";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { adminService } from "@/services/adminService";
import { PageMeta } from "@/components/admin/PageMeta";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, Calendar, Shield, MapPin, Globe } from "lucide-react";


const UsersPage = () => {

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);


  const { data: usersData, isLoading } = useQuery({
    queryKey: ["admin-users", page, pageSize, search],
    queryFn: () => adminService.getUsers(page, pageSize, search),
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });



  const users = (usersData?.users || []).map((u: any) => ({
    ...u,
    name: u.name || "User",
    role: u.role?.toLowerCase() as any,
    status: u.is_active ? "active" : "suspended",
    joinedDate: (u.createdAt || u.created_at) ? new Date(u.createdAt || u.created_at).toLocaleDateString() : 'N/A',
  }));



  const totalPages = usersData?.totalPages || 1;
  const totalItems = usersData?.totalItems || 0;

  const toggleStatus = (id: string) => {
    toast.success("User status updated (UI sync)");
  };

  const columns = [
    {
      header: "User", accessor: (row: any) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.photo_url} alt={row.name} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-[10px]">{row.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-foreground text-sm leading-none mb-1">{row.name}</p>
            <p className="text-[10px] text-muted-foreground">{row.email}</p>
          </div>
        </div>
      )
    },
    { header: "Role", accessor: (row: any) => <StatusBadge status={row.role} /> },
    { header: "Status", accessor: (row: any) => <StatusBadge status={row.status} /> },
    { header: "Joined", accessor: "joinedDate" as any, className: "hidden md:table-cell" },


    {
      header: "", accessor: (row: UserInfo) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => {
              setSelectedUser(row);
              setIsDetailsOpen(true);
            }}>
              View Profile
            </DropdownMenuItem>
          </DropdownMenuContent>


        </DropdownMenu>
      ), className: "w-12"
    },
  ];

  return (
    <div className="space-y-6">
      <PageMeta
        title="User Management"
        description="Monitor and manage all registered users on the platform."
      />
      <PageHeader title="User Management" description="Manage platform users and access" />
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <DataTable columns={columns} data={users} />
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {users.length} of {totalItems} users
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || isLoading}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || isLoading}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </>
      )}

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-[2rem] overflow-hidden p-0 border-none shadow-2xl">
          {selectedUser && (
            <div className="bg-white">
              <div className="h-24 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent relative" />
              <div className="px-8 pb-8 -mt-12 relative">
                <div className="flex justify-between items-end mb-6">
                  <Avatar className="h-24 w-24 border-4 border-white shadow-xl">
                    <AvatarImage src={selectedUser.photo_url} />
                    <AvatarFallback className="text-2xl font-black bg-primary/5 text-primary">{selectedUser.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex gap-2 pb-2">
                    <Badge className="bg-primary/10 text-primary border-none text-[10px] font-black uppercase tracking-widest px-3 h-6">{selectedUser.role}</Badge>
                    <Badge variant="outline" className={`${selectedUser.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'} text-[10px] font-black uppercase tracking-widest border-none px-3 h-6`}>
                      {selectedUser.status}
                    </Badge>

                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">{selectedUser.name}</h3>
                    <p className="text-slate-400 font-medium text-sm">{selectedUser.email}</p>
                  </div>

                  {selectedUser.bio && (
                    <p className="text-slate-600 text-sm leading-relaxed italic border-l-2 border-primary/20 pl-4">
                      "{selectedUser.bio}"
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mobile</p>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Phone className="h-3.5 w-3.5 text-primary" />
                        {selectedUser.phone || 'Not provided'}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Location</p>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        {selectedUser.location || 'Remote'}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Joined Platform</p>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        {selectedUser.joinedDate}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Auth Method</p>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Shield className="h-3.5 w-3.5 text-primary" />
                        {selectedUser.auth_provider === 'google.com' ? 'Google Auth' : 'Password'}
                      </div>
                    </div>
                  </div>

                  {selectedUser.linkedin_url && (
                    <div className="pt-4 border-t border-slate-50">
                      <a href={selectedUser.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-slate-900 text-white font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-colors">
                        <Globe className="h-4 w-4" />
                        View LinkedIn Profile
                      </a>
                    </div>
                  )}

                  <div className="flex justify-center pt-2">
                    <Button variant="ghost" className="text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-primary" onClick={() => setIsDetailsOpen(false)}>
                      Close Inspection
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>

  );
};

export default UsersPage;
