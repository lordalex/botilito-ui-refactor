"use client";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Bell, User as UserIcon, LogOut, Settings, Puzzle, BookOpen, HelpCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/components/AuthProvider";

interface UserActionsProps { 
  onToggleTheme: () => void; 
  theme?: string;
  onLogout: () => void;
  onTabChange: (tab: string) => void;
}

export default function UserActions({ onToggleTheme, theme, onLogout, onTabChange }: UserActionsProps) {
  const { profile } = useAuth();

  const getInitials = (name?: string | null) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : '??';

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" className="relative rounded-full h-10 w-10">
        <Bell className="h-5 w-5" />
        <span className="sr-only">Notifications</span>
        <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border-2 border-card"></span>
        </span>
      </Button>

      <Button variant="ghost" size="icon" onClick={onToggleTheme} className="rounded-full h-10 w-10">
        {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        <span className="sr-only">Toggle Theme</span>
      </Button>
      
      <Button variant="ghost" size="icon" className="rounded-full h-10 w-10">
        <HelpCircle className="h-5 w-5" />
        <span className="sr-only">Ayuda</span>
      </Button>

      {profile ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
              <Avatar className="h-10 w-10 border-2 border-transparent group-hover:border-primary transition-colors">
                <AvatarImage src={profile.avatar_url || ''} alt={profile.nombre_completo || 'Avatar'} />
                <AvatarFallback className="bg-primary text-primary-foreground font-bold">{getInitials(profile.nombre_completo)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{profile.nombre_completo}</p>
                <p className="text-xs leading-none text-muted-foreground">{profile.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onTabChange('myProfile')}>
              <UserIcon className="mr-2 h-4 w-4" />
              <span>Mi Perfil</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onTabChange('extension')}>
              <Puzzle className="mr-2 h-4 w-4" />
              <span>Extensión</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onTabChange('docs')}>
              <BookOpen className="mr-2 h-4 w-4" />
              <span>Documentación</span>
            </DropdownMenuItem>
             <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Configuración</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onLogout} className="text-red-500 focus:text-red-500 focus:bg-red-50/50">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Cerrar Sesión</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
