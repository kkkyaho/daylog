import Link from 'next/link';
import { CookingPot } from 'lucide-react';
export const dynamic = 'force-dynamic';
export default function AuthLayout({ children }: { children: React.ReactNode }) { return <main className="auth-page"><Link className="brand" href="/"><span className="brand-mark"><CookingPot size={24} /></span>daylog kitchen</Link><div className="auth-card">{children}</div><p className="auth-footnote">다시 만들고 싶은 맛, 나만의 레시피 노트.</p></main>; }
