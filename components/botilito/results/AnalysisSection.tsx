"use client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Facebook, Twitter, Linkedin, Download, Share2, ExternalLink } from 'lucide-react';
import { WhatsAppIcon, TikTokIcon } from "@/components/PlatformIcons";
import type { FullAnalysisResponse } from "@/types/botilito";

const platformIcons: { [key: string]: React.ElementType } = {
    'sms': WhatsAppIcon, // Using WhatsApp icon for SMS as a placeholder
    'tiktok': TikTokIcon,
    'otra plataforma digital': Share2,
    'whatsapp': WhatsAppIcon,
    'facebook': Facebook,
    'twitter': Twitter,
    'url': ExternalLink, // Added mapping for URL
};

export const AnalysisSection = ({ response }: { response: FullAnalysisResponse }) => {
    const transmissionVectors = response?.metadata?.vectores_de_transmision || [];

    return (
        <div className="space-y-6">
            <div>
                <h3 className="mb-1 text-sm text-muted-foreground">Titular de la noticia:</h3>
                <div className="p-4 bg-secondary rounded-lg">
                    <p className="text-secondary-foreground font-medium">{response?.title || "No se encontró titular."}</p>
                </div>
            </div>
            <div>
                <h3 className="mb-1 text-sm text-muted-foreground">Contenido analizado:</h3>
                <p className="text-sm text-foreground/80 leading-relaxed">{response?.summary || "No se encontró resumen."}</p>
            </div>
            {response?.metadata?.epidemiological_evaluation && (
                <div>
                    <h3 className="mb-1 text-sm text-muted-foreground">Evaluación epidemiológica:</h3>
                    <p className="text-sm text-foreground/80 leading-relaxed">{response.metadata.epidemiological_evaluation}</p>
                </div>
            )}
            {Array.isArray(transmissionVectors) && transmissionVectors.length > 0 && (
                <div>
                    <h3 className="mb-2 text-sm text-muted-foreground">Vectores de transmisión identificados:</h3>
                    <div className="flex flex-wrap gap-2">
                        {transmissionVectors.map((vector: string, index: number) => {
                            const Icon = platformIcons[vector.toLowerCase()] || Share2;
                            return (
                                 <Badge key={index} variant="secondary" className="px-3 py-1.5 text-sm capitalize">
                                    <Icon className="h-4 w-4 mr-2"/>
                                    {vector}
                                 </Badge>
                            );
                        })}
                    </div>
                </div>
            )}
            <div className="pt-6 border-t">
                <h3 className="text-center mb-4">¡Vamos a inmunizar a todo el país! Comparte este diagnóstico en tus redes sociales.</h3>
                <div className="flex flex-wrap justify-center gap-3">
                    <Button size="icon" className="rounded-full bg-black text-white hover:bg-gray-800 h-12 w-12 shadow-md"><Twitter className="h-6 w-6"/></Button>
                    <Button size="icon" className="rounded-full bg-green-500 text-white hover:bg-green-600 h-12 w-12 shadow-md"><WhatsAppIcon className="h-6 w-6"/></Button>
                    <Button size="icon" className="rounded-full bg-blue-600 text-white hover:bg-blue-700 h-12 w-12 shadow-md"><Facebook className="h-6 w-6"/></Button>
                    <Button size="icon" className="rounded-full bg-blue-800 text-white hover:bg-blue-900 h-12 w-12 shadow-md"><Linkedin className="h-6 w-6"/></Button>
                    <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-12 px-6 shadow-md"><Download className="mr-2 h-5 w-5"/> Descargar</Button>
                </div>
            </div>
        </div>
    );
}
