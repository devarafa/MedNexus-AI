import { BookOpen, Library, HeartPulse, FlaskConical, Pill } from 'lucide-react';

// Search is the central engine. Every source below also has its own tool page.
export const CATEGORIES = [
  { id: 'terms', label: 'Medical Terms', icon: BookOpen, placeholder: 'Search medical terminology, e.g. hypertension' },
  { id: 'research', label: 'Medical Research', icon: Library, placeholder: 'Search medical research, e.g. artificial intelligence in medicine' },
  { id: 'health', label: 'General Health Information', icon: HeartPulse, placeholder: 'Search health topics, e.g. sleep' },
  { id: 'trials', label: 'Clinical Trials', icon: FlaskConical, placeholder: 'Search clinical trials, e.g. hypertension' },
  { id: 'drugs', label: 'Medication Labels', icon: Pill, placeholder: 'Search medication labels, e.g. lisinopril' },
];

export const SEARCH_CATEGORIES = CATEGORIES;

// Quick starting points shown inside the search card. Each list follows the
// selected mode, so the suggestions stay relevant to the source being searched.
export const SUGGESTIONS = {
  terms: [
    { q: 'Hypertension', label: 'Hypertension' },
    { q: 'Diabetes', label: 'Diabetes' },
    { q: 'Asthma', label: 'Asthma' },
  ],
  research: [
    { q: 'Artificial intelligence in medicine', label: 'Artificial intelligence in medicine' },
    { q: 'Medical imaging', label: 'Medical imaging' },
    { q: 'Clinical trials', label: 'Clinical trials' },
  ],
  health: [
    { q: 'Sleep', label: 'Sleep' },
    { q: 'Nutrition', label: 'Nutrition' },
    { q: 'Physical activity', label: 'Physical activity' },
  ],
  trials: [
    { q: 'hypertension', label: 'Hypertension' },
    { q: 'diabetes', label: 'Diabetes' },
    { q: 'asthma', label: 'Asthma' },
  ],
  drugs: [
    { q: 'lisinopril', label: 'lisinopril' },
    { q: 'metformin', label: 'metformin' },
    { q: 'atorvastatin', label: 'atorvastatin' },
  ],
};
