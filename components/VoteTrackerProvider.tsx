"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './AuthProvider';
import { api } from '@/lib/apiService';
import type { JobStatusResponse } from '@/types/botilito';

type VoteStatus = 'idle' | 'pending' | 'processing' | 'completed' | 'failed';
type TrackedVote = { jobId: string; status: VoteStatus; };
interface VoteTrackerContextType {
    trackedVotes: Record<string, TrackedVote>;
    trackNewVote: (caseId: string, jobId: string) => void;
    getVoteStatusForCase: (caseId: string) => VoteStatus;
    setRefreshCallback: (fn: () => void) => void;
}
const VoteTrackerContext = createContext<VoteTrackerContextType | undefined>(undefined);
const VOTE_JOBS_STORAGE_KEY = 'botilito-vote-jobs';
const POLLING_INTERVAL_MS = 5000;

export const VoteTrackerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { session } = useAuth();
    const [trackedVotes, setTrackedVotes] = useState<Record<string, TrackedVote>>({});
    const [refreshCallback, setRefreshCallback] = useState<(() => void) | null>(null);
    const pollingIntervals = React.useRef<Record<string, NodeJS.Timeout>>({});

    useEffect(() => {
        try {
            const saved = localStorage.getItem(VOTE_JOBS_STORAGE_KEY);
            if (saved) { setTrackedVotes(JSON.parse(saved)); }
        } catch (e) { console.warn("Failed to load vote jobs from localStorage", e); }
    }, []);

    useEffect(() => {
        localStorage.setItem(VOTE_JOBS_STORAGE_KEY, JSON.stringify(trackedVotes));
    }, [trackedVotes]);

    const trackNewVote = useCallback((caseId: string, jobId: string) => {
        setTrackedVotes(prev => ({ ...prev, [caseId]: { jobId, status: 'pending' } }));
    }, []);

    const getVoteStatusForCase = useCallback((caseId: string): VoteStatus => {
        return trackedVotes[caseId]?.status || 'idle';
    }, [trackedVotes]);

    useEffect(() => {
        if (!session) return;
        const votesToPoll = Object.entries(trackedVotes).filter(([, vote]) => vote.status === 'pending' && vote.jobId);
        votesToPoll.forEach(([caseId, vote]) => {
            if (!pollingIntervals.current[caseId]) {
                const poll = async () => {
                    try {
                        const result: JobStatusResponse = await api.voting.getStatus(session, vote.jobId);
                        if (!pollingIntervals.current[caseId]) return;
                        if (result.status === 'completed' || result.status === 'failed') {
                            clearInterval(pollingIntervals.current[caseId]);
                            delete pollingIntervals.current[caseId];
                            setTrackedVotes(prev => ({ ...prev, [caseId]: { ...prev[caseId], status: result.status } }));
                            if (result.status === 'completed' && refreshCallback) {
                                refreshCallback();
                            }
                        }
                    } catch (error) {
                        console.error(`[VotePoller] Error for case ${caseId}:`, error);
                        clearInterval(pollingIntervals.current[caseId]);
                        delete pollingIntervals.current[caseId];
                        setTrackedVotes(prev => ({ ...prev, [caseId]: { ...prev[caseId], status: 'failed' } }));
                    }
                };
                poll();
                pollingIntervals.current[caseId] = setInterval(poll, POLLING_INTERVAL_MS);
            }
        });
        return () => { Object.values(pollingIntervals.current).forEach(clearInterval); };
    }, [trackedVotes, session, refreshCallback]);

    const value = {
        trackedVotes,
        trackNewVote,
        getVoteStatusForCase,
        setRefreshCallback: (fn: () => void) => setRefreshCallback(() => fn),
    };
    return <VoteTrackerContext.Provider value={value}>{children}</VoteTrackerContext.Provider>;
};
export const useVoteTracker = (): VoteTrackerContextType => {
    const context = useContext(VoteTrackerContext);
    if (context === undefined) { throw new Error("useVoteTracker must be used within a VoteTrackerProvider."); }
    return context;
};
