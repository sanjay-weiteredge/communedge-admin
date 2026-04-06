import { useState } from "react";
import { Search, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { mockUsers, UserInfo } from "@/lib/mock-data";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

const UsersPage = () => {
  const [users, setUsers] = useState<UserInfo[]>(mockUsers);
  const [search, setSearch] = useState("");

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const toggleStatus = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === "active" ? "suspended" as const : "active" as const } : u));
    toast.success("User status updated");
  };

  const columns = [
    { header: "User", accessor: (row: UserInfo) => (
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">{row.name.charAt(0)}</div>
        <div>
          <p className="font-medium text-foreground text-sm">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.email}</p>
        </div>
      </div>
    ) },
    { header: "Role", accessor: (row: UserInfo) => <StatusBadge status={row.role} /> },
    { header: "Status", accessor: (row: UserInfo) => <StatusBadge status={row.status} /> },
    { header: "Joined", accessor: "joinedAt" as keyof UserInfo, className: "hidden md:table-cell" },
    { header: "Last Login", accessor: "lastLogin" as keyof UserInfo, className: "hidden lg:table-cell" },
    { header: "", accessor: (row: UserInfo) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => toast.info(`Viewing ${row.name}'s profile`)}>View Profile</DropdownMenuItem>
          <DropdownMenuItem onClick={() => toggleStatus(row.id)}>
            {row.status === "active" ? "Suspend User" : "Activate User"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ), className: "w-12" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="Manage platform users and access" />
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <DataTable columns={columns} data={filteredUsers} />
    </div>
  );
};

export default UsersPage;
