"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMessages } from '@/components/MessageProvider';
import { useConfig } from "@/components/ConfigProvider";
import { Link as LinkIcon, FileText, Image as ImageIcon, Video, Mic as AudioIcon, Send, Plus, Loader2, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
type ContentType = 'Enlaces' | 'Texto' | 'Imágenes' | 'Vídeos' | 'Audios';
type SubmittableContentType = 'Enlaces' | 'Texto';

interface AnalysisViewProps {
  onStartAnalysis: (data: { type: SubmittableContentType; content: string; transmissionVector?: string }) => void;
}

const vectorOptions = [
    { value: 'WhatsApp', label: 'WhatsApp' }, { value: 'Facebook', label: 'Facebook' }, { value: 'Twitter/X', label: 'Twitter/X' }, { value: 'Instagram', label: 'Instagram' }, { value: 'TikTok', label: 'TikTok' }, { value: 'Email', label: 'Correo electrónico' }, { value: 'Otra plataforma digital', label: 'Otra plataforma digital' }
];

export default function AnalysisView({ onStartAnalysis }: AnalysisViewProps) {
  const { messages } = useMessages();
  const { toast } = useToast();
  const [universalInput, setUniversalInput] = useState("");
  const [transmissionVector, setTransmissionVector] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (value: string) => {
    setUniversalInput(value);
  };
  
  const handleButtonClick = async () => {
    const isUrl = urlRegex.test(universalInput);
    if (isProcessing || !universalInput.trim()) {
        toast({ variant: "destructive", title: "Contenido vacío", description: "Por favor, ingresa el contenido que deseas analizar." });
        return;
    }
    if (!isUrl && !transmissionVector) {
        toast({ variant: "destructive", title: "Datos incompletos", description: "Por favor, selecciona un vector de transmisión para analizar texto." });
        return;
    }

    const submissionType = isUrl ? 'Enlaces' : 'Texto';
    
    setIsProcessing(true);
    try {
        await onStartAnalysis({
            type: submissionType,
            content: universalInput,
            transmissionVector: isUrl ? undefined : transmissionVector,
        });
        setUniversalInput("");
        setTransmissionVector("");
    } catch (error: any) {
        toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
        setIsProcessing(false);
    }
  };

  const contentTypes = [
    { name: 'Enlaces', icon: LinkIcon }, { name: 'Texto', icon: FileText }, { name: 'Imágenes', icon: ImageIcon }, { name: 'Videos', icon: Video }, { name: 'Audios', icon: AudioIcon },
  ];
  
  const isUrlDetected = urlRegex.test(universalInput);

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4 space-y-6">
      <Card className="p-2 border-2 border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
        <CardHeader className="p-6 md:p-8 pb-4">
          <CardTitle className="text-center text-2xl md:text-3xl font-bold text-black dark:text-white">
            {messages?.mainPage?.title || "¡Ajá! ¿Listos para diagnosticar juntos lo que se esconde detrás de lo evidente?"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 md:p-8 pt-0">
          <div className="bg-secondary rounded-2xl p-6 space-y-6 border border-black/5">
            <div className="bg-primary/50 border-2 border-primary rounded-xl p-4 flex flex-col md:flex-row items-center gap-4">
              <div className="relative w-24 h-24 flex-shrink-0">
                {/* NOTE: Replaced figma:asset with a path to public/assets */}
                <Image src="/assets/botilito-character.png" alt="Botilito Analizando" fill className="object-contain" priority sizes="96px" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-bold text-black mb-2">
                  En Digital-IA me incorporaron tecnología para analizar:
                </h3>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {contentTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <div key={type.name} className="bg-white border border-gray-300 rounded-full px-3 py-1.5 flex items-center gap-2">
                        <Icon className="h-4 w-4 text-black" />
                        <span className="text-sm font-medium text-black">{type.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <p className="text-base text-black text-center font-medium">
              Arrastra y suelta o pega tu contenido aquí
            </p>

            <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => fileInputRef.current?.click()}>
                        <Plus className="h-5 w-5 text-gray-500" />
                    </Button>
                    <input type="file" ref={fileInputRef} className="hidden" />
                </div>
                <Textarea
                    placeholder="Pega aquí una URL, texto sospechoso, o escribe lo que quieras analizar..."
                    value={universalInput}
                    onChange={(e) => handleInputChange(e.target.value)}
                    className="w-full bg-white border-2 border-gray-300 rounded-lg h-14 p-4 pl-14 pr-4 text-base focus-visible:ring-2 focus-visible:ring-primary resize-none flex items-center placeholder:text-gray-500"
                    rows={1}
                />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {!isUrlDetected && (
          <Card className="border-2 border-gray-200 dark:border-gray-800 shadow-xl animate-in fade-in slide-in-from-top-4">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start gap-3 mb-4">
                  <Share2 className="h-5 w-5 text-black dark:text-white mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-black dark:text-white">
                      Vector de Transmisión
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ¿Por dónde recibiste este contenido? Esta información nos ayuda a rastrear las rutas epidemiológicas.
                    </p>
                  </div>
                </div>
                <Select value={transmissionVector} onValueChange={setTransmissionVector}>
                  <SelectTrigger className="w-full border-2 border-gray-300 bg-white h-12 text-base">
                    <SelectValue placeholder="Cuéntame, ¿por dónde viste eso?" />
                  </SelectTrigger>
                  <SelectContent>
                    {vectorOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
          </Card>
      )}

      <div className="flex justify-end pt-4">
          <Button
            size="lg"
            onClick={handleButtonClick}
            disabled={isProcessing || !universalInput.trim() || (!isUrlDetected && !transmissionVector)}
            className="bg-primary text-black hover:bg-primary/80 font-bold text-base py-3 px-6 h-auto shadow-lg"
          >
            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            {isProcessing ? "Analizando..." : "Iniciar Diagnóstico"}
          </Button>
      </div>
    </div>
  );
}
