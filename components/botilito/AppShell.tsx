"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useTheme } from "next-themes";
import { useAuth } from '@/components/AuthProvider';
import { useNotifications } from "@/components/NotificationProvider";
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
const POLLING_INTERVAL = 5000; // 5 seconds

export default function AppShell() {
    const { theme, setTheme } = useTheme();
    const { signOut, isAuthenticated, session } = useAuth();
    const { toast } = useToast();
    const { addNotification } = useNotifications();
    const [jobs, setJobs] = useState<Record<string, AnalysisJob>>({});
    const [activeTab, setActiveTab] = useState('analizar');
    const [activeJobId, setActiveJobId] = useState<string | null>(null);
    
    // Use a ref to track which jobs are currently being polled
    const currentlyPolling = useRef(new Set<string>());

    useEffect(() => {
        try { const saved = localStorage.getItem(JOBS_STORAGE_KEY); if (saved) setJobs(JSON.parse(saved)); } catch (e) { console.warn("Failed to load jobs", e); }
    }, []);

    useEffect(() => { if (Object.keys(jobs).length > 0) localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(jobs)); }, [jobs]);

    const handleJobUpdate = useCallback((updatedJob: AnalysisJob) => {
        setJobs(prev => ({...prev, [updatedJob.id]: updatedJob }));
    }, []);

    // ROBUST POLLING LOGIC
    useEffect(() => {
        if (!session) return;

        const jobsToPoll = Object.values(jobs).filter(
            job => (job.status === 'pending' || job.status === 'processing') && job.jobId
        );

        // A recursive function for non-overlapping polling
        const pollJob = async (job: AnalysisJob) => {
            if (!job.jobId || !currentlyPolling.current.has(job.id)) {
                // Stop polling if the job ID is gone or if we've been told to stop
                return;
            }

            try {
                const statusResponse: JobStatusResponse = await api.ingestion.getStatus(session, job.jobId);
                
                // Double-check if the job is still active before updating
                if (jobs[job.id] && (jobs[job.id].status === 'pending' || jobs[job.id].status === 'processing')) {
                    if (statusResponse.status === 'completed' || statusResponse.status === 'failed') {
                        const updatedJob = { ...jobs[job.id], status: statusResponse.status, result: statusResponse.result as FullAnalysisResponse || null, error: statusResponse.error || null, endTime: new Date().toISOString() };
                        handleJobUpdate(updatedJob);
                        currentlyPolling.current.delete(job.id); // Stop polling for this job
                        
                        const description = `"${updatedJob.payload.content.substring(0, 30)}..."`;
                        if (statusResponse.status === 'completed') {
                            toast({ title: "Análisis completado", description });
                            addNotification(`Análisis completado: ${description}`);
                        } else {
                            toast({ variant: "destructive", title: "Análisis fallido", description: statusResponse.error || "Error" });
                            addNotification(`Error en análisis: ${description}`);
                        }
                    } else {
                        // If still processing, schedule the next poll
                        setTimeout(() => pollJob(job), POLLING_INTERVAL);
                    }
                } else {
                    // The job state changed from another source, stop polling
                    currentlyPolling.current.delete(job.id);
                }
            } catch (error) {
                console.error(`[Poller] Error polling job ${job.id}:`, error);
                currentlyPolling.current.delete(job.id); // Stop polling on network error
            }
        };

        jobsToPoll.forEach(job => {
            if (!currentlyPolling.current.has(job.id)) {
                currentlyPolling.current.add(job.id);
                // Start the polling loop for this new job
                pollJob(job);
            }
        });

    }, [jobs, session, toast, addNotification, handleJobUpdate]);


    const handleStartAnalysis = async (data: { type: 'Enlaces' | 'Texto', content: string, transmissionVector?: string, perform_case_inference?: boolean }) => {
        // ... (This function remains the same) ...
        if (!session) { toast({ variant: "destructive", title: "Error de autenticación" }); return; }
        const contentIdentifier = data.content;
        const contentHash = await generateContentHash(contentIdentifier);
        const existingJob = Object.values(jobs).find(job => job.payload.content_hash === contentHash);
        if (existingJob && existingJob.status === 'completed') {
            toast({ title: "Análisis existente recuperado" });
            setActiveJobId(existingJob.id);
            setActiveTab('analisis_detallado');
            return;
        }
        const clientJobId = existingJob?.id || crypto.randomUUID();
        let payload: IngestPayload;
        if (data.type === 'Enlaces') { payload = { url: data.content, perform_case_inference: data.perform_case_inference, content_hash: contentHash }; } 
        else { payload = { text: data.content, vector_de_transmision: data.transmissionVector, perform_case_inference: data.perform_case_inference, content_hash: contentHash }; }
        const clientJobPayload = { ...payload, content: contentIdentifier };
        const newJobObject: AnalysisJob = { id: clientJobId, payload: clientJobPayload, status: 'pending', result: null, error: null, startTime: new Date().toISOString() };
        handleJobUpdate(newJobObject);
        setActiveJobId(clientJobId);
        setActiveTab('analisis_detallado');
        try {
            const responseData = await api.ingestion.submit(session, payload);
            if ('job_id' in responseData && responseData.job_id) {
                handleJobUpdate({ ...newJobObject, status: 'processing', jobId: responseData.job_id });
                toast({ title: "Análisis iniciado" });
            } else if ('id' in responseData) {
                handleJobUpdate({ ...newJobObject, status: 'completed', result: responseData as FullAnalysisResponse, endTime: new Date().toISOString() });
                toast({ title: "Análisis recuperado de la caché" });
            } else { throw new Error("Respuesta inesperada de la API."); }
        } catch (e: any) {
            handleJobUpdate({ ...newJobObject, status: 'failed', error: e.message });
            toast({ variant: "destructive", title: "Error al iniciar análisis", description: e.message });
        }
    };
    
    const handleTabChange = (tab: string) => { if (!isAuthenticated) return; setActiveTab(tab); if (tab === 'analizar') setActiveJobId(null); };
    const activeJob = activeJobId ? jobs[activeJobId] : null;

    const renderCurrentView = () => {
        switch (activeTab) {
            case 'analizar': return <AnalysisView onStartAnalysis={handleStartAnalysis} />;
            // Pass the handleJobUpdate function down so the detail view can notify the parent if it stops polling
            case 'analisis_detallado': return <AnalysisDetailView job={activeJob} onNewAnalysis={() => handleTabChange('analizar')} />;
            case 'dashboard': return <DashboardView />;
            case 'humanVerification': return <HumanVerificationPage />;
            case 'mapa_infodemico': return <MapaInfodemicoPage />;
            case 'myProfile': return <ProfilePage />;
            default: return <AnalysisView onStartAnalysis={handleStartAnalysis} />;
        }
    };
    
    return (
      <div className="flex flex-col min-h-screen bg-background">
          <Header activeTab={activeTab} onTabChange={handleTabChange} onLogout={signOut} theme={theme} onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}/>
          <main className="flex-1 bg-muted">{renderCurrentView()}</main>
      </div>
    );
}
