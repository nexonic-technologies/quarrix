import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPage } from '../src/main/html';

const PAGE = `<html><head><title>Mill &amp; Co</title><meta name="description" content="Bakery"></head><body>
<nav><a href="/x">Menu</a></nav><main><ul><li class="card">One <a HREF="/biz/1?a=1&amp;b=2">First</a><li class="card">Two <a href="https://b.example">Second</a></ul>
<div><div>inner</div></div><script type="application/ld+json">{"@type":"Bakery"}</script></main></body></html>`;

test('finds elements, texts and attributes like before', () => {
  const $ = readPage(PAGE);
  assert.equal($('title').first().text(), 'Mill & Co');
  assert.equal($('meta[name="description"]').attr('content'), 'Bakery');
  assert.equal($('a[href^="/biz/"]').attr('href'), '/biz/1?a=1&b=2');
  assert.equal($('a').attr('missing'), undefined);
  assert.equal($('h1').attr('href'), undefined);
  assert.deepEqual($('li.card').map((_, li) => $(li).find('a').text()).get(), ['First', 'Second']);
  assert.deepEqual($('a').map((i) => (i === 1 ? null : i)).get(), [0, 2]);
  assert.equal($('a[href]').filter((_, a) => /^https/.test($(a).attr('href')!)).first().text(), 'Second');
  assert.equal($('li, .card').length, 2); // each element once
  assert.equal($('main div').find('div').length, 1); // never the starting element itself
  assert.equal(JSON.parse($('script[type="application/ld+json"]').text())['@type'], 'Bakery');
});

test('each stops at false, remove takes elements out of the page', () => {
  const $ = readPage(PAGE);
  let seen = 0;
  $('a').each(() => { seen++; return seen < 2; });
  assert.equal(seen, 2);
  $('script,nav').remove();
  assert.doesNotMatch($('body').text(), /Menu|Bakery/);
});

test('reads feeds: CDATA, entities and link texts', () => {
  const $ = readPage('<?xml version="1.0"?><rss><item><title><![CDATA[A & B: Web <b>dev</b>]]></title><link>https://a.example/?q=1&amp;b=2</link><pubDate>Mon</pubDate></item></rss>', { xmlMode: true });
  assert.equal($('item').find('title').text(), 'A & B: Web <b>dev</b>');
  assert.equal($('item').find('link').text(), 'https://a.example/?q=1&b=2');
  assert.equal($('item').find('pubDate').text(), 'Mon');
});

test('empty and broken input gives nothing instead of an error', () => {
  for (const x of ['', 'plain text', '<p>open', undefined as unknown as string]) assert.equal(readPage(x)('a[href]').length, 0);
});
