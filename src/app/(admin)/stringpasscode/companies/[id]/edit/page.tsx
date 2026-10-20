// src/app/(admin)/admin/companies/[id]/edit/page.tsx

import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CompanyEditForm } from '@/components/admin/companies/company-edit-form';
import { createClient } from '@/lib/supabase/server';

// ============================================
// TYPES
// ============================================

interface EditCompanyPageProps {
  params: Promise<{
    id: string;
  }>;
}

// ============================================
// METADATA
// ============================================

export async function generateMetadata({
  params,
}: EditCompanyPageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('companies')
      .select('name')
      .eq('id', id)
      .single();

    if (error || !data) {
      return {
        title: 'Edit Company | Admin Dashboard',
        description:
          'Edit company details, verification status, and brand metadata.',
      };
    }

    return {
      title: `Edit ${data.name} | Admin Dashboard`,
      description: `Edit ${data.name} details, verification status, and brand metadata.`,
    };
  } catch {
    return {
      title: 'Edit Company | Admin Dashboard',
      description:
        'Edit company details, verification status, and brand metadata.',
    };
  }
}

// ============================================
// PAGE COMPONENT
// ============================================

export default async function EditCompanyPage({
  params,
}: EditCompanyPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  // ============================================
  // VERIFY COMPANY EXISTS
  // ============================================

  const { data: company, error } = await supabase
    .from('companies')
    .select('id, name')
    .eq('id', id)
    .single();

  // ============================================
  // COMPANY NOT FOUND
  // ============================================

  if (error || !company) {
    notFound();
  }

  // ============================================
  // RENDER EDIT FORM
  // ============================================

  return <CompanyEditForm companyId={company.id} />;
}