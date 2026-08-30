// components/admin/countries/country-stats.tsx

import { getCountryStats } from '@/lib/actions/admin/countries/get-country-stats';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, MapPin, CheckCircle, Users, Building2, Activity } from 'lucide-react';

export async function CountryStats() {
  const stats = await getCountryStats();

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