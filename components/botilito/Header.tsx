"use client";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Navigation from "./header/Navigation";
import UserActions from "./header/UserActions";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useConfig } from "@/components/ConfigProvider";

interface HeaderProps {
  onTabChange: (tab: string) => void;
  onToggleTheme: () => void;
  theme?: string;
  activeTab: string;
  onLogout: () => void;
}

export default function Header(props: HeaderProps) {
  const { stylesConfig } = useConfig();
  const logoSrc = stylesConfig?.header?.botilitoLogoSrc || "/assets/botilito-logo-header.png";

  return (
    <header className="bg-card border-b sticky top-0 z-40 px-4 sm:px-6">
      <div className="flex items-center justify-between h-16 max-w-[1920px] mx-auto">
        <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Open Menu</span>
            </Button>
            <div className="flex items-center gap-2">
                <div className="relative h-8 w-8 flex-shrink-0">
                    <Image
                        src={logoSrc}
                        alt="Botilito Logo"
                        fill
                        sizes="32px"
                        className="object-contain"
                        priority
                    />
                </div>
                <span className="font-bold text-lg hidden sm:inline">Botilito</span>
            </div>
            <Badge variant="outline" className="border-primary text-primary bg-primary/10">Beta</Badge>
        </div>
        <div className="flex-1 flex justify-center">
            <Navigation activeTab={props.activeTab} onTabChange={props.onTabChange} />
        </div>
        <div className="flex items-center">
          <UserActions 
            onToggleTheme={props.onToggleTheme} 
            theme={props.theme} 
            onLogout={props.onLogout}
            onTabChange={props.onTabChange}
          />
        </div>
      </div>
    </header>
  );
}
