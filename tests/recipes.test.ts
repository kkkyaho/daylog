import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recipeFromForm, recipeSchema } from '../src/lib/recipes';

const draft = { title: '된장국', source_url: null, source_type: 'manual', servings: '2인분', prep_minutes: null, cook_minutes: null, ingredients: ['된장 1큰술'], steps: ['끓인다'], tips: '', tags: [], analysis_status: 'manual' };
test('GPT 검토 링크에서 URL과 시간의 null 값을 반복 검증해도 유지한다', () => {
  const parsed = recipeSchema.parse(draft);
  assert.deepEqual(recipeSchema.parse(parsed), parsed);
  assert.equal(parsed.source_url, null);
  assert.equal(parsed.prep_minutes, null);
});
test('빈 시간은 미입력으로 저장하고 명시한 0분은 보존한다', () => {
  const form = new FormData();
  form.set('title', '샐러드');
  form.set('prep_minutes', '');
  form.set('cook_minutes', '0');
  const parsed = recipeFromForm(form);
  assert.equal(parsed.prep_minutes, null);
  assert.equal(parsed.cook_minutes, 0);
  assert.equal(parsed.source_url, null);
});
test('레시피에 음수 시간과 실행 가능한 출처 URL을 허용하지 않는다', () => {
  assert.equal(recipeSchema.safeParse({ ...draft, cook_minutes: -1 }).success, false);
  assert.equal(recipeSchema.safeParse({ ...draft, source_url: 'javascript:alert(1)' }).success, false);
});
