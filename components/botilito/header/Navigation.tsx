"use client";
import { Button } from "@/components/ui/button";
import { useMessages } from '@/components/MessageProvider';
import { cn } from "@/lib/utils";
import { Upload, Users, Syringe, Bot, Map as MapIcon, User } from 'lucide-react';

interface NavigationProps { activeTab: string; onTabChange: (tab: string) => void; }

const navItems = [
  { id: 'analizar', labelKey: 'analyze', icon: Upload },
  { id: 'humanVerification', labelKey: 'humanVerification', icon: Users },
  { id: 'immunizationStudy', labelKey: 'immunizationStudy', icon: Syringe },
  { id: 'historico', labelKey: 'historic', icon: Bot },
  { id: 'mapa_infodemico', labelKey: 'infodemicMap', icon: MapIcon },
  { id: 'myProfile', labelKey: 'myProfile', icon: User },
];

export default function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const { messages } = useMessages();
  const navLabels = messages?.header || {};

  return (
    <nav className="hidden md:flex items-center space-x-1 bg-muted p-1 rounded-lg">
      {navItems.map(item => {
        const Icon = item.icon;
        // Correctly look up the label from the messages object
        const label = navLabels[item.labelKey as keyof typeof navLabels] || item.labelKey;
        return (
          <Button
            key={item.id}
            variant="ghost"
            onClick={() => onTabChange(item.id)}
            className={cn(
              "font-semibold transition-all duration-300 rounded-md px-3 py-1.5 h-auto text-sm",
              activeTab === item.id 
                ? 'bg-primary text-primary-foreground shadow-md' 
                : 'hover:bg-background/50 text-muted-foreground hover:text-foreground'
            )}
            title={label}
          >
            <Icon className="h-4 w-4 mr-2" />
            <span>{label}</span>
          </Button>
        );
      })}
    </nav>
  );
}
