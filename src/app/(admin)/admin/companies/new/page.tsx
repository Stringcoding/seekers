// app/(admin)/admin/companies/new/page.tsx

import { Metadata } from 'next';
import { CompanyCreateForm } from '@/components/admin/companies/company-create-form';

// ============================================
// METADATA
// ============================================

export const metadata: Metadata = {
  title: 'Create New Company | Admin Dashboard',
  description: 'Add a new company to the AI Seeker platform. Configure company details, verification status, and brand metadata.',
};

// ============================================
// PAGE COMPONENT
// ============================================

export default function NewCompanyPage() {
  return <CompanyCreateForm />;
}