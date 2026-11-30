import { httpError, cleanText, clip } from '../utils.js';

const BASE = 'https://clinicaltrials.gov/api/v2/studies';
const STATUSES = new Set(['RECRUITING', 'NOT_YET_RECRUITING', 'ACTIVE_NOT_RECRUITING', 'COMPLETED']);

async function getJson(url, publicMessage) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (res.status === 404) throw httpError('Clinical trial not found', 404, publicMessage);
  if (!res.ok) {
    throw httpError(`ClinicalTrials.gov request failed (${res.status})`, 502, 'The clinical trial service is unavailable right now. Please try again.');
  }
  return res.json();
}

const first = (value, n = 240) =>
  Array.isArray(value) && value.length ? clip(cleanText(String(value[0])), n) : '';

const joined = (value, n = 240) =>
  Array.isArray(value) ? clip(cleanText(value.map((v) => String(v)).join(', ')), n) : '';

function normalize(study) {
  const p = study?.protocolSection ?? {};
  const id = cleanText(p.identificationModule?.nctId ?? '').toUpperCase();
  const locations = (p.contactsLocationsModule?.locations ?? [])
    .slice(0, 4)
    .map((l) => [l.city, l.state, l.country].filter(Boolean).join(', '))
    .filter(Boolean);

  const PHASE_LABELS = {
    EARLY_PHASE1: 'Early phase 1',
    PHASE1: 'Phase 1',
    PHASE2: 'Phase 2',
    PHASE3: 'Phase 3',
    PHASE4: 'Phase 4',
  };
  const phases = (p.designModule?.phases ?? [])
    .map((phase) => PHASE_LABELS[String(phase)] ?? '')
    .filter(Boolean);

  const fullSummary = cleanText(p.descriptionModule?.briefSummary ?? '');

  return {
    id,
    title: clip(cleanText(p.identificationModule?.briefTitle || p.identificationModule?.officialTitle || ''), 240),
    status: String(p.statusModule?.overallStatus ?? '')
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    sponsor: first(p.sponsorCollaboratorsModule?.leadSponsor?.name ? [p.sponsorCollaboratorsModule.leadSponsor.name] : [], 160),
    phases: phases.slice(0, 4),
    locations,
    enrollment: p.designModule?.enrollmentInfo?.count ? String(p.designModule.enrollmentInfo.count) : '',
    studyType: first(p.designModule?.studyType ? [p.designModule.studyType] : [], 60),
    updated: cleanText(p.statusModule?.lastUpdatePostDateStruct?.date ?? ''),
    summary: clip(fullSummary, 700),
    text: clip(fullSummary, 4000),
    link: `https://clinicaltrials.gov/study/${id}`,
    source: 'ClinicalTrials.gov',
  };
}

export async function searchTrials({ condition, status = 'ALL' }) {
  const query = cleanText(condition ?? '').slice(0, 100);
  if (!query) throw httpError('Missing condition', 400, 'Please enter a condition or topic.');

  const params = new URLSearchParams({ 'query.cond': query, pageSize: '18', format: 'json' });
  if (STATUSES.has(status)) params.set('filter.overallStatus', status);

  const data = await getJson(`${BASE}?${params}`, 'No trial service answered for that search.');
  const results = (data.studies ?? []).map(normalize).filter((t) => t.id && t.title);
  return { query, status, total: Number(data.totalCount ?? results.length) || results.length, results };
}

export async function getTrial(id) {
  const cleanId = cleanText(id ?? '').toUpperCase();
  if (!/^NCT\d{8}$/.test(cleanId)) throw httpError('Invalid trial id', 400, 'That trial record could not be found.');

  const data = await getJson(`${BASE}/${cleanId}?format=json`, 'No trial was found for that ID.');
  const trial = normalize(data.study ?? data);
  if (!trial.id || !trial.title) throw httpError('Trial has no details', 404, 'No trial was found for that ID.');
  return trial;
}
