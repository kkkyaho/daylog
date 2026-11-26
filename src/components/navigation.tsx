'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { BookOpen, Video, Globe, PenLine, Plus, Settings2 } from 'lucide-react';
const collections = [
  { source: '', label: '전체 레시피', icon: BookOpen },
  { source: 'video', label: '영상에서 모은 요리', icon: Video },
  { source: 'webpage', label: '웹에서 모은 요리', icon: Globe },
  { source: 'manual', label: '직접 쓴 레시피', icon: PenLine },
];
export function Navigation() {
  const pathname = usePathname();
  const search = useSearchParams();
  return <nav className="navigation" aria-label="레시피 메뉴">
    <span className="nav-caption">MY COOKBOOK</span>
    {collections.map(({ source, label, icon: Icon }) => <Link key={source} href={source ? '/recipes?source=' + source : '/recipes'} aria-current={pathname === '/recipes' && (search.get('source') || '') === source && !search.has('new') ? 'page' : undefined}><Icon size={19} />{label}</Link>)}
    <Link href="/recipes?new=1" aria-current={search.get('new') === '1' ? 'page' : undefined}><Plus size={19} />레시피 추가</Link>
    <Link href="/settings" aria-current={pathname === '/settings' ? 'page' : undefined}><Settings2 size={19} />계정 · 이용 안내</Link>
  </nav>;
}
