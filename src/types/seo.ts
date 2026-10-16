// src/types/seo.ts
//
// Types for the SEO Management Center tables.

export interface SeoSettings {
  id: string;
  singleton_key: 'global';
  site_title: string | null;
  title_template: string | null;
  site_description: string | null;
  canonical_domain: string | null;
  default_og_image: string | null;
  twitter_handle: string | null;
  organization_name: string | null;
  organization_logo: string | null;
  default_robots: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
}

export type SeoPageType = 'static' | 'jobs' | 'academy' | 'blog' | 'company' | 'other';

export interface SeoPageOverride {
  id: string;
  path: string;
  page_type: SeoPageType;
  title: string | null;
  description: string | null;
  canonical: string | null;
  robots_index: boolean;
  robots_follow: boolean;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  primary_keyword: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  deleted_at: string | null;
}

export interface SeoRedirect {
  id: string;
  source_path: string;
  destination_path: string;
  status_code: 301 | 302 | 307 | 308;
  is_active: boolean;
  hits: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  deleted_at: string | null;
}

export interface SeoChangeLogEntry {
  id: string;
  entity: 'settings' | 'page_override' | 'redirect' | 'audit';
  entity_id: string | null;
  action: 'create' | 'update' | 'delete' | 'restore' | 'run';
  summary: string | null;
  previous_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  changed_by: string | null;
  changed_at: string;
}

export interface SeoAuditResult {
  id: string;
  run_at: string;
  category: 'metadata' | 'technical' | 'content';
  severity: 'critical' | 'high' | 'medium' | 'low';
  issue: string;
  path: string | null;
  details: Record<string, unknown> | null;
  resolved: boolean;
  resolved_at: string | null;
  resolved_by: string | null;
}

export interface ResolvedMetadata {
  title: string | null;
  description: string | null;
  canonical: string | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  source: {
    title: 'override' | 'content' | 'global' | 'hardcoded';
    description: 'override' | 'content' | 'global' | 'hardcoded';
    canonical: 'override' | 'computed';
    robots: 'hardcoded' | 'override' | 'global';
  };
}
