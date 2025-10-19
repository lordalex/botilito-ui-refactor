"use client";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useMessages } from '@/components/MessageProvider';
import { useAuth } from '@/components/AuthProvider';
import { Loader2 } from "lucide-react";
import Header from "./Header";
import AnalysisView from "./views/AnalysisView";
import AnalysisDetailView from "./views/AnalysisDetailView";
import DashboardView from "./views/DashboardView";
import { HumanVerificationPage } from "./HumanVerificationPage";
import { MapaInfodemicoPage } from "./MapaInfodemicoPage";
import ProfilePage from "./views/ProfilePage";
import type { AnalysisJob, FullAnalysisResponse, JobStatusResponse } from "@/types/botilito";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/apiService";
import { generateContentHash } from "@/lib/utils";

type IngestPayload = { url: string; content_hash?: string; perform_case_inference?: boolean; } | { text: string; content_hash?: string; vector_de_transmision?: string; perform_case_inference?: boolean; };
const JOBS_STORAGE_KEY = 'botilito-analysis-jobs';
const POLLING_INTERVAL = 5000;

export default function AppShell() {
    const { messages, isLoading: isLoadingMessages } = useMessages();
    const { theme, setTheme } = useTheme();
    const { signOut, isAuthenticated, session } = useAuth();
    const { toast } = useToast();
    const [jobs, setJobs] = useState<Record<string, AnalysisJob>>({});
    const [activeTab, setActiveTab] = useState('analizar');
    const [activeJobId, setActiveJobId] = useState<string | null>(null);
    const pollingIntervals = useRef<Record<string, NodeJS.Timeout>>({});

    useEffect(() => {
        try { const saved = localStorage.getItem(JOBS_STORAGE_KEY); if (saved) setJobs(JSON.parse(saved)); } catch (e) { console.warn("Failed to load jobs", e); }
    }, []);

    useEffect(() => { if (Object.keys(jobs).length > 0) localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(jobs)); }, [jobs]);
    
    useEffect(() => {
        if (!session) return;
        const jobsToPoll = Object.values(jobs).filter(job => (job.status === 'pending' || job.status === 'processing') && job.jobId);
        jobsToPoll.forEach(job => {
            if (pollingIntervals.current[job.id]) return;
            const poll = async () => {
                if (!job.jobId) return;
                try {
                    const statusResponse: JobStatusResponse = await api.ingestion.getStatus(session, job.jobId);
                    if (statusResponse.status === 'completed' || statusResponse.status === 'failed') {
                        if (pollingIntervals.current[job.id]) { clearInterval(pollingIntervals.current[job.id]); delete pollingIntervals.current[job.id]; }
                        setJobs(prev => ({ ...prev, [job.id]: { ...prev[job.id], status: statusResponse.status, result: statusResponse.result as FullAnalysisResponse || null, error: statusResponse.error || null, endTime: new Date().toISOString() } }));
                        if (statusResponse.status === 'completed') { toast({ title: "Análisis completado" }); } 
                        else { toast({ variant: "destructive", title: "Análisis fallido", description: statusResponse.error || "Error desconocido" }); }
                    }
                } catch (error) { console.error(`[Poller] Error polling job ${job.id}:`, error); }
            };
            poll();
            pollingIntervals.current[job.id] = setInterval(poll, POLLING_INTERVAL);
        });
        return () => { if (!session) { Object.values(pollingIntervals.current).forEach(clearInterval); pollingIntervals.current = {}; } };
    }, [jobs, session, toast]);

    const handleStartAnalysis = async (data: { type: 'Enlaces' | 'Texto', content: string, transmissionVector?: string, perform_case_inference?: boolean }) => {
        if (!session) { toast({ variant: "destructive", title: "Error de autenticación" }); return; }
        const contentIdentifier = data.content;
        const contentHash = await generateContentHash(contentIdentifier);
        const existingJob = Object.values(jobs).find(job => job.payload.content_hash === contentHash);
        if (existingJob && existingJob.status === 'completed') {
            toast({ title: "Análisis existente" });
            setActiveJobId(existingJob.id);
            setActiveTab('analisis_detallado');
            return;
        }
        const clientJobId = existingJob ? existingJob.id : crypto.randomUUID();
        if (existingJob && existingJob.status === 'failed') { toast({ title: "Reintentando análisis" }); }
        let payload: IngestPayload;
        if (data.type === 'Enlaces') { payload = { url: data.content, perform_case_inference: data.perform_case_inference, content_hash: contentHash }; } 
        else { payload = { text: data.content, vector_de_transmision: data.transmissionVector, perform_case_inference: data.perform_case_inference, content_hash: contentHash }; }
        const clientJobPayload = { ...payload, content: contentIdentifier };
        setJobs(prev => ({ ...prev, [clientJobId]: { id: clientJobId, payload: clientJobPayload, status: 'pending', result: null, error: null, startTime: new Date().toISOString() } }));
        setActiveJobId(clientJobId);
        setActiveTab('analisis_detallado');
        try {
            const responseData = await api.ingestion.submit(session, payload);
            if ('job_id' in responseData && responseData.job_id) {
                setJobs(prev => ({ ...prev, [clientJobId]: { ...prev[clientJobId], status: 'processing', jobId: responseData.job_id } }));
                toast({ title: "Análisis iniciado" });
            } else if ('id' in responseData) {
                setJobs(prev => ({ ...prev, [clientJobId]: { ...prev[clientJobId], status: 'completed', result: responseData as FullAnalysisResponse, endTime: new Date().toISOString() } }));
                toast({ title: "Análisis recuperado de la caché" });
            } else { throw new Error("Respuesta inesperada de la API."); }
        } catch (e: any) {
            setJobs(prev => ({ ...prev, [clientJobId]: { ...prev[clientJobId], status: 'failed', error: e.message } }));
            toast({ variant: "destructive", title: "Error al iniciar análisis", description: e.message });
        }
    };
    
    const handleTabChange = (tab: string) => { if (!isAuthenticated) return; setActiveTab(tab); if (tab === 'analizar') setActiveJobId(null); };
    const activeJob = activeJobId ? jobs[activeJobId] : null;

    const renderCurrentView = () => {
        switch (activeTab) {
            case 'analizar': return <AnalysisView onStartAnalysis={handleStartAnalysis} />;
            case 'analisis_detallado': return <AnalysisDetailView job={activeJob} onNewAnalysis={() => handleTabChange('analizar')} />;
            case 'dashboard': return <DashboardView />;
            case 'humanVerification': return <HumanVerificationPage />;
            case 'mapa_infodemico': return <MapaInfodemicoPage />;
            case 'myProfile': return <ProfilePage />;
            default: return <AnalysisView onStartAnalysis={handleStartAnalysis} />;
        }
    };
    
    if (isLoadingMessages) {
        return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
      <div className="flex flex-col min-h-screen bg-background">
          <Header 
              activeTab={activeTab} 
              onTabChange={handleTabChange} 
              onLogout={signOut} 
              theme={theme}
              onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          />
          <main className="flex-1 bg-muted">
              {renderCurrentView()}
          </main>
      </div>
  );
}
