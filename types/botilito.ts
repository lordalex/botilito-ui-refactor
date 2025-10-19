export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';
export interface AnalysisJob { id: string; jobId?: string; status: JobStatus; payload: any; result: FullAnalysisResponse | null; error: string | null; startTime: string; endTime?: string; }
export interface JobHistoryItem { id: string; url: string; timestamp: string; status: JobStatus; }
export interface JobAcceptedResponse { job_id: string; status?: string; message?: string; }
export interface JobStatusResponse { id: string; status: 'pending' | 'processing' | 'completed' | 'failed'; result: any; error: string | null; created_at?: string; completed_at?: string; }
export interface RecentDocument { id: string; title: string; theme: string | null; created_at: string; url: string; }
export interface AnalysisStep { name: string; status: 'pending' | 'processing' | 'completed' | 'error'; details?: string; }
export interface FullAnalysisResponse { id: string; created_at: string; url: string; title: string; summary: string | null; metadata: any; case_study?: { case_id: string; }; }
export interface VoteFormData { classification: string; reason: string; evidence_url?: string; }
export interface DashboardSummary { kpis: any; recent_documents: RecentDocument[]; recent_cases: any[]; themes_distribution: { name: string; value: number }[]; regions_distribution: { name: string; value: number }[]; }
