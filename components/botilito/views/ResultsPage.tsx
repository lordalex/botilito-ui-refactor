"use client";
import { useState, useEffect } from 'react';
import type { FullAnalysisResponse } from "@/types/botilito";
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/apiService';

import { ResultsBanner } from '../results/ResultsBanner';
import { DiagnosisHeader } from '../results/DiagnosisHeader';
import { ContentSnapshot } from '../results/ContentSnapshot';
import { AnalysisSection } from '../results/AnalysisSection';
import { Button } from "@/components/ui/button";
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface ResultsPageProps {
  response: FullAnalysisResponse;
}

type VoteData = {
    classification: string;
    [key: string]: any;
};

type ConsensusData = {
    [label: string]: number;
};

export default function ResultsPage({ response }: ResultsPageProps) {
    const { session } = useAuth();
    const [humanConsensus, setHumanConsensus] = useState<ConsensusData | null>(null);
    const [isLoadingVotes, setIsLoadingVotes] = useState<boolean>(true);
    const [voteError, setVoteError] = useState<string | null>(null);

    useEffect(() => {
        if (!response?.case_study?.case_id || !session) {
            setIsLoadingVotes(false);
            return;
        }

        const fetchVoteData = async () => {
            setIsLoadingVotes(true);
            setVoteError(null);
            try {
                const { resultados: votes } = await api.crud.search(session, {
                    nombreTabla: 'case_votes',
                    criteriosBusqueda: { case_id: response.case_study.case_id }
                });

                if (votes && Array.isArray(votes) && votes.length > 0) {
                    const totalVotes = votes.length;
                    const voteCounts = votes.reduce((acc: { [key: string]: number }, vote: VoteData) => {
                        acc[vote.classification] = (acc[vote.classification] || 0) + 1;
                        return acc;
                    }, {});

                    const consensusPercentages = Object.entries(voteCounts).reduce((acc: ConsensusData, [label, count]) => {
                        acc[label] = (count / totalVotes) * 100;
                        return acc;
                    }, {});
                    setHumanConsensus(consensusPercentages);
                } else {
                    setHumanConsensus({}); // No votes found
                }
            } catch (error: any) {
                console.error("Error fetching vote data:", error);
                setVoteError("No se pudieron cargar los datos de votación de la comunidad.");
            } finally {
                setIsLoadingVotes(false);
            }
        };

        fetchVoteData();
    }, [response?.case_study?.case_id, session]);

    if (!response) {
        return (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>No se han proporcionado datos de análisis para mostrar.</AlertDescription>
            </Alert>
        );
    }

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4 space-y-6">
            <ResultsBanner />
            <div className="bg-card p-6 md:p-8 rounded-2xl shadow-lg border space-y-8">
                <DiagnosisHeader response={response} />
                <ContentSnapshot 
                    response={response} 
                    humanConsensusData={humanConsensus}
                    isLoadingVotes={isLoadingVotes}
                />
                <AnalysisSection response={response} />
            </div>
            <div className="text-center">
                 <Button className="bg-primary text-primary-foreground font-bold hover:bg-primary/90 text-base py-3 px-6 h-auto">
                    Quiero reportar otro contenido!
                </Button>
            </div>
        </div>
    );
}
