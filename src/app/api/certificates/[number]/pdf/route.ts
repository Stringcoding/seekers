// app/api/certificates/[number]/pdf/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  req: NextRequest,
  { params }: { params: { number: string } }
) {
  const { number } = params;
  const supabase = await createClient();

  // Fetch certificate data
  const { data, error } = await supabase
    .from('academy_certificates')
    .select('*, profiles:user_id(*), courses:course_id(*)')
    .eq('certificate_number', number)
    .single();

  if (error || !data) {
    return new NextResponse('Certificate not found', { status: 404 });
  }

  // Generate PDF using a library like @react-pdf/renderer or puppeteer
  // ...

  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=certificate-${number}.pdf`,
    },
  });
}