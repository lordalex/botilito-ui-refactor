import type { Session } from '@supabase/auth-helpers-nextjs';
import type { JobAcceptedResponse, JobStatusResponse, FullAnalysisResponse } from '@/types/botilito';

type CrudSearchPayload = { nombreTabla: string; criteriosBusqueda: Record<string, any>; limit?: number; };
type VotePayload = { case_id: string; classification: string; reason?: string; evidence_url?: string; };
type IngestPayload = { url: string; content_hash?: string; perform_case_inference?: boolean; } | { text: string; content_hash?: string; vector_de_transmision?: string; perform_case_inference?: boolean; };

async function makeApiCall(session: Session | null, functionPath: string, options: RequestInit = {}): Promise<any> {
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const endpoint = `${SUPABASE_URL}/functions/v1/${functionPath}`;
    const headers: Record<string, string> = { 'Content-Type': 'application/json', 'apikey': API_KEY, ...(options.headers as Record<string, string>) };
    if (session?.access_token) { headers['Authorization'] = `Bearer ${session.access_token}`; }
    try {
        const response = await fetch(endpoint, { ...options, headers });
        if (response.status === 204 || response.headers.get('content-length') === '0') { return null; }
        const data = await response.json();
        if (!response.ok) { throw new Error(data.error?.message || data.error || `Request failed with status ${response.status}`); }
        return data;
    } catch (error) { throw error; }
}
export const api = {
  crud: { search: (session: Session | null, payload: CrudSearchPayload): Promise<{ resultados: any[] }> => makeApiCall(session, 'CRUD/buscar', { method: 'POST', body: JSON.stringify({ documento: payload }) }), },
  ingestion: { submit: (session: Session | null, payload: IngestPayload): Promise<JobAcceptedResponse | FullAnalysisResponse> => makeApiCall(session, 'ingest-async-auth/submit', { method: 'POST', body: JSON.stringify(payload) }), getStatus: (session: Session | null, jobId: string): Promise<JobStatusResponse> => makeApiCall(session, `ingest-async-auth/status/${jobId}`), },
  vector: { getSummaryJob: (session: Session | null): Promise<JobAcceptedResponse> => makeApiCall(session, 'vector-async/summary', { method: 'POST', body: JSON.stringify({}) }), getStatus: (session: Session | null, jobId: string): Promise<JobStatusResponse> => makeApiCall(session, `vector-async/status/${jobId}`), getCaseDetails: (session: Session | null, caseId: string): Promise<{ documents: any[], userVote: any | null }> => makeApiCall(session, `vector-async/case/${caseId}`), },
  voting: { submit: (session: Session | null, payload: VotePayload): Promise<JobAcceptedResponse> => makeApiCall(session, 'vote-auth-async/submit', { method: 'POST', body: JSON.stringify(payload) }), getStatus: (session: Session | null, jobId: string): Promise<JobStatusResponse> => makeApiCall(session, `vote-auth-async/status/${jobId}`), },
};
