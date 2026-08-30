// components/admin/countries/country-stats.tsx

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, CheckCircle, MapPin, Users, Building2, Activity, Loader2 } from 'lucide-react';
import { getCountryStats, type CountryStats } from '@/lib/actions/admin/countries/get-country-stats';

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
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="border-border/50">
            <CardContent className="p-4">
              <div className="h-16 animate-pulse bg-muted rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Card className="border-border/50">
        <CardContent className="p-6 text-center text-muted-foreground">
          {error || 'Unable to load statistics'}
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
    <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => (
        <Card key={card.label} className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className={`rounded-lg p-1.5 ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {card.label}
              </span>
            </div>
            <div className="mt-2 text-2xl font-black">
              {card.value.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}