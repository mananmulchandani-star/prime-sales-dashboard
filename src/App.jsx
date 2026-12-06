import React, { useEffect, useState } from 'react';
export default function App() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL + 'data/transactions.json', { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Data unavailable'); return response.json(); })
      .then(setRows)
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, []);
  return <main><h1>Sales overview</h1>{error ? <p role="alert">{error}</p> : <p>{rows ? `${rows.length} transactions loaded` : 'Loading transactions…'}</p>}</main>;
}
