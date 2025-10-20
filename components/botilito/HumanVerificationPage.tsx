"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useMessages } from '@/components/MessageProvider';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { useVerificationData, VerificationCase } from '@/hooks/useVerificationData';
import { CLASSIFICATION_LABELS } from '@/lib/classification';
import { useVoteTracker } from '@/components/VoteTrackerProvider';
import { api } from '@/lib/apiService';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/hooks/use-toast';
import { 
    AlertTriangle, Users, ArrowLeft, Filter, Search, Layers, 
    MessageSquare, Send, Target, Microscope, FileText, Image as ImageIcon, Video, Mic, Link2, Calendar, UserCheck, Sparkles, Tag, Shield, Bot, Newspaper, Stethoscope
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from "next/image";
import BotilitoRobot from '@/components/BotilitoRobot';

// ============================================================================
// SUB-COMPONENT: CaseRowItem (Defined BEFORE it is used)
// ============================================================================
const CaseRowItem: React.FC<{ caseData: VerificationCase; onSelect: () => void; isHighlighted?: boolean; }> = ({ caseData, onSelect, isHighlighted }) => {
    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'text': case 'url': return <FileText className="h-5 w-5 text-muted-foreground" />;
            case 'image': return <ImageIcon className="h-5 w-5 text-muted-foreground" />;
            case 'video': return <Video className="h-5 w-5 text-muted-foreground" />;
            case 'audio': return <Mic className="h-5 w-5 text-muted-foreground" />;
            default: return <FileText className="h-5 w-5 text-muted-foreground" />;
        }
    };
    const getPriorityBadge = (priority: string) => {
        if (priority === 'high') return <Badge className="bg-red-500 hover:bg-red-600 text-white rounded-md px-3 py-1 text-xs">Alta Prioridad</Badge>;
        if (priority === 'medium') return <Badge className="bg-yellow-400 hover:bg-yellow-500 text-black rounded-md px-3 py-1 text-xs">Prioridad Media</Badge>;
        return <Badge variant="secondary" className="rounded-md px-3 py-1 text-xs">Baja Prioridad</Badge>;
    };
    const timeAgo = (date: string) => {
        if (!date) return '';
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        if (seconds < 60) return 'hace segundos';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `hace ${minutes}m`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `hace ${hours}h`;
        const days = Math.floor(hours / 24);
        return `hace ${days}d`;
    };

    const humanConsensusLabels = caseData.human_consensus_labels || [];
    const aiLabels = caseData.ai_labels || [];
    const commonLabels = aiLabels.filter(label => humanConsensusLabels.includes(label));
    const totalUniqueLabels = new Set([...aiLabels, ...humanConsensusLabels]).size;
    const coincidencePercentage = totalUniqueLabels > 0 ? (commonLabels.length / totalUniqueLabels) * 100 : 0;

    return (
        <div 
            className={cn("p-4 border-b last:border-b-0 cursor-pointer transition-colors duration-200 hover:bg-yellow-100 dark:hover:bg-yellow-900/20", isHighlighted && "bg-yellow-100/50 dark:bg-yellow-900/10")}
            onClick={onSelect}
        >
             <div className="flex flex-col space-y-3">
                <div className="flex justify-between items-start gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        {getTypeIcon(caseData.type)}
                        <div className="flex-1 min-w-0">
                            <h3 className="font-medium leading-tight">{caseData.title}</h3>
                            <div className="text-xs text-muted-foreground mt-1 flex items-center gap-4 flex-wrap">
                                <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {new Date(caseData.submittedAt).toLocaleString('es-CO', {dateStyle: 'short', timeStyle: 'short'})} ({timeAgo(caseData.submittedAt)})</span>
                                <span className="flex items-center gap-1.5"><UserCheck className="h-3 w-3" /> Reportado por: {caseData.submittedBy}</span>
                            </div>
                        </div>
                    </div>
                    {getPriorityBadge(caseData.priority)}
                </div>
                <div className="pl-8 space-y-2 text-sm">
                     <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold w-40 flex-shrink-0">Consenso Humano + IA:</span>
                        {caseData.votes_count > 0 ?
                            <Badge className={coincidencePercentage >= 50 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>{coincidencePercentage.toFixed(0)}% coincidencia</Badge>
                            : <Badge variant="outline">Sin datos de consenso</Badge>
                        }
                    </div>
                     <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold w-40 flex-shrink-0">Diagnóstico desinfodémico:</span>
                        <div className="flex flex-wrap gap-1">
                            {humanConsensusLabels.length > 0 
                                ? humanConsensusLabels.map(l => <Badge key={l} variant="secondary" className="text-xs">{l}</Badge>)
                                : (aiLabels.length > 0 
                                    ? aiLabels.map(l => <Badge key={l} variant="outline" className="text-xs">{l}</Badge>)
                                    : <Badge variant="outline">Pendiente</Badge>)
                            }
                        </div>
                    </div>
                </div>
                {caseData.url && !caseData.url.startsWith('text://') && (
                    <div className="pl-8 flex items-center gap-2 text-xs text-blue-600 hover:underline">
                        <Link2 className="h-3 w-3" />
                        <a href={caseData.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="truncate">{caseData.url}</a>
                    </div>
                )}
            </div>
        </div>
    );
};

// ============================================================================
// SUB-COMPONENTS for VerificationDetailView
// ============================================================================
const CaseDetailHeader: React.FC<{ caseData: VerificationCase }> = ({ caseData }) => (
    <Card className="p-4 bg-card">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg"><Shield className="h-5 w-5 text-yellow-600"/></div>
                <div>
                    <p className="text-muted-foreground text-xs">Código del Caso</p>
                    <p className="font-medium font-mono">{caseData.id}</p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg"><AlertTriangle className="h-5 w-5 text-red-600"/></div>
                <div>
                    <p className="text-muted-foreground text-xs">Prioridad</p>
                    <div>{caseData.priority === 'high' ? <Badge variant="destructive">Alta Prioridad</Badge> : <Badge>Prioridad Media</Badge>}</div>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg"><UserCheck className="h-5 w-5 text-blue-600"/></div>
                <div>
                    <p className="text-muted-foreground text-xs">Reportado por</p>
                    <p className="font-medium">{caseData.submittedBy}</p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg"><Calendar className="h-5 w-5 text-green-600"/></div>
                <div>
                    <p className="text-muted-foreground text-xs">Fecha de reporte</p>
                    <p className="font-medium">{new Date(caseData.submittedAt).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
            </div>
        </div>
    </Card>
);

const ContentSnapshot: React.FC<{ doc: any }> = ({ doc }) => (
    <div>
        <Label className="text-xs text-muted-foreground">Captura de la noticia:</Label>
        <div className="mt-1 relative rounded-lg overflow-hidden border bg-gray-200 dark:bg-gray-800 aspect-video flex items-center justify-center">
            <Image 
                src={doc.metadata?.screenshot_url || doc.url || "/assets/news-placeholder.png"} 
                alt="Captura de la noticia" 
                fill 
                style={{ objectFit: 'cover' }} 
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" 
                unoptimized={!!doc.url && !doc.url.startsWith('/')}
            />
        </div>
        <div className="flex flex-wrap gap-4 text-sm items-center pt-2">
            {doc.metadata?.source && (
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Fuente:</span>
                    <a href={doc.url} target="_blank" rel="noopener noreferrer">
                        <Badge variant="outline" className="bg-card hover:bg-accent font-medium">
                            {doc.metadata.source}
                            <Link2 className="h-3 w-3 ml-2" />
                        </Badge>
                    </a>
                </div>
            )}
            {doc.metadata?.theme && (
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Tema:</span>
                    <Badge variant="outline" className="bg-card hover:bg-accent font-medium">{doc.metadata.theme}</Badge>
                </div>
            )}
        </div>
    </div>
);

const AIAnalysisSection: React.FC<{ doc: any }> = ({ doc }) => (
     <Card className="bg-secondary/60 dark:bg-card/50">
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Bot className="h-4 w-4 text-primary"/>Análisis de Botilito (IA)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
            {doc.title && <div><Label className="text-xs">Titular de la noticia:</Label><p className="p-3 bg-card rounded-md mt-1">{doc.title}</p></div>}
            {doc.summary && <div><Label className="text-xs">Contenido analizado:</Label><p className="text-sm mt-1 text-muted-foreground">{doc.summary}</p></div>}
            <div><Label className="text-xs">Evaluación epidemiológica:</Label><p className="text-sm mt-1 text-muted-foreground italic">{doc.metadata?.epidemiological_evaluation || "Análisis epidemiológico no disponible en este caso."}</p></div>
        </CardContent>
    </Card>
);

const VerificationDetailView: React.FC<{ caseData: VerificationCase; onBack: () => void }> = ({ caseData, onBack }) => {
    const { session } = useAuth();
    const { toast } = useToast();
    const { trackNewVote } = useVoteTracker();
    const [details, setDetails] = useState<any>(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(true);
    const [detailsError, setDetailsError] = useState<string | null>(null);
    const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            if (!session || !caseData.id) { setIsLoadingDetails(false); return; }
            setIsLoadingDetails(true);
            setDetailsError(null);
            try {
                const caseDetails = await api.vector.getCaseDetails(session, caseData.id);
                setDetails(caseDetails);
                if (caseDetails.userVote?.classification) {
                    setSelectedLabels(caseDetails.userVote.classification.split(','));
                }
            } catch (error: any) {
                setDetailsError(error.message || "No se pudieron cargar los detalles del caso.");
            } finally {
                setIsLoadingDetails(false);
            }
        };
        fetchDetails();
    }, [caseData.id, session]);
    
    const toggleLabel = (labelId: string) => setSelectedLabels(prev => prev.includes(labelId) ? prev.filter(id => id !== labelId) : [...prev, labelId]);
    const handleSubmit = async () => {
        if (!session || selectedLabels.length === 0) {
            toast({ variant: 'destructive', title: 'Error', description: 'Debes seleccionar al menos una clasificación.' });
            return;
        }
        setIsSubmitting(true);
        try {
            for (const label of selectedLabels) {
                const payload = { case_id: caseData.id, classification: label, reason: notes };
                const { job_id } = await api.voting.submit(session, payload);
                if (job_id) trackNewVote(caseData.id, job_id);
            }
            toast({ title: 'Diagnóstico enviado', description: 'Tu verificación ha sido registrada.' });
            onBack();
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error al enviar', description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    const mainDoc = details?.documents?.[0] || caseData;

    return (
        <div className="animate-in fade-in space-y-6">
            <Button variant="outline" size="sm" onClick={onBack} className="w-fit"><ArrowLeft className="h-4 w-4 mr-2" />Volver al listado</Button>
            
            <CaseDetailHeader caseData={caseData} />
            
            {isLoadingDetails ? (
                <Skeleton className="h-96 w-full" />
            ) : detailsError ? (
                <Alert variant="destructive"><AlertTriangle className="h-4 w-4"/><AlertTitle>Error</AlertTitle><AlertDescription>{detailsError}</AlertDescription></Alert>
            ) : (
                <>
                    <ContentSnapshot doc={mainDoc} />
                    <AIAnalysisSection doc={mainDoc} />
                </>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4 text-primary"/>Tu Diagnóstico</CardTitle>
                    <CardDescription>Selecciona los marcadores que apliquen, justifica tu diagnóstico y envía tu verificación.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {CLASSIFICATION_LABELS.map((labelInfo) => (
                        <div key={labelInfo.id} onClick={() => toggleLabel(labelInfo.label)} className={cn("p-4 border rounded-lg cursor-pointer transition-all flex items-start gap-4", selectedLabels.includes(labelInfo.label) ? "bg-primary/30 border-primary" : "hover:bg-muted")}>
                            <Checkbox checked={selectedLabels.includes(labelInfo.label)} className="mt-1 flex-shrink-0" />
                            <div className="flex-1">
                                <h5 className="font-medium flex items-center gap-2"><labelInfo.icon className="h-4 w-4"/>{labelInfo.label}</h5>
                                {labelInfo.description && <p className="text-xs text-muted-foreground">{labelInfo.description}</p>}
                            </div>
                        </div>
                    ))}
                </CardContent>
                 <CardFooter className="flex-col items-start gap-4 p-6 border-t">
                     <Label htmlFor="notes" className="font-medium">Notas y Fuentes (Opcional)</Label>
                     <Textarea id="notes" placeholder="Agrega observaciones, enlaces a fuentes de verificación..." value={notes} onChange={e=>setNotes(e.target.value)} rows={3} />
                     <Button onClick={handleSubmit} disabled={isSubmitting||selectedLabels.length===0} className="ml-auto"><Send className="mr-2 h-4 w-4" />Enviar Diagnóstico</Button>
                </CardFooter>
            </Card>
        </div>
    );
};

// ============================================================================
// Main Page Component
// ============================================================================
export function HumanVerificationPage() {
    const { messages } = useMessages();
    const { cases, isLoading, error } = useVerificationData();
    const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const casesPerPage = 10;
    const totalPages = Math.ceil(cases.length / casesPerPage);
    const paginatedCases = cases.slice((currentPage - 1) * casesPerPage, currentPage * casesPerPage);
    const selectedCaseData = cases.find(c => c.id === selectedCaseId);
    
    const bannerMessages = messages.humanVerification || {};

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <Card className="bg-primary/20 border-primary/30 p-4 flex items-center gap-4 rounded-xl">
                <div className="relative w-20 h-20 flex-shrink-0">
                  <Image src="/assets/botilito_analisis.png" alt="Botilito" fill className="object-contain" sizes="80px" />
                </div>
                <div>
                    <h2 className="font-semibold text-lg">{bannerMessages.bannerTitle || '¡Ey parcero! Acá están los casos que necesitan ojo humano 👀'}</h2>
                    <p className="text-sm text-muted-foreground">{bannerMessages.bannerSubtitle || 'Ya hice mi tarea con la IA, pero ahora necesito que vos y tus colegas hagan el diagnóstico fino.'}</p>
                </div>
            </Card>
            {isLoading ? (
                 <Card><CardContent className="p-6 space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-[180px] w-full" />)}</CardContent></Card>
            ) : error ? (
                <Alert variant="destructive"><AlertTriangle className="h-4 w-4"/><AlertTitle>Error al cargar casos</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>
            ) : selectedCaseData ? (
                <VerificationDetailView caseData={selectedCaseData} onBack={() => setSelectedCaseId(null)} />
            ) : (
                <Card className="overflow-hidden">
                    <CardHeader className="bg-card">
                        <CardTitle className="flex items-center justify-between">
                            <div className='flex items-center gap-3'><Layers className="h-5 w-5 text-muted-foreground"/>Listado de Casos</div>
                            <Badge variant="secondary">{cases.length} casos activos</Badge>
                        </CardTitle>
                        <CardDescription>Casos bajo análisis epidemiológico que requieren diagnóstico especializado.</CardDescription>
                        <div className="flex space-x-2 pt-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Buscar por título o contenido..." className="pl-10 bg-muted" />
                            </div>
                            <Button variant="outline"><Filter className="h-4 w-4 mr-2" />Todos los casos</Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-border">
                        {paginatedCases.length > 0 ? (
                            paginatedCases.map((caseData) => (
                                <CaseRowItem 
                                    key={caseData.id} 
                                    caseData={caseData} 
                                    onSelect={() => setSelectedCaseId(caseData.id)}
                                />
                            ))
                        ) : (
                            <div className="text-center p-8 text-muted-foreground border-t">No hay casos pendientes de verificación.</div>
                        )}
                        </div>
                    </CardContent>
                    {totalPages > 1 && (
                        <CardFooter className="justify-between bg-muted/50 py-4">
                            <p className="text-sm text-muted-foreground">Mostrando {paginatedCases.length} de {cases.length} casos</p>
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem><PaginationPrevious href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.max(1, p-1)); }} /></PaginationItem>
                                    {[...Array(totalPages)].map((_, i) => (
                                        <PaginationItem key={i}>
                                            <PaginationLink href="#" isActive={currentPage === i+1} onClick={(e) => { e.preventDefault(); setCurrentPage(i+1); }}>{i+1}</PaginationLink>
                                        </PaginationItem>
                                    ))}
                                    <PaginationItem><PaginationNext href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.min(totalPages, p+1)); }} /></PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </CardFooter>
                    )}
                </Card>
            )}
        </div>
    );
}
