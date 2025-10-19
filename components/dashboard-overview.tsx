"use client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, ShieldCheck, CaseSensitive, AlertCircle, TrendingUp } from "lucide-react";
import type { DashboardSummary } from "@/types/botilito";

interface DashboardOverviewProps { data: DashboardSummary | null; isLoading: boolean; error: string | null; }
const KpiCard = ({ title, value, icon: Icon, subtext }: { title: string, value: string | number, icon: React.ElementType, subtext: string }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">{title}</CardTitle><Icon className="h-4 w-4 text-muted-foreground" /></CardHeader>
    <CardContent><div className="text-2xl font-bold">{value}</div><p className="text-xs text-muted-foreground">{subtext}</p></CardContent>
  </Card>
);
export default function DashboardOverview({ data, isLoading, error }: DashboardOverviewProps) {
  const formatNumber = (num: number | null | undefined, precision = 2) => {
    if (num === null || num === undefined) return 'N/A';
    return Number.isInteger(num) ? num.toLocaleString('es-ES') : num.toFixed(precision);
  };
  if (isLoading) { return (<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>); }
  if (error) { return (<div className="flex items-center justify-center bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 p-4 rounded-lg"><AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" /><div><p className="font-bold">Error al Cargar el Dashboard</p><p className="text-sm">{error}</p></div></div>); }
  if (!data) return null;
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      <KpiCard title="Total de Documentos" value={formatNumber(data.kpis.total_documents)} icon={BarChart3} subtext="Documentos analizados en total" />
      <KpiCard title="Total de Casos" value={formatNumber(data.kpis.total_cases)} icon={CaseSensitive} subtext="Agrupaciones temáticas creadas" />
      <KpiCard title="Confianza Promedio" value={formatNumber(data.kpis.avg_trust_score)} icon={ShieldCheck} subtext="Puntuación de 0 a 1" />
      {data.themes_distribution && data.themes_distribution.length > 0 && (<KpiCard title="Tema Principal" value={data.themes_distribution[0].name} icon={TrendingUp} subtext={`${data.themes_distribution[0].value} menciones`} />)}
    </div>
  );
}
