
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    const redirectTo = requestUrl.searchParams.get('redirect_to') || '/dashboard';

    if (code) {
        const supabase = await createClient();
        await supabase.auth.exchangeCodeForSession(code);
    }

    // ✅ Check if user is admin and redirect accordingly
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
            // Check if user has admin role from profiles table
            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single();
            
            // If user is admin, redirect to admin dashboard
            if (profile?.role === 'admin' || profile?.role === 'super_admin') {
                return NextResponse.redirect(new URL('/admin', requestUrl.origin));
            }
        }
    } catch (error) {
        console.error('Error checking admin status:', error);
    }

    // URL to redirect to after sign in process completes
    return NextResponse.redirect(new URL(redirectTo, requestUrl.origin));
}
