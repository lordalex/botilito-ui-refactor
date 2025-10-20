"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/lib/apiService';
import { useAuth } from '@/components/AuthProvider';
import { useClassification } from '@/components/ClassificationProvider'; 

export type VerificationCase = {
    id: string;
    title: string;
    priority: 'high' | 'medium' | 'low';
    ai_labels: string[]; // This should be an array of strings
    human_consensus_labels: string[];
    votes_count: number;
    summary?: string;
    submittedAt: string;
    submittedBy: string;
    url?: string;
    type: 'text' | 'image' | 'video' | 'audio' | 'url';
};

const POLLING_INTERVAL_MS = 3000;
const MAX_POLLS = 10;

export function useVerificationData() {
    const { session } = useAuth();
    const { resolveLabels } = useClassification(); 
    const [cases, setCases] = useState<VerificationCase[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const isFetching = useRef(false);

    const fetchData = useCallback(async () => {
        if (isFetching.current || !session) {
            return;
        }

        isFetching.current = true;
        setIsLoading(true);
        setError(null);

        try {
            const { job_id: jobId } = await api.vector.getSummaryJob(session);
            if (!jobId) throw new Error("Failed to initiate summary job.");
            
            let pollCount = 0;
            const poll = async (): Promise<any> => {
                if (pollCount >= MAX_POLLS) throw new Error("Data retrieval timed out.");
                pollCount++;
                const status = await api.vector.getStatus(session, jobId);
                if (status.status === 'completed') return status.result;
                if (status.status === 'failed') throw new Error(status.error || "Summary job failed.");
                await new Promise(resolve => setTimeout(resolve, POLLING_INTERVAL_MS));
                return poll();
            };

            const jobResult = await poll();

            if (!jobResult || !jobResult.recent_cases) {
                setCases([]);
                return;
            }

            const rawCases = jobResult.recent_cases;

            // This mapping is now corrected to provide the right data structure.
            const mappedCases = rawCases.map((c: any, i: number) => {
                const resolvedAiLabels = resolveLabels(c.diagnostic_labels || {});
                
                return {
                    id: c.id,
                    title: c.title || 'Caso sin título',
                    summary: c.summary,
                    priority: c.priority || (i % 2 === 0 ? 'high' : 'medium'), 
                    // --- FIX IS HERE: Map to a simple string array ---
                    ai_labels: resolvedAiLabels.map(l => l.label), 
                    human_consensus_labels: c.consensus?.final_labels || [],
                    // Votes are now correctly fetched as part of the summary job
                    votes_count: c.human_votes_count || 0,
                    submittedAt: c.created_at || new Date().toISOString(),
                    submittedBy: `usuario_${c.id.substring(0, 4)}`,
                    url: c.url,
                    type: c.submission_type?.toLowerCase() || 'text'
                };
            });

            setCases(mappedCases as VerificationCase[]);
        } catch (err: any) {
            console.error("Error in useVerificationData:", err);
            setError(err.message || 'Failed to fetch verification cases.');
        } finally {
            setIsLoading(false);
            isFetching.current = false;
        }
    }, [session, resolveLabels]);

    useEffect(() => {
        // Trigger fetch only when a session is available.
        if (session) {
            fetchData();
        }
    }, [session, fetchData]);

    return { cases, isLoading, error, refresh: fetchData };
}
