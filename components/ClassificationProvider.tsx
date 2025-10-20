"use client";
import React, { createContext, useContext, useMemo, ReactNode, useCallback } from 'react';
import { HelpCircle } from 'lucide-react'; 
import { CLASSIFICATION_LABELS, LABEL_BY_ID, LABEL_BY_INDEX, type ClassificationLabel } from '@/lib/classification';

export interface ResolvedLabel extends ClassificationLabel {
  confidence: number;
}

interface ClassificationContextType {
  labels: ClassificationLabel[];
  resolveLabels: (apiLabels: Record<string, number>) => ResolvedLabel[];
}

const ClassificationContext = createContext<ClassificationContextType | undefined>(undefined);

export const ClassificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const resolveLabels = useCallback((apiLabels: Record<string, number>): ResolvedLabel[] => {
    if (!apiLabels) return [];

    return Object.entries(apiLabels).map(([key, confidence]) => {
      let labelInfo: ClassificationLabel | undefined;
      
      const keyAsNumber = parseInt(key, 10);
      if (!isNaN(keyAsNumber) && LABEL_BY_INDEX[keyAsNumber]) {
        labelInfo = LABEL_BY_INDEX[keyAsNumber];
      } else if (LABEL_BY_ID[key]) {
        labelInfo = LABEL_BY_ID[key];
      }

      if (labelInfo) {
        return {
          ...labelInfo,
          confidence: confidence * 100,
        };
      }
      
      // Fallback for any unknown labels from the backend
      return {
        id: key,
        index: -1,
        label: key,
        icon: HelpCircle,
        colorClasses: 'bg-gray-500 text-white',
        confidence: confidence * 100,
      } as ResolvedLabel;
    }).sort((a, b) => b.confidence - a.confidence);
  }, []);
  
  const value = useMemo(() => ({
    labels: CLASSIFICATION_LABELS,
    resolveLabels,
  }), [resolveLabels]);

  return (
    <ClassificationContext.Provider value={value}>
      {children}
    </ClassificationContext.Provider>
  );
};

export const useClassification = (): ClassificationContextType => {
  const context = useContext(ClassificationContext);
  if (context === undefined) {
    throw new Error("useClassification must be used within a ClassificationProvider");
  }
  return context;
};
