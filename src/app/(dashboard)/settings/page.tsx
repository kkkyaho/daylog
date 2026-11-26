import Link from 'next/link';
import { requireUser } from '@/lib/supabase/server';
import { signOut } from '@/app/actions/auth';
export default async function Settings() {
  const { user } = await requireUser();
  return <><header className="page-header"><div><span className="eyebrow">YOUR KITCHEN</span><h1>계정 · 이용 안내</h1><p>나의 레시피 노트를 편하게 사용하세요.</p></div></header>
    <section className="settings-card account-settings"><h2>내 계정</h2><dl><div><dt>이메일</dt><dd>{user.email}</dd></div></dl><form action={signOut}><button className="button secondary">로그아웃</button></form></section>
    <section className="settings-card"><h2>레시피를 모으는 세 가지 방법</h2><ol className="kitchen-help"><li>요리 글이나 영상 링크를 붙여넣고, 가져온 내용을 확인해 저장하세요.</li><li>직접 만든 요리는 재료와 조리 순서를 작성해 보관하세요.</li><li>연결해 둔 GPT에서 받은 레시피 검토 링크를 열어 저장할 수도 있어요.</li></ol><p className="muted">영상 자막이나 본문을 가져오지 못하면 내용을 직접 보완해야 합니다. 재료 체크는 현재 화면에서만 유지됩니다.</p><Link href="/recipes?new=1" className="button primary">레시피 추가하기</Link></section>
    <details className="settings-card"><summary>이전 Daylog 기록</summary><p className="muted">기존 데이터는 보관되어 있습니다.</p><div className="legacy-links">{[['schedule','일정'],['todos','할 일'],['routines','루틴'],['memos','메모'],['bookmarks','북마크'],['issues','이슈 기록']].map(([path,label]) => <Link key={path} href={'/'+path}>{label}</Link>)}</div></details>
  </>;
}
