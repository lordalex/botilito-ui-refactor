"use client";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, XCircle, AlertTriangle, Wand2, HelpCircle, Users } from 'lucide-react';
import type { FullAnalysisResponse } from "@/types/botilito";

interface ContentSnapshotProps { 
    response: FullAnalysisResponse;
    humanConsensusData: { [label: string]: number } | null;
    isLoadingVotes: boolean;
}

const markerStyles: { [key: string]: { icon: React.ElementType, classes: string } } = {
    'Falso': { icon: XCircle, classes: 'bg-red-500 text-white' },
    'Sensacionalista': { icon: AlertTriangle, classes: 'bg-orange-500 text-white' },
    'Manipulado': { icon: Wand2, classes: 'bg-purple-600 text-white' }
};

export const ContentSnapshot = ({ response, humanConsensusData, isLoadingVotes }: ContentSnapshotProps) => {
    const aiLabels = response?.metadata?.classification_labels || {};
    const labelEntries = Object.entries(aiLabels);

    const getDisplayPercentage = (label: string, aiConfidence: number) => {
        if (humanConsensusData && humanConsensusData[label] !== undefined) {
            return { percentage: humanConsensusData[label], source: 'human' };
        }
        return { percentage: aiConfidence * 100, source: 'ai' };
    };

    return (
        <div className="space-y-3">
            <h2 className="text-sm text-muted-foreground">Captura de la noticia:</h2>
            <div className="relative rounded-lg overflow-hidden border bg-gray-200 dark:bg-gray-800 aspect-video flex items-center justify-center">
                <Image src={response?.metadata?.screenshot_url || "/assets/news-placeholder.png"} alt="Captura de noticia" layout="fill" objectFit="cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-3 px-4">
                    {isLoadingVotes ? (
                        <Badge className="bg-gray-500 text-white text-sm px-4 py-2">Cargando votos...</Badge>
                    ) : labelEntries.length > 0 ? labelEntries.map(([label, confidence]) => {
                        const style = markerStyles[label] || { icon: HelpCircle, classes: 'bg-gray-500 text-white' };
                        const Icon = style.icon;
                        const { percentage, source } = getDisplayPercentage(label, Number(confidence));
                        
                        return (
                            <Badge key={label} className={`${style.classes} text-sm px-4 py-2 shadow-lg rounded-full border-2 border-white/50`} title={source === 'human' ? 'Basado en consenso de la comunidad' : 'Confianza de la IA'}>
                                {source === 'human' && <Users className="h-5 w-5 mr-2" />}
                                {source === 'ai' && <Icon className="h-5 w-5 mr-2" />}
                                <span className="font-medium">{label}</span>
                                <span className="ml-2 font-normal opacity-90">{percentage.toFixed(0)}%</span>
                            </Badge>
                        );
                    }) : <Badge className="bg-gray-500 text-white">Sin Clasificación</Badge>}
                </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm items-center pt-2">
                {response?.metadata?.source && (
                    <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Fuente:</span>
                        <a href={response.url} target="_blank" rel="noopener noreferrer">
                            <Badge variant="outline" className="bg-card hover:bg-accent font-medium">
                                {response.metadata.source}
                                <ExternalLink className="h-3 w-3 ml-2" />
                            </Badge>
                        </a>
                    </div>
                )}
                {response?.metadata?.theme && (
                    <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Tema:</span>
                        <Badge variant="outline" className="bg-card hover:bg-accent font-medium">{response.metadata.theme}</Badge>
                    </div>
                )}
            </div>
        </div>
    );
};
