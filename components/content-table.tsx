"use client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink } from 'lucide-react';
import type { RecentDocument } from "@/types/botilito";

interface ContentTableProps { documents: RecentDocument[]; isLoading: boolean; error: string | null; }
export default function ContentTable({ documents, isLoading, error }: ContentTableProps) {
  const safeDocuments = Array.isArray(documents) ? documents : [];
  if (isLoading) { return (<Card><CardHeader><CardTitle>Contenido Reciente</CardTitle></CardHeader><CardContent className="space-y-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></CardContent></Card>); }
  if (error || safeDocuments.length === 0) { return (<Card><CardHeader><CardTitle>Contenido Reciente</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">{error ? "No se pudo cargar el contenido reciente." : "No hay documentos recientes para mostrar."}</p></CardContent></Card>); }
  return (
    <Card>
      <CardHeader><CardTitle>Contenido Reciente</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Título</TableHead><TableHead>Tema</TableHead><TableHead>Fecha de Ingesta</TableHead><TableHead className="text-right">Enlace</TableHead></TableRow></TableHeader>
          <TableBody>{safeDocuments.map(doc => (<TableRow key={doc.id}><TableCell className="font-medium max-w-sm truncate" title={doc.title}>{doc.title}</TableCell><TableCell>{doc.theme ? <Badge variant="secondary">{doc.theme}</Badge> : 'N/A'}</TableCell><TableCell>{new Date(doc.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })}</TableCell><TableCell className="text-right"><a href={doc.url} target="_blank" rel="noopener noreferrer"><Button variant="ghost" size="icon" aria-label="Open original article"><ExternalLink className="h-4 w-4" /></Button></a></TableCell></TableRow>))}</TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
