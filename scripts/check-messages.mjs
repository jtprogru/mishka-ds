import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = locale => JSON.parse(readFileSync(new URL(`../src/messages/${locale}.json`, import.meta.url), 'utf8'));
const keys = read('ru');
for (const locale of ['ru', 'en']) {
  const messages = read(locale);
  assert.deepEqual(Object.keys(messages).sort(), Object.keys(keys).sort(), `${locale}: ключи словаря`);
  for (const [key, text] of Object.entries(messages)) {
    if (key !== 'posts') assert.ok(typeof text === 'string' && text.trim(), `${locale}: ${key}`);
  }
  for (const key of ['homeWithTitle', 'sectionLink']) assert.match(messages[key], /\{title\}/, `${locale}: ${key}`);
  for (const key of ['partPosition', 'pagePosition']) {
    assert.match(messages[key], /\{current\}/, `${locale}: ${key}`);
    assert.match(messages[key], /\{total\}/, `${locale}: ${key}`);
  }
  for (const form of new Intl.PluralRules(locale).resolvedOptions().pluralCategories) {
    assert.match(messages.posts[form], /\{count\}/, `${locale}: posts.${form}`);
  }
  console.log(`  ✓ ${locale}: ${Object.keys(messages).length} ключей и все формы счётчика`);
}
