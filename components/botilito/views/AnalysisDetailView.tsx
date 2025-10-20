"use client";
import BotilitoRobot from "@/components/BotilitoRobot";
import type { AnalysisJob } from "@/types/botilito";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResultsPage from "./ResultsPage"; // Import the new detailed results page

interface AnalysisDetailViewProps {
  job: AnalysisJob | null;
  onNewAnalysis: () => void;
}

export default function AnalysisDetailView({ job, onNewAnalysis }: AnalysisDetailViewProps) {
  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
        <div className="w-48 h-auto"><BotilitoRobot status="idle" /></div>
        <p className="mt-4 font-semibold">Inicia un análisis para ver los detalles aquí.</p>
      </div>
    );
  }
  
  if (job.status === 'pending' || job.status === 'processing') {
    return (
      <div className="flex flex-col gap-4 items-center justify-center min-h-[70vh] p-8">
        <div className="w-48 h-auto"><BotilitoRobot status="processing"/></div>
        <div className="flex items-center gap-2 font-semibold text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Analizando... Tu resultado estará listo en breve.</span>
        </div>
        <p className="text-xs text-muted-foreground max-w-md text-center">(ID del Job: {job.id})</p>
      </div>
    );
  }
  
  if (job.status === 'failed') {
    return (
      <div className="flex flex-col gap-4 items-center justify-center min-h-[70vh] text-center p-8">
        <div className="w-48 h-auto"><BotilitoRobot status="facepalm" /></div>
        <div className="mt-4 p-6 border rounded-lg bg-destructive/10 text-destructive max-w-2xl w-full">
          <h3 className="font-bold text-lg">¡Ups! Ocurrió un error en el análisis</h3>
          <p className="font-mono text-sm bg-destructive/10 p-2 rounded-md mt-2 break-words">
            {typeof job.error === 'string' ? job.error : JSON.stringify(job.error)}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Puedes intentar analizar el contenido de nuevo.</p>
        <Button onClick={onNewAnalysis} variant="outline"><RefreshCw className="mr-2 h-4 w-4" />Nuevo Análisis</Button>
      </div>
    );
  }

  // If completed, render the new detailed ResultsPage component
  if (job.status === 'completed' && job.result) {
    return <ResultsPage response={job.result} onNewAnalysis={onNewAnalysis} />;
  }
  
  return (
    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
      <p>Estado del trabajo desconocido o sin resultado.</p>
    </div>
  );
}
