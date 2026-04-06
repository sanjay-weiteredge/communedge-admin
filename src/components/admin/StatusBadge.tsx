import { Badge } from "@/components/ui/badge";

type StatusType = "active" | "inactive" | "pending" | "approved" | "rejected" | "suspended" | "founder" | "mentor" | "investor" | "admin";

const statusStyles: Record<StatusType, string> = {
  active: "bg-success/10 text-success border-success/20",
  inactive: "bg-muted text-muted-foreground border-border",
  pending: "bg-warning/10 text-warning border-warning/20",
  approved: "bg-success/10 text-success border-success/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  suspended: "bg-destructive/10 text-destructive border-destructive/20",
  founder: "bg-primary/10 text-primary border-primary/20",
  mentor: "bg-accent/10 text-accent border-accent/20",
  investor: "bg-info/10 text-info border-info/20",
  admin: "bg-warning/10 text-warning border-warning/20",
};

export function StatusBadge({ status }: { status: StatusType }) {
  return (
    <Badge variant="outline" className={`text-[10px] font-semibold uppercase tracking-wider ${statusStyles[status]}`}>
      {status}
    </Badge>
  );
}
