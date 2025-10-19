"use client";
import React from 'react';
import DashboardOverview from '@/components/dashboard-overview';
import ContentTable from '@/components/content-table';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useMessages } from '@/components/MessageProvider';
import { useSummaryData } from '@/hooks/useSummaryData';
import { Progress } from "@/components/ui/progress";
import { WhatsAppIcon, FacebookIcon, TwitterIcon, TelegramIcon, TikTokIcon, WebIcon } from '@/components/PlatformIcons';

const getPlatformIcon = (platform: string) => {
  const lowerPlatform = platform.toLowerCase();
  if (lowerPlatform.includes('whatsapp')) return WhatsAppIcon;
  if (lowerPlatform.includes('facebook')) return FacebookIcon;
  if (lowerPlatform.includes('twitter')) return TwitterIcon;
  if (lowerPlatform.includes('telegram')) return TelegramIcon;
  if (lowerPlatform.includes('tiktok')) return TikTokIcon;
  return WebIcon;
};

export default function DashboardView() {
    const { messages } = useMessages();
    const { summaryData, isLoading, error } = useSummaryData();
    const msg = messages.dashboard || { pageTitle: "Dashboard", pageDescription: "Resumen de actividad" };

    const transmissionVectors = summaryData?.kpis?.transmission_vectors || [];
    
    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">{msg.pageTitle}</h1>
              <p className="text-muted-foreground">{msg.pageDescription}</p>
            </div>
            
            <DashboardOverview data={summaryData} isLoading={isLoading} error={error} />
            
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Distribución por Tema</CardTitle>
                  <CardDescription>Temas más comunes en el contenido analizado.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={summaryData?.themes_distribution || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="hsl(var(--primary))" name="Casos" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Vectores de Transmisión</CardTitle>
                  <CardDescription>Plataformas con mayor propagación.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {transmissionVectors.length > 0 ? transmissionVectors.map((vector: { platform: string, cases: number, percentage: number, color: string }) => {
                      const PlatformIcon = getPlatformIcon(vector.platform);
                      return (
                        <div key={vector.platform} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted">
                                <PlatformIcon className="w-5 h-5" style={{ color: vector.color }} />
                              </div>
                              <span className="font-medium">{vector.platform}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-bold">{vector.cases} casos</div>
                              <div className="text-sm text-muted-foreground">{vector.percentage}%</div>
                            </div>
                          </div>
                          <Progress value={vector.percentage} className="h-2" />
                        </div>
                      );
                    }) : (
                      <p className="text-sm text-muted-foreground text-center py-4">Cargando datos de vectores...</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <ContentTable documents={summaryData?.recent_documents || []} isLoading={isLoading} error={error} />
        </div>
    );
}
