'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Loader2,
  GraduationCap,
  ExternalLink,
  Edit,
  BadgeCheck,
  AlertCircle,
  Filter,
  BookOpen,
  Users,
  DollarSign,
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
import {
  getCoursesForSeoAdmin,
  type CourseSeoRow,
} from '@/lib/actions/admin/seo/get-courses-for-seo-admin';

export default function AcademySeoListPage() {
  const [rows, setRows] = useState<CourseSeoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'published' | 'draft' | 'archived'
  >('published');
  const [overrideFilter, setOverrideFilter] = useState<
    'all' | 'yes' | 'no'
  >('all');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    (async () => {
      const data = await getCoursesForSeoAdmin({
        status: statusFilter,
        hasOverride: overrideFilter,
        search: search || undefined,
      });
      if (!cancelled) {
        setRows(data);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [search, statusFilter, overrideFilter]);

  const stats = useMemo(() => {
    let withOverride = 0;
    let free = 0;
    let paid = 0;

    rows.forEach((r) => {
      if (r.has_override) withOverride++;
      if (r.is_free) free++;
      else paid++;
    });

    return {
      total: rows.length,
      withOverride,
      withoutOverride: rows.length - withOverride,
      free,
      paid,
    };
  }, [rows]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Academy SEO
        </h1>
        <p className="text-muted-foreground text-xs sm:text-sm font-medium mt-1">
          Optimize metadata for Academy courses
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total"
          value={stats.total}
          icon={<GraduationCap className="h-4 w-4" />}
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
          label="Free / Paid"
          value={`${stats.free} / ${stats.paid}`}
          icon={<DollarSign className="h-4 w-4" />}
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
              setStatusFilter(
                v as 'all' | 'published' | 'draft' | 'archived',
              )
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
            onValueChange={(v) =>
              setOverrideFilter(v as 'all' | 'yes' | 'no')
            }
          >
            <SelectTrigger className="h-11 w-full sm:w-44 rounded-xl border-border/60 bg-background/50 text-xs font-semibold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40 bg-card/90 backdrop-blur-2xl">
              <SelectItem value="all">All Courses</SelectItem>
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
            <GraduationCap className="h-10 w-10 text-muted-foreground/40 mx-auto" />
            <p className="mt-3 font-bold">No courses found</p>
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
                    Course
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Slug
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    Meta
                  </th>
                  <th className="px-4 py-3.5 uppercase tracking-wider text-[10px]">
                    SEO Status
                  </th>
                  <th className="px-4 py-3.5 text-right uppercase tracking-wider text-[10px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="min-w-0 max-w-xs">
                        <p className="truncate text-xs font-bold">
                          {row.title}
                        </p>
                        {row.category && (
                          <p className="truncate text-[11px] text-muted-foreground">
                            {row.category}
                            {row.difficulty ? ` · ${row.difficulty}` : ''}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-[11px] font-mono text-muted-foreground">
                        /academy/courses/{row.slug}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <div className="flex flex-col gap-1">
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-3 w-3" />
                          {row.lessons_count} lessons
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {row.enrolled_count} enrolled
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {row.has_override ? (
                        <Badge className="text-[10px] border bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          <BadgeCheck className="h-3 w-3 mr-1" />
                          Override
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] text-muted-foreground"
                        >
                          Inherits
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Link
                          href={`/academy/courses/${row.slug}`}
                          target="_blank"
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                            title="View live"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/admin/seo/academy/${row.id}`}>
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
