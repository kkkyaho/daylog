import Link from 'next/link';
import { Suspense } from 'react';
import { CookingPot, LogOut, Sprout } from 'lucide-react';
import { signOut } from '@/app/actions/auth';
import { Navigation } from './navigation';
export function AppShell({ email, children }: { email: string; children: React.ReactNode }) {
  return <div className="app-shell kitchen-shell"><a className="skip-link" href="#main">본문으로 이동</a>
    <aside className="sidebar">
      <Link className="brand kitchen-brand" href="/recipes"><span className="brand-mark"><CookingPot size={24} /></span><span>daylog<small>나만의 레시피 노트</small></span></Link>
      <Suspense fallback={<p>메뉴 불러오는 중…</p>}><Navigation /></Suspense>
      <div className="kitchen-sidebar-note"><Sprout size={24} /><p>다시 만들고 싶은 맛을<br />차곡차곡 모아두세요.</p><small>COLLECT. COOK. ENJOY.</small></div>
      <div className="account"><span className="avatar">나</span><div><strong>나의 주방</strong><span className="email" title={email}>{email}</span></div><form action={signOut}><button className="icon-button" aria-label="로그아웃"><LogOut size={18} /></button></form></div>
    </aside>
    <main id="main" className="main-content">{children}</main>
  </div>;
}
