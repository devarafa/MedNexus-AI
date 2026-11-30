import { XMLParser } from 'fast-xml-parser';
import { stripTags, clip, httpError } from '../utils.js';

// MedlinePlus summaries contain more than the parser's default 1,000 entity
// expansions. Raise the limit for this trusted source and keep a bounded cap.
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  processEntities: { maxTotalExpansions: 20_000, maxExpandedLength: 500_000 },
});

// English health topics only (MedlinePlus has no Arabic). Limit: 85 requests/min/IP.
export async function searchHealth(term) {
  const url = new URL('https://wsearch.nlm.nih.gov/ws/query');
  url.searchParams.set('db', 'healthTopics');
  url.searchParams.set('term', term);
  url.searchParams.set('retmax', '18');
  const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw httpError(`MedlinePlus request failed (${res.status})`, 502, 'The medical source is busy right now. Please try again.');
  const xml = (await res.text()).replace(/&lt;\/?span[^&]*?&gt;/g, ''); // remove highlight spans
  let docs;
  try {
    docs = parser.parse(xml)?.nlmSearchResult?.list?.document;
  } catch (e) {
    throw httpError(`MedlinePlus XML parse failed: ${e.message}`, 502, 'The medical source returned unreadable data. Please try again.');
  }
  return [].concat(docs ?? []).map((d) => {
    const c = Object.fromEntries(
      [].concat(d.content ?? []).map((x) => [x['@_name'], stripTags(typeof x === 'object' ? x['#text'] ?? '' : x)]),
    );
    const text = clip(c.FullSummary || c.snippet || '', 2500);
    return { id: d['@_url'], title: c.title, summary: clip(text, 320), text, link: d['@_url'], source: 'MedlinePlus' };
  });
}
