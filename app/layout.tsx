import type React from "react";
import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { Providers } from "@/components/providers";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Toaster } from "@/components/ui/toaster";

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-lexend',
});

export const metadata: Metadata = {
  title: "Botilito - Análisis de Contenido",
  description: "Herramienta de análisis de contenido y dinámicas sociales",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${lexend.variable} font-lexend antialiased`}>
        <Providers>
          <ErrorBoundary>
            <Suspense fallback={<div className="flex h-screen w-full items-center justify-center">Cargando...</div>}>
              {children}
            </Suspense>
            <Toaster />
          </ErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
