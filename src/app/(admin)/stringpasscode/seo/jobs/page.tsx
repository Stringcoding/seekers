'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Loader2,
  Briefcase,
  ExternalLink,
  Edit,
  BadgeCheck,
  AlertCircle,
  Filter,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';
import {
  getJobsForSeoAdmin,
  type JobSeoRow,
} from '@/lib/actions/admin/seo/get-jobs-for-seo-admin';

export default function JobsSeoListPage() {
  const [rows, setRows] = useState<JobSeoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('published');
  const [overrideFilter, setOverrideFilter] = useState<'all' | 'yes' | 'no'>('all');

  // ----------------------------------------------------------
  // Load
  // ----------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    (async () => {
      const data = await getJobsForSeoAdmin({
        status: statusFilter,
        hasOverride: overrideFilter,
        search: search || undefined,
      });
      if (!cancelled) {
        setRows(data);
        setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [search, statusFilter, overrideFilter]);

  // ----------------------------------------------------------
  // Derived stats
  // ----------------------------------------------------------
  const stats = useMemo(() => {
    let withOverride = 0;
    let expiringSoon = 0;
    let expired = 0;

    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    rows.forEach((r) => {
      if (r.has_override) withOverride++;
      if (r.expires_at) {
        const t = new Date(r.expires_at).getTime();
        if (t < now) expired++;
        else if (t - now < sevenDaysMs) expiringSoon++;
      }
    });

    return {
      total: rows.length,
      withOverride,
      withoutOverride: rows.length - withOverride,
      expiringSoon,
      expired,
    };
  }, [rows]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Jobs SEO
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
            Optimize metadata for each job page
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total"
          value={stats.total}
          icon={<Briefcase className="h-4 w-4" />}
        />
        <StatCard
          label="With Override"
          value={stats.withOverride}
          icon={<BadgeCheck className="h-4 w-4" />}
          tone="emerald"
        />
        <StatCard
          label="No Override"
          value={stats.withoutOverride}
          icon={<AlertCircle className="h-4 w-4" />}
          tone="amber"
        />
        <StatCard
          label="Expiring / Expired"
          value={`${stats.expiringSoon} / ${stats.expired}`}
          icon={<Clock className="h-4 w-4" />}
          tone={stats.expired > 0 ? 'rose' : 'default'}
        />
      </div>

      {/* Filters */}
      <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title or slug..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 bg-background/50 border-border/60 rounded-xl"
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(v) =>
              setStatusFilter(v as 'all' | 'published' | 'draft' | 'archived')
            }
          >
            <SelectTrigger className="h-11 w-full sm:w-40 rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
              <SelectItem value="all">All Status</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={overrideFilter}
            onValueChange={(v) => setOverrideFilter(v as 'all' | 'yes' | 'no')}
          >
            <SelectTrigger className="h-11 w-full sm:w-44 rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
              <SelectItem value="all">All Jobs</SelectItem>
              <SelectItem value="yes">Has Override</SelectItem>
              <SelectItem value="no">No Override</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
        {loading ? (
          <div className="p-20 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-16 text-center">
            <Briefcase className="h-10 w-10 text-muted-foreground/40 mx-auto" />
            <p className="mt-3 font-bold">No jobs found</p>
            <p className="text-xs text-muted-foreground mt-1">
              Try adjusting your filters or search criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/40 bg-muted/30 text-xs font-semibold text-muted-foreground">
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Job
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Slug
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    SEO Status
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Posted
                  </th>
                  <th className="px-4 py-3.5 text-right uppercase tracking-wider text-[10px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="min-w-0 max-w-xs">
                        <p className="truncate text-xs font-bold">
                          {row.title}
                        </p>
                        {row.company_name && (
                          <p className="truncate text-[11px] text-muted-foreground">
                            {row.company_name}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-[11px] font-mono text-muted-foreground">
                        /jobs/{row.slug}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      {row.has_override ? (
                        <Badge className="text-[10px] border bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          <BadgeCheck className="h-3 w-3 mr-1" />
                          Override
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">
                          Inherits
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(row.posted_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Link href={`/jobs/${row.slug}`} target="_blank">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                            title="View live"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/admin/seo/jobs/${row.id}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                            title="Edit SEO"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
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

// ============================================================
// StatCard
// ============================================================

function StatCard({
  label,
  value,
  icon,
  tone = 'default',
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  tone?: 'default' | 'emerald' | 'amber' | 'rose';
}) {
  const toneClasses = {
    default: 'text-muted-foreground',
    emerald: 'text-emerald-500',
    amber: 'text-amber-500',
    rose: 'text-destructive',
  };

  return (
    <Card className="p-4 bg-card/60 backdrop-blur-2xl border border-border/40 rounded-2xl shadow-xl">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground">
          {label}
        </span>
        <span className={toneClasses[tone]}>{icon}</span>
      </div>
      <div className="mt-3 text-xl font-extrabold">{value}</div>
    </Card>
  );
}
