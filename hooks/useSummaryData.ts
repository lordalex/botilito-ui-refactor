"use client";
import { useState, useEffect, useCallback } from 'react';
import type { DashboardSummary, JobStatusResponse } from '@/types/botilito';
import { api } from '@/lib/apiService';
import { useAuth } from '@/components/AuthProvider';

const POLLING_INTERVAL_MS = 10000;

const sanitizeSummaryData = (data: any): DashboardSummary => {
    return {
        kpis: data?.kpis || {},
        recent_cases: Array.isArray(data?.recent_cases) ? data.recent_cases : [],
        recent_documents: Array.isArray(data?.recent_documents) ? data.recent_documents : [],
        themes_distribution: Array.isArray(data?.themes_distribution) ? data.themes_distribution : [],
        regions_distribution: Array.isArray(data?.regions_distribution) ? data.regions_distribution : [],
    };
};

export function useSummaryData() {
    const { session } = useAuth();
    const [summaryData, setSummaryData] = useState<DashboardSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [trigger, setTrigger] = useState(0);

    const refreshSummary = useCallback(() => { setTrigger(t => t + 1); }, []);

    useEffect(() => {
        if (!session) { setIsLoading(false); return; }
        let pollId: NodeJS.Timeout | undefined;
        let isMounted = true;
        const fetchData = async () => {
            setIsLoading(true); setError(null); setSummaryData(null);
            try {
                const { job_id: jobId } = await api.vector.getSummaryJob(session);
                if (!jobId) throw new Error("Did not receive a job ID for summary.");
                const poll = async () => {
                    if (!isMounted) return;
                    try {
                        const result: JobStatusResponse = await api.vector.getStatus(session, jobId);
                        if (isMounted) {
                            if (result.status === 'completed') {
                                clearInterval(pollId);
                                setSummaryData(sanitizeSummaryData(result.result));
                                setIsLoading(false);
                            } else if (result.status === 'failed') {
                                clearInterval(pollId);
                                setError(result.error || 'Summary job failed without an error message.');
                                setIsLoading(false);
                            }
                        }
                    } catch (e) {
                        if (isMounted) { clearInterval(pollId); setError((e as Error).message); setIsLoading(false); }
                    }
                };
                poll();
                pollId = setInterval(poll, POLLING_INTERVAL_MS);
            } catch (err: any) {
                if (isMounted) { setError(err.message); setIsLoading(false); }
            }
        };
        fetchData();
        return () => { isMounted = false; if (pollId) clearInterval(pollId); }
    }, [session, trigger]);
    return { summaryData, isLoading, error, refreshSummary };
}
