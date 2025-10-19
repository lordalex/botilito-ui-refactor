"use client";
import AppShell from "@/components/botilito/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useMessages } from "@/components/MessageProvider";
import { Loader2 } from "lucide-react";
import AuthBuilder from "@/components/auth/AuthBuilder";
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import Image from "next/image";

export default function ClientApp() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { isLoading: areMessagesLoading, messages } = useMessages();
  const [view, setView] = useState<'login' | 'register'>('login');

  if (isAuthLoading || areMessagesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-4">Cargando aplicación...</span>
      </div>
    );
  }

  if (isAuthenticated) {
    return <AppShell />;
  }

  const authMessages = messages?.auth || {};
  const currentMessages = view === 'login' ? authMessages.login : authMessages.register;
  const oppositeView = view === 'login' ? 'register' : 'login';
  const oppositeMessages = oppositeView === 'login' ? authMessages.login : authMessages.register;

  return (
    <div className="min-h-screen bg-primary/20 dark:bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="hidden md:flex flex-col items-center text-center">
              <div className="relative w-72 h-[459px]">
                <Image src="/assets/ce81bb4aba8c9f36807cd145a086a12ce7f876dc.png" alt="Botilito Character" layout="fill" objectFit="contain" priority sizes="288px" />
              </div>
              <div className="mt-4 bg-card border rounded-lg p-6 relative shadow-lg">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-card border-l border-t transform rotate-45"></div>
                  <h3 className="text-xl font-bold mb-2">{currentMessages?.bubble_title || '¡Kiubo! Soy Botilito'}</h3>
                  <p className="text-muted-foreground">{currentMessages?.bubble_content || 'Listo para analizar.'}</p>
              </div>
          </div>
          <div className="bg-card p-8 rounded-xl border shadow-xl">
              <AuthBuilder 
                  workflowName={view === 'login' ? 'loginFlow' : 'registerFlow'}
                  onSuccess={() => {}}
              />
              <div className="text-center mt-6 text-sm">
                  <p>
                      {oppositeMessages?.switch_prompt}{' '}
                      <Button variant="link" className="p-0 h-auto font-semibold" onClick={() => setView(oppositeView)}>
                          {oppositeMessages?.switch_link}
                      </Button>
                  </p>
              </div>
          </div>
      </div>
    </div>
  );
}
