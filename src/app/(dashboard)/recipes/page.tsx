import Link from 'next/link';
import { BookOpen, ArrowUpRight, Search, CookingPot, Leaf, Utensils } from 'lucide-react';
import { requireUser } from '@/lib/supabase/server';
import type { Recipe } from '@/lib/recipes';
import { RecipeEditor } from '@/components/recipe-editor';
import { RecipeList } from '@/components/recipe-list';
import { readReviewToken } from '@/lib/recipe-import';

type Search = { q?: string; new?: string; draft?: string; source?: string; tag?: string; sort?: string; page?: string };
export default async function RecipesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { client, user } = await requireUser();
  const search = await searchParams;
  const q = (search.q || '').trim().slice(0, 80);
  const tag = (search.tag || '').trim().slice(0, 40);
  const source = ['video', 'webpage', 'manual'].includes(search.source || '') ? search.source! : '';
  const sort = search.sort === 'title' ? 'title' : 'recent';
  const page = Math.min(10000, Math.max(1, Number.parseInt(search.page || '1', 10) || 1));
  const size = 24;
  const importedDraft = readReviewToken(search.draft);
  let query = client.from('recipes').select('*', { count: 'exact' }).eq('user_id', user.id);
  if (q) query = query.ilike('title', '%' + q.replace(/[%_\\]/g, '') + '%');
  if (tag) query = query.contains('tags', [tag]);
  if (source) query = query.eq('source_type', source);
  query = query.order(sort === 'title' ? 'title' : 'updated_at', { ascending: sort === 'title' }).order('id').range((page - 1) * size, page * size - 1);
  const [{ data, error, count }, totalResult] = await Promise.all([
    query,
    client.from('recipes').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
  ]);
  if (error || totalResult.error) throw new Error('레시피를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
  const recipes = (data || []) as Recipe[];
  const tags = [...new Set(recipes.flatMap(recipe => recipe.tags))].slice(0, 12);
  function href(overrides: Record<string, string>) {
    const params = new URLSearchParams({ ...(q ? {q} : {}), ...(tag ? {tag} : {}), ...(source ? {source} : {}), sort, ...overrides });
    for (const [key,value] of [...params]) if (!value) params.delete(key);
    return '/recipes?' + params.toString();
  }
  const title = source === 'video' ? '영상에서 모은 요리' : source === 'webpage' ? '웹에서 모은 요리' : source === 'manual' ? '직접 쓴 레시피' : '나의 레시피북';
  return <div className="cookbook">
    <header className="cookbook-top"><span><BookOpen size={17} /> MY RECIPE COLLECTION</span><Link href="/recipes?new=1#recipe-editor">새로운 맛 기록하기 <ArrowUpRight size={16} /></Link></header>
    <section className="kitchen-hero">
      <div><span className="eyebrow">A LITTLE INSPIRATION, EVERY DAY</span><h1>좋아하는 맛을 모아,<br /><em>오늘의 한 끼로.</em></h1><p>스쳐 지나간 요리 영상도, 나만의 손맛도.<br />다시 꺼내 보고 싶은 레시피를 한곳에 모으세요.</p><a href="#recipe-editor" className="button primary">레시피 기록하기 <ArrowUpRight size={17} /></a></div>
      <div className="kitchen-still" aria-hidden="true"><span className="still-label">FROM YOUR KITCHEN</span><div className="kitchen-plate"><Leaf size={66} strokeWidth={1.2} /><span>made with<br /><b>love.</b></span></div><Utensils className="still-utensils" size={105} strokeWidth={1} /><span className="still-caption">작은 레시피가 쌓여, 나만의 식탁이 됩니다.</span></div>
    </section>
    <section id="recipe-editor" className="recipe-entry"><div><CookingPot size={23} /><div><h2>새로운 레시피를 발견했나요?</h2><p>링크로 가져오거나 직접 기록해 보세요.</p></div></div><RecipeEditor key={search.draft || search.new || 'closed'} initialDraft={importedDraft || undefined} initialOpen={search.new === '1' || Boolean(importedDraft)} /></section>
    {search.draft && !importedDraft && <p className="error-message" role="alert">가져오기 링크가 만료되었거나 올바르지 않습니다. GPT에서 새 검토 링크를 요청해 주세요.</p>}
    <section className="cookbook-library" aria-labelledby="library-heading">
      <div className="library-heading"><div><span className="eyebrow">SAVED FOR A GOOD MEAL</span><h2 id="library-heading">{title}</h2></div><span className="library-count">내 레시피 <strong>{totalResult.count || 0}</strong></span></div>
      <form key={[q, tag, source, sort].join("|")} className="cookbook-filters" action="/recipes"><label className="cookbook-search"><Search size={19} /><input name="q" defaultValue={q} aria-label="레시피 제목 검색" placeholder="어떤 요리를 찾으세요?" maxLength={80} /></label><label className="tag-search"><span className="sr-only">태그 검색</span><input name="tag" defaultValue={tag} placeholder="태그 입력" maxLength={40} /></label><input type="hidden" name="source" value={source} /><label><span className="sr-only">정렬</span><select name="sort" defaultValue={sort}><option value="recent">최근 수정순</option><option value="title">이름순</option></select></label><button className="button primary">찾기</button></form>
      <div className="cookbook-tags"><Link href={href({tag:'',page:''})} className={!tag ? 'selected' : ''}>전체 태그</Link>{[...new Set([...(tag ? [tag] : []), ...tags])].map(value => <Link key={value} className={tag === value ? 'selected' : ''} href={href({tag:value,page:''})}>#{value}</Link>)}</div>
      <div className="results-caption"><span>{q || tag ? '검색 결과' : '보관한 레시피'} {count || 0}개</span>{(q || tag || source) && <Link href="/recipes">필터 초기화</Link>}</div>
      <RecipeList recipes={recipes} filtered={Boolean(q || tag || source)} />
      {(count || 0) > size || page > 1 ? <nav className="pagination" aria-label="레시피 페이지">{page > 1 ? <Link className="button secondary" href={href({page:String(page-1)})}>이전</Link> : <span />}<span>{page} / {Math.max(1, Math.ceil((count || 0) / size))}</span>{page * size < (count || 0) ? <Link className="button secondary" href={href({page:String(page+1)})}>다음</Link> : <span />}</nav> : null}
    </section>
    <footer className="kitchen-footer">DAYLOG KITCHEN <span>잘 먹고, 잘 기록하는 일상.</span></footer>
  </div>;
}
