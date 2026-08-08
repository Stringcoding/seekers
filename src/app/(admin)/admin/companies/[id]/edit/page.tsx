// app/(admin)/admin/companies/[id]/edit/page.tsx

import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CompanyEditForm } from '@/components/admin/companies/company-edit-form';
import { createClient } from '@/lib/supabase/server';

// ============================================
// METADATA - Dynamic based on company name
// ============================================

interface EditCompanyPageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: EditCompanyPageProps): Promise<Metadata> {
  const supabase = await createClient(); // ✅ FIX: Added await
  
  try {
    const { data } = await supabase
      .from('companies')
      .select('name')
      .eq('id', params.id)
      .single();

    return {
      title: `Edit ${data?.name || 'Company'} | Admin Dashboard`,
      description: `Edit ${data?.name || 'company'} details, verification status, and brand metadata.`,
    };
  } catch {
    return {
      title: 'Edit Company | Admin Dashboard',
      description: 'Edit company details, verification status, and brand metadata.',
    };
  }
}

// ============================================
// PAGE COMPONENT
// ============================================

export default async function EditCompanyPage({ params }: EditCompanyPageProps) {
  const supabase = await createClient(); // ✅ FIX: Added await
  
  // Verify company exists before rendering
  const { data, error } = await supabase
    .from('companies')
    .select('id, name')
    .eq('id', params.id)
    .single();

  // If company not found, return 404
  if (error || !data) {
    notFound();
  }

  return <CompanyEditForm companyId={params.id} />;
}