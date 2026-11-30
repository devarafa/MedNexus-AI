import { useCallback, useState } from 'react';

const KEY = 'mednexus.deck';
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

// Flashcards live in this browser only (localStorage). `known` powers the progress bar.
export default function useDeck() {
  const [cards, setCards] = useState(read);
  const commit = (next) => {
    setCards(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const has = useCallback((id) => read().some((c) => c.id === id), []);
  const add = (card) => { const cur = read(); if (!cur.some((c) => c.id === card.id)) commit([...cur, { known: false, ...card }]); };
  const addMany = (list) => { const cur = read(); commit([...cur, ...list.filter((n) => !cur.some((c) => c.id === n.id)).map((c) => ({ known: false, ...c }))]); };
  const remove = (id) => commit(read().filter((c) => c.id !== id));
  const mark = (id, known) => commit(read().map((c) => (c.id === id ? { ...c, known } : c)));
  const reset = () => commit(read().map((c) => ({ ...c, known: false })));
  return { cards, has, add, addMany, remove, mark, reset };
}
