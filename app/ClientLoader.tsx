"use client";

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

// This component is a Client Component.
// Its purpose is to correctly use the dynamic import with ssr: false.
const ClientApp = dynamic(() => import('@/components/ClientApp'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Loader2 className="h-8 w-8 animate-spin" />
      <span className="ml-4">Cargando Botilito...</span>
    </div>
  ),
});

export default function ClientLoader() {
  return <ClientApp />;
}
