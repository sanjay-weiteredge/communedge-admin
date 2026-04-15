import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export type StatCardVariant = "emerald" | "blue" | "indigo" | "rose" | "amber" | "purple" | "cyan" | "orange";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  variant?: StatCardVariant;
}

export function StatCard({ title, value, icon: Icon, trend, variant = "blue" }: StatCardProps) {
  const colorMap: Record<StatCardVariant, string> = {
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    cyan: "bg-cyan-50 text-cyan-600 border-cyan-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
  };

  return (
    <Card className="border border-border/50 shadow-sm hover:shadow-md transition-shadow bg-white rounded-2xl overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{title}</p>
            <p className="text-3xl font-display font-black text-slate-800 mt-2 tracking-tighter">{value}</p>
            {trend && <p className="text-[10px] uppercase font-bold mt-2 tracking-widest text-slate-400"><span className="text-emerald-500 mr-1">↑</span>{trend}</p>}
          </div>
          <div className={`p-3.5 rounded-[1.25rem] ${colorMap[variant]} border shadow-inner flex items-center justify-center shrink-0`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
