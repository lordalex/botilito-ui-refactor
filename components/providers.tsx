"use client";
import React, { type ReactNode } from 'react';
import { ThemeProvider } from "@/components/theme-provider";
import { ConfigProvider } from "@/components/ConfigProvider";
import { SchemaProvider } from "@/components/SchemaProvider";
import { MessageProvider } from "@/components/MessageProvider";
import { NotificationProvider } from "@/components/NotificationProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { VoteTrackerProvider } from "@/components/VoteTrackerProvider";
import { ClassificationProvider } from "@/components/ClassificationProvider"; // Ensure this is imported
import { Toaster } from "@/components/ui/toaster";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider>
      <MessageProvider>
        <NotificationProvider>
          <AuthProvider>
            {/* 
              The ClassificationProvider must wrap any component/hook that uses useClassification.
              Since useVerificationData (used by HumanVerificationPage) uses it, and HumanVerificationPage
              is a child of {children}, we place ClassificationProvider here.
              It is inside AuthProvider so it can potentially access auth context if needed in the future.
            */}
            <ClassificationProvider>
              <VoteTrackerProvider>
                <SchemaProvider>
                  <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
                    {children}
                    <Toaster />
                  </ThemeProvider>
                </SchemaProvider>
              </VoteTrackerProvider>
            </ClassificationProvider>
          </AuthProvider>
        </NotificationProvider>
      </MessageProvider>
    </ConfigProvider>
  );
}
