"use client";
import { Badge } from "@/components/ui/badge";
import { Stethoscope, User } from 'lucide-react';
import type { FullAnalysisResponse } from "@/types/botilito";

interface DiagnosisHeaderProps { response: FullAnalysisResponse; }

export const DiagnosisHeader = ({ response }: DiagnosisHeaderProps) => (
    <div className="flex justify-between items-start gap-4">
        <div className="flex items-center gap-3">
            <Stethoscope className="h-6 w-6 text-muted-foreground" />
            <h1 className="text-2xl">Diagnóstico Desinfodémico de Botilito</h1>
        </div>
        <div className="text-right flex-shrink-0 border border-primary bg-primary/10 rounded-lg p-2 text-xs space-y-1">
             <Badge className="bg-primary text-primary-foreground font-mono text-sm w-full justify-center">
                Caso: {response?.case_study?.case_id || 'N/A'}
            </Badge>
            <p className="text-muted-foreground">
                {response?.created_at ? new Date(response.created_at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) : 'Fecha no disponible'}
            </p>
            {/* The 'reported_by' field is not in the backend response, so we use a placeholder for now. */}
            <p className="text-muted-foreground flex items-center justify-end gap-1">
                <User className="h-3 w-3" /> Reportado por: {response?.metadata?.reported_by || 'Usuario Anónimo'}
            </p>
        </div>
    </div>
);
