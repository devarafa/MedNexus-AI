import { httpError, cleanText, clip } from '../utils.js';

const RXNORM = 'https://rxnav.nlm.nih.gov/REST/rxcui.json';
const OPENFDA = 'https://api.fda.gov/drug/label.json';

async function getJson(url, publicMessage) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw httpError(`Medical label request failed (${res.status})`, 502, publicMessage);
  }
  return res.json();
}

async function findRxCui(name) {
  try {
    const url = `${RXNORM}?${new URLSearchParams({ name, search: '2' })}`;
    const data = await getJson(url, 'The medication name service is unavailable right now.');
    return cleanText(data?.idGroup?.rxnormId?.[0] ?? '').slice(0, 20);
  } catch {
    // RxNorm is a helpful identifier, not a requirement for label retrieval.
    return '';
  }
}

const first = (value, n = 200) => {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw ? clip(cleanText(String(raw)), n) : '';
};

const many = (value, n = 200, limit = 4) =>
  Array.isArray(value)
    ? clip(cleanText(value.slice(0, limit).map((v) => String(v)).join(', ')), n)
    : '';

const section = (value, n = 900) =>
  Array.isArray(value) ? clip(cleanText(value.join(' ')), n) : '';

function normalize(item, rxnormId) {
  const fda = item.openfda ?? {};
  const generic = first(fda.generic_name, 200);
  const brand = first(fda.brand_name, 200);
  const title = brand || generic || first(fda.substance_name, 200) || 'Medication label';
  const rxcui = first(fda.rxcui, 20) || rxnormId;

  const id = clip(cleanText(item.id || item.set_id || title), 120);
  const text = clip(
    [item.indications_and_usage, item.dosage_and_administration, item.warnings, item.adverse_reactions, item.description]
      .flatMap((value) => (Array.isArray(value) ? value : value ? [value] : []))
      .map((value) => cleanText(value))
      .filter(Boolean)
      .join(' '),
    4000,
  );

  return {
    id,
    title,
    generic,
    brand,
    substance: many(fda.substance_name, 240, 4),
    manufacturer: many(fda.manufacturer_name, 200, 2),
    route: many(fda.route, 120, 3),
    productType: many(fda.product_type, 140, 2),
    ndc: many(fda.product_ndc, 140, 3),
    rxcui,
    effectiveDate: first(item.effective_time, 20),
    indications: section(item.indications_and_usage, 900),
    dosage: section(item.dosage_and_administration, 900),
    warnings: section(item.warnings, 750),
    adverseReactions: section(item.adverse_reactions, 600),
    description: section(item.description, 600),
    text,
    link: `https://api.fda.gov/drug/label.json?search=id:%22${encodeURIComponent(id)}%22`,
    source: 'openFDA drug label',
  };
}

export async function searchDrugs({ query }) {
  const name = cleanText(query ?? '').slice(0, 100);
  if (!name) throw httpError('Missing medication name', 400, 'Please enter a medication name.');

  const escaped = name.replace(/[\\"]/g, '\\$&');
  const search = [
    `openfda.generic_name:"${escaped}"`,
    `openfda.brand_name:"${escaped}"`,
    `openfda.substance_name:"${escaped}"`,
  ].join(' OR ');

  const [rxnormId, data] = await Promise.all([
    findRxCui(name),
    getJson(`${OPENFDA}?${new URLSearchParams({ search, limit: '18' })}`, 'The medication label service is unavailable right now.'),
  ]);

  if (!data) {
    return { query: name, rxnormId, total: 0, results: [] };
  }

  const results = (data.results ?? []).map((item) => normalize(item, rxnormId));
  return {
    query: name,
    rxnormId,
    total: Number(data.meta?.results?.total ?? results.length) || results.length,
    results,
  };
}
