'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Menu, 
  ExternalLink, 
  LogOut, 
  User as UserIcon,
  Settings 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/providers/auth-provider';

interface DashboardHeaderProps {
  onMenuClick: () => void;
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const displayEmail = user?.email ?? '';
  const initial = displayName.charAt(0).toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        
        {/* Left: Brand & Mobile Menu Toggle */}
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="-ml-1 h-9 w-9 rounded-xl lg:hidden"
            onClick={onMenuClick}
            aria-label="Open dashboard menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-primary/80 shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold font-heading text-foreground tracking-tight">
                AI<span className="text-primary">Seeker</span>
              </span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider leading-none">
                Dashboard
              </span>
            </div>
          </Link>
        </div>

        {/* Right: View Site & User Menu */}
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground sm:inline-flex"
          >
            <Link href="/" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden md:inline">View Site</span>
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 px-2 py-1.5 transition-colors hover:bg-background"
                aria-label="Open account menu"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">
                  {initial}
                </div>
                <div className="hidden flex-col items-start leading-tight md:flex">
                  <span className="max-w-[140px] truncate text-xs font-semibold text-foreground">
                    {displayName}
                  </span>
                  <span className="max-w-[140px] truncate text-[10px] text-muted-foreground">
                    {displayEmail}
                  </span>
                </div>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex flex-col">
                <span className="truncate text-sm font-semibold">{displayName}</span>
                <span className="truncate text-[11px] font-normal text-muted-foreground">{displayEmail}</span>
              </DropdownMenuLabel>
              
              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="flex cursor-pointer items-center gap-2"
                onClick={() => router.push('/dashboard/profile')}
              >
                <UserIcon className="h-3.5 w-3.5" />
                My Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                className="flex cursor-pointer items-center gap-2"
                onClick={() => router.push('/dashboard/settings')}
              >
                <Settings className="h-3.5 w-3.5" />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => void signOut()}
                className="flex cursor-pointer items-center gap-2 text-destructive focus:text-destructive"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
