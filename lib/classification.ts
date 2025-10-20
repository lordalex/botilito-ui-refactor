import { XCircle, AlertTriangle, Wand2, HelpCircle, FileWarning } from 'lucide-react';
import type { ElementType } from 'react';

export interface ClassificationLabel {
  id: string;
  index: number;
  label: string;
  icon: ElementType;
  colorClasses: string;
  description: string;
}

// This is now the single source of truth for all classification labels.
export const CLASSIFICATION_LABELS: ClassificationLabel[] = [
  {
    id: 'Falso',
    index: 0,
    label: 'Falso',
    icon: XCircle,
    colorClasses: 'bg-red-500 text-white',
    description: 'Información completamente falsa sin sustento verificable.',
  },
  {
    id: 'Sensacionalista',
    index: 1,
    label: 'Sensacionalista',
    icon: AlertTriangle,
    colorClasses: 'bg-orange-500 text-white',
    description: 'Exagera o dramatiza para generar clics o emociones fuertes.',
  },
  {
    id: 'Manipulado',
    index: 2,
    label: 'Manipulado',
    icon: Wand2,
    colorClasses: 'bg-purple-600 text-white',
    description: 'Contenido editado o alterado para cambiar su significado original.',
  },
  {
    id: 'Engañoso',
    index: 3,
    label: 'Engañoso',
    icon: FileWarning,
    colorClasses: 'bg-yellow-500 text-white',
    description: 'Mezcla hechos reales con interpretaciones falsas o exageradas.',
  },
];

// Create maps for quick lookups
export const LABEL_BY_ID = CLASSIFICATION_LABELS.reduce((acc, label) => {
  acc[label.id] = label;
  return acc;
}, {} as Record<string, ClassificationLabel>);

export const LABEL_BY_INDEX = CLASSIFICATION_LABELS.reduce((acc, label) => {
  acc[label.index] = label;
  return acc;
}, {} as Record<number, ClassificationLabel>);
