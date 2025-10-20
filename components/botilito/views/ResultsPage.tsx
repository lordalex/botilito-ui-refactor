"use client";
import { useState } from 'react';
import type { FullAnalysisResponse } from "@/types/botilito";
import { ResultsBanner } from '../results/ResultsBanner';
import { DiagnosisHeader } from '../results/DiagnosisHeader';
import { ContentSnapshot } from '../results/ContentSnapshot';
import { AnalysisSection } from '../results/AnalysisSection';
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface ResultsPageProps {
  response: FullAnalysisResponse;
  onNewAnalysis: () => void;
}

export default function ResultsPage({ response, onNewAnalysis }: ResultsPageProps) {
    // This state is now simplified as it just receives props.
    // In a future step, we can re-introduce vote fetching here if needed.
    const [humanConsensus] = useState<any | null>(null);
    const [isLoadingVotes] = useState<boolean>(false);

    if (!response) {
        return (
            <div className="container mx-auto max-w-4xl py-8 px-4">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>No se han proporcionado datos de análisis para mostrar.</AlertDescription>
                </Alert>
            </div>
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
                 <Button onClick={onNewAnalysis} className="bg-primary text-primary-foreground font-bold hover:bg-primary/90 text-base py-3 px-6 h-auto">
                    Quiero reportar otro contenido!
                </Button>
            </div>
        </div>
    );
}
