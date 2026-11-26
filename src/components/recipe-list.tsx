'use client';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { BookOpen, Clock3, CookingPot, ExternalLink, Pencil, Trash2, Users, Video, Globe, PenLine, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { deleteRecipe } from '@/app/actions/recipes';
import type { Recipe } from '@/lib/recipes';
import { RecipeEditor } from './recipe-editor';

function RecipeCard({ recipe, pending, onEdit, onDelete }: { recipe: Recipe; pending: boolean; onEdit: () => void; onDelete: () => void }) {
  const [checked, setChecked] = useState<number[]>([]);
  const Icon = recipe.source_type === 'video' ? Video : recipe.source_type === 'webpage' ? Globe : PenLine;
  const source = recipe.source_type === 'video' ? '영상 레시피' : recipe.source_type === 'webpage' ? '웹 레시피' : '나의 레시피';
  const time = recipe.prep_minutes == null && recipe.cook_minutes == null ? null : (recipe.prep_minutes || 0) + (recipe.cook_minutes || 0);
  return <article className={'cookbook-card source-' + recipe.source_type}>
    <div className="recipe-cover" aria-hidden="true"><span>{recipe.tags[0] || 'MY KITCHEN'}</span><CookingPot size={60} strokeWidth={1} /><span>RECIPE NOTE</span></div>
    <div className="cookbook-card-body"><span className="source-badge"><Icon size={14} />{source}</span><h3>{recipe.title}</h3>
      <div className="cookbook-meta">{time != null && <span><Clock3 size={15} />{recipe.prep_minutes == null || recipe.cook_minutes == null ? '기록된 시간 ' : ''}{time}분</span>}{recipe.servings && <span><Users size={15} />{recipe.servings}</span>}<span>재료 {recipe.ingredients.length}개</span></div>
      <div className="card-tags">{[...new Set(recipe.tags)].slice(0,4).map(tag => <Link key={tag} href={'/recipes?tag=' + encodeURIComponent(tag)}>#{tag}</Link>)}</div>
      <details className="recipe-directions"><summary>레시피 펼쳐보기 <ChevronDown size={17} /></summary><div className="recipe-direction-body">
        <section><div className="ingredient-heading"><h4>재료 준비</h4><span>{checked.length} / {recipe.ingredients.length}</span></div>{recipe.ingredients.length ? <ul className="ingredient-checklist">{recipe.ingredients.map((value,i) => <li key={i}><label><input type="checkbox" checked={checked.includes(i)} onChange={e => setChecked(items => e.target.checked ? [...items,i] : items.filter(item => item !== i))} /><span>{value}</span></label></li>)}</ul> : <p className="muted">재료가 아직 작성되지 않았어요.</p>}</section>
        <section><h4>만드는 순서</h4>{recipe.steps.length ? <ol className="cooking-steps">{recipe.steps.map((value,i) => <li key={i}><span>{String(i+1).padStart(2,'0')}</span><p>{value}</p></li>)}</ol> : <p className="muted">조리 순서를 추가해 주세요.</p>}</section>
        {recipe.tips && <aside className="cookbook-tip"><strong>맛있게 만드는 메모</strong><p>{recipe.tips}</p></aside>}
      </div></details>
      <footer className="cookbook-card-footer">{recipe.source_url ? <a href={recipe.source_url} target="_blank" rel="noopener noreferrer">원문 보기 <ExternalLink size={14} /></a> : <span>나의 주방에서</span>}<div><button className="icon-button" disabled={pending} onClick={onEdit} aria-label={recipe.title+' 수정'}><Pencil size={16} /></button><button className="icon-button danger" disabled={pending} onClick={onDelete} aria-label={recipe.title+' 삭제'}><Trash2 size={16} /></button></div></footer>
    </div>
  </article>;
}
export function RecipeList({ recipes, filtered = false }: { recipes: Recipe[]; filtered?: boolean }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  function remove(recipe: Recipe) {
    if (!window.confirm('이 레시피를 삭제할까요?')) return;
    setError('');
    startTransition(async () => { try { const result = await deleteRecipe(recipe.id); if (!result.ok) setError(result.error); else router.refresh(); } catch { setError('삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.'); } });
  }
  return <div aria-busy={pending}>{error && <p className="error-message" role="alert">{error}</p>}
    {!recipes.length && <div className="cookbook-empty"><BookOpen size={40} strokeWidth={1.2} /><h3>{filtered ? '조건에 맞는 레시피가 없어요' : '첫 번째 레시피를 담아볼까요?'}</h3><p>{filtered ? '다른 제목이나 태그로 찾아보세요.' : '좋아하는 요리의 링크 하나로 나만의 레시피북을 시작하세요.'}</p><Link href={filtered ? '/recipes' : '/recipes?new=1#recipe-editor'} className="button secondary">{filtered ? '전체 레시피 보기' : '레시피 추가하기'}</Link></div>}
    <div className="cookbook-grid">{recipes.map(recipe => editing === recipe.id ? <div className="cookbook-editing" key={recipe.id}><RecipeEditor recipe={recipe} onClose={() => setEditing(null)} /></div> : <RecipeCard key={recipe.id + recipe.updated_at} recipe={recipe} pending={pending} onEdit={() => setEditing(recipe.id)} onDelete={() => remove(recipe)} />)}</div>
  </div>;
}
