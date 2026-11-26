import { AuthForm } from '@/components/auth-form';
import { isConfigured } from '@/lib/supabase/config';
import { redirect } from 'next/navigation';
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) { if (!isConfigured()) redirect('/setup'); const params = await searchParams; return <><span className="eyebrow">WELCOME TO YOUR KITCHEN</span><h1>나의 레시피북을 열어요.</h1><p className="muted">이메일로 로그인하고 모아둔 요리를 만나보세요.</p><AuthForm mode="login" initialError={Boolean(params.error)} /></>; }
