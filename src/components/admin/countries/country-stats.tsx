// components/admin/countries/country-stats.tsx

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Globe,
  CheckCircle,
  MapPin,
  Users,
  Building2,
  Activity,
  Loader2,
} from 'lucide-react';
import {
  getCountryStats,
  type CountryStats,
} from '@/lib/actions/admin/countries/get-country-stats';

export function CountryStats() {
  const [stats, setStats] = useState<CountryStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getCountryStats();
        setStats(data);
      } catch (err) {
        setError('Failed to load stats');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card
            key={i}
            className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm"
          >
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-muted" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-2.5 w-16 animate-pulse rounded-full bg-muted" />
                  <div className="h-5 w-12 animate-pulse rounded-md bg-muted" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Card className="rounded-2xl border-border/60 bg-card shadow-sm">
        <CardContent className="flex min-h-[140px] flex-col items-center justify-center p-6 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
            <Activity className="h-5 w-5 text-muted-foreground" />
          </div>

          <p className="mt-3 text-sm font-medium text-muted-foreground">
            {error || 'Unable to load statistics'}
          </p>
        </CardContent>
      </Card>
    );
  }

  const cards = [
    {
      label: 'Total Countries',
      value: stats.total,
      icon: Globe,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'Active Countries',
      value: stats.active,
      icon: CheckCircle,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      label: 'Inactive Countries',
      value: stats.inactive,
      icon: MapPin,
      color: 'text-gray-500',
      bg: 'bg-gray-500/10',
    },
    {
      label: 'Popular Countries',
      value: stats.popular,
      icon: Users,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      label: 'Supported Countries',
      value: stats.supported,
      icon: Building2,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
    {
      label: 'Total Jobs',
      value: stats.total_jobs,
      icon: Activity,
      color: 'text-rose-500',
      bg: 'bg-rose-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Card
            key={card.label}
            className="group overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <CardContent className="p-4 sm:p-5">
              {/* Icon + Label */}
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.bg}`}
                >
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>

                <span className="min-w-0 truncate text-[11px] font-semibold leading-4 text-muted-foreground sm:text-xs">
                  {card.label}
                </span>
              </div>

              {/* Value */}
              <div className="mt-4 flex items-end justify-between gap-2">
                <span className="text-2xl font-black tracking-tight sm:text-3xl">
                  {card.value.toLocaleString()}
                </span>

                <div
                  className={`hidden h-1.5 w-1.5 shrink-0 rounded-full ${card.bg.replace(
                    '/10',
                    '',
                  )} sm:block`}
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}