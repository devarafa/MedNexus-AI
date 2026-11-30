import { eutils } from './ncbi.js';

export async function searchTerms(term) {
  const found = await eutils('esearch.fcgi', { db: 'mesh', term, retmax: 18 });
  const ids = found.esearchresult?.idlist ?? [];
  if (!ids.length) return [];
  const sum = await eutils('esummary.fcgi', { db: 'mesh', id: ids.join(',') });
  return ids
    .map((id) => {
      const d = sum.result?.[id];
      if (!d) return null;
      const names = d.ds_meshterms ?? [];
      const definition = d.ds_scopenote ?? '';
      return {
        id,
        title: names[0] ?? term,
        synonyms: names.slice(1, 8),
        definition,
        text: definition, // what we send to Gemini as context
        link: `https://www.ncbi.nlm.nih.gov/mesh/${id}`,
        source: 'NCBI MeSH',
      };
    })
    .filter(Boolean);
}
