import { useCallback, useState } from 'react';

const KEY = 'mednexus.history';
const read = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { return []; }
};

// Recent queries live only in this browser tab (sessionStorage), never on a server.
export default function useSessionHistory() {
  const [items, setItems] = useState(read);
  const save = (next) => {
    setItems(next);
    try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const add = useCallback((type, q) => save([{ type, q }, ...read().filter((i) => !(i.type === type && i.q === q))].slice(0, 6)), []);
  const clear = useCallback(() => save([]), []);
  return { items, add, clear };
}
