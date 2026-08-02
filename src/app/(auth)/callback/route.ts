import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    
    // Support both 'redirect_to' and 'redirect' query parameters for maximum compatibility
    const redirectTo = 
        requestUrl.searchParams.get('redirect_to') || 
        requestUrl.searchParams.get('redirect') || 
        '/dashboard';

    const supabase = await createClient();

    if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
            console.error('Error exchanging code for session:', exchangeError.message);
            return NextResponse.redirect(
                new URL(`/sign-in?error=${encodeURIComponent(exchangeError.message)}`, requestUrl.origin)
            );
        }
    }

    try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (user && !userError) {
            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single();
            
            if (profile?.role === 'admin' || profile?.role === 'super_admin') {
                return NextResponse.redirect(new URL('/admin', requestUrl.origin));
            }
        }
    } catch (error) {
        console.error('Error checking admin status during callback:', error);
    }

    return NextResponse.redirect(new URL(redirectTo, requestUrl.origin));
}