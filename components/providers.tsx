"use client";
import React, { type ReactNode } from 'react';
import { ThemeProvider } from "@/components/theme-provider";
import { ConfigProvider } from "@/components/ConfigProvider";
import { SchemaProvider } from "@/components/SchemaProvider";
import { MessageProvider } from "@/components/MessageProvider";
import { NotificationProvider } from "@/components/NotificationProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { VoteTrackerProvider } from "@/components/VoteTrackerProvider";
import { Toaster } from "@/components/ui/toaster";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider>
      <MessageProvider>
        <NotificationProvider>
          <AuthProvider>
            <VoteTrackerProvider>
              <SchemaProvider>
                <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
                  {children}
                  <Toaster />
                </ThemeProvider>
              </SchemaProvider>
            </VoteTrackerProvider>
          </AuthProvider>
        </NotificationProvider>
      </MessageProvider>
    </ConfigProvider>
  );
}
