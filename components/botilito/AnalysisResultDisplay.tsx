"use client";
import { useState, useEffect } from 'react';
import { useSchema, type SchemaModel } from '@/components/SchemaProvider';
import { useConfig } from '@/components/ConfigProvider';
import { useMessages } from '@/components/MessageProvider';
import { SchemaDisplayer } from '@/components/display/SchemaDisplayer';
import type { FullAnalysisResponse } from "@/types/botilito";
import { Loader2, FileWarning, Twitter, Facebook, Linkedin, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AnalysisResultDisplayProps {
  response: FullAnalysisResponse;
  onOpenVoteModal: () => void;
  showVoteButton: boolean;
}

export default function AnalysisResultDisplay({ response, onOpenVoteModal, showVoteButton }: AnalysisResultDisplayProps) {
    const { builderConfig } = useConfig();
    const { getOrFetchSchema } = useSchema();
    const { messages } = useMessages();
    const [modelSchema, setModelSchema] = useState<SchemaModel | null>(null);

    const workflow = builderConfig?.authFlows.analysisDetailFlow;
    
    useEffect(() => {
        if (workflow?.baseModel) {
            getOrFetchSchema(workflow.baseModel).then(setModelSchema);
        }
    }, [workflow, getOrFetchSchema]);

    if (!workflow || !modelSchema || !messages) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin h-8 w-8" /></div>;
    }

    const bannerData = {
        banner: { 
            title: "Análisis Completado",
            subtitle: "Estos son los resultados de tu diagnóstico."
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto font-sans p-4 space-y-8">
            <SchemaDisplayer modelSchema={modelSchema} view={workflow.view} data={bannerData} />
            
             <Card className="shadow-lg">
                <CardHeader className="flex flex-row justify-between items-start p-6">
                    <div>
                        <CardTitle className="text-xl font-bold">Diagnóstico Desinfodémico</CardTitle>
                        {response.created_at && (
                           <p className="text-sm text-gray-500">{new Date(response.created_at).toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short' })}</p>
                        )}
                    </div>
                    {response.case_study?.case_id && (
                        <Badge variant="outline" className="font-mono text-xs sm:text-sm">CASO-{response.case_study.case_id.substring(0, 17).toUpperCase()}</Badge>
                    )}
                </CardHeader>
                <CardContent className="p-6 pt-0">
                    <SchemaDisplayer 
                        modelSchema={modelSchema} 
                        view={workflow.view} 
                        data={response}
                    />
                </CardContent>
            </Card>

            {showVoteButton && (
                <Card className="bg-gray-50 dark:bg-gray-800/50 border">
                    <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><FileWarning className="h-5 w-5 text-orange-500" />Acción Comunitaria</CardTitle></CardHeader>
                    <CardContent className="text-center space-y-3"><p className="text-sm text-muted-foreground">Tu aporte es clave para determinar la veracidad de este contenido.</p><Button onClick={onOpenVoteModal}>Clasificar / Votar</Button></CardContent>
                </Card>
            )}

             <footer className="pt-6 border-t dark:border-gray-700">
                <h3 className="font-semibold text-center mb-4 text-gray-800 dark:text-gray-200">Comparte este diagnóstico</h3>
                <div className="flex flex-wrap justify-center gap-2">
                    <Button className="bg-[#1DA1F2] hover:bg-[#1A91DA] text-white"><Twitter className="mr-2 h-4 w-4"/> Twitter</Button>
                    <Button className="bg-[#1877F2] hover:bg-[#166FE5] text-white"><Facebook className="mr-2 h-4 w-4"/> Facebook</Button>
                    <Button className="bg-[#0A66C2] hover:bg-[#0957A3] text-white"><Linkedin className="mr-2 h-4 w-4"/> LinkedIn</Button>
                    <Button variant="outline"><Download className="mr-2 h-4 w-4"/> Descargar Resumen</Button>
                </div>
            </footer>
        </div>
    );
}
