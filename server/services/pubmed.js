import { eutils } from './ncbi.js';
import { stripTags } from '../utils.js';

export async function searchResearch(term, retmax = 18) {
  const found = await eutils('esearch.fcgi', { db: 'pubmed', term, retmax, sort: 'relevance' });
  const ids = found.esearchresult?.idlist ?? [];
  if (!ids.length) return [];
  const sum = await eutils('esummary.fcgi', { db: 'pubmed', id: ids.join(',') });
  return ids
    .map((id) => sum.result?.[id])
    .filter(Boolean)
    .map((d) => ({
      id: d.uid,
      title: stripTags(d.title),
      authors: (d.authors ?? []).map((a) => a.name),
      journal: d.fulljournalname || d.source,
      pubdate: d.pubdate,
      types: d.pubtype ?? [],
      link: `https://pubmed.ncbi.nlm.nih.gov/${d.uid}/`,
      source: 'PubMed',
    }));
}

// Abstract availability depends on the publication.
export async function getAbstract(id) {
  const xml = await eutils('efetch.fcgi', { db: 'pubmed', id, retmode: 'xml' });
  return [...xml.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g)].map((m) => stripTags(m[1])).join(' ');
}
