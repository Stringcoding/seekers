'use client';

import { useEffect, useState } from 'react';
import { Loader2, History } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getChangeLog } from '@/lib/actions/admin/seo/get-change-log';
import type { SeoChangeLogEntry } from '@/types/seo';

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  update: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  delete: 'bg-destructive/10 text-destructive border-destructive/20',
  restore: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  run: 'bg-muted/20 text-muted-foreground border-border/40',
};

export default function SeoChangeLogPage() {
  const [entries, setEntries] = useState<SeoChangeLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await getChangeLog(200);
      setEntries(data);
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Change Log
        </h1>
        <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
          Every SEO change recorded with timestamp and admin
        </p>
      </div>

      <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        {entries.length === 0 ? (
          <div className="p-16 text-center">
            <History className="h-10 w-10 text-muted-foreground/40 mx-auto" />
            <p className="mt-3 font-bold">No changes yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Changes to SEO settings and overrides will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/40 bg-muted/30 text-xs font-semibold text-muted-foreground">
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">When</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Entity</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Action</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">Summary</th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(entry.changed_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono">
                      {entry.entity}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-[10px] border ${ACTION_COLORS[entry.action]}`}>
                        {entry.action}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs max-w-md truncate">
                      {entry.summary || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                      {entry.changed_by?.slice(0, 8) ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
