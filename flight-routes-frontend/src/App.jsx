// src/App.jsx
import { useState, useEffect } from 'react';

const API_BASE = 'http://127.0.0.1:8000/api';

function App() {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState({
    airport_code: '',
    position: 'root',
    duration: 0,
    parent: '',
  });

  // --- Q1: Nth Node ---
  const [nthForm, setNthForm] = useState({ root_id: '', direction: 'left', n: 1 });
  const [nthResult, setNthResult] = useState(null);
  const [nthError, setNthError] = useState('');

  // --- Q2: Longest Duration ---
  const [longest, setLongest] = useState(null);

  // --- Q3: Shortest Between Two ---
  const [shortestForm, setShortestForm] = useState({ airport1_id: '', airport2_id: '' });
  const [shortestResult, setShortestResult] = useState(null);
  const [shortestError, setShortestError] = useState('');

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = () => {
    fetch(`${API_BASE}/routes/`)
      .then((res) => res.json())
      .then((data) => setRoutes(data))
      .catch((err) => console.error(err));
  };

  // ---- Add Route form ----
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      airport_code: form.airport_code,
      position: form.position,
      duration: parseFloat(form.duration) || 0,
      parent: form.parent ? parseInt(form.parent) : null,
    };
    fetch(`${API_BASE}/routes/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then(() => {
        setForm({ airport_code: '', position: 'root', duration: 0, parent: '' });
        fetchRoutes();
      })
      .catch((err) => console.error(err));
  };

  // ---- Q1: Nth Node search ----
  const handleNthSubmit = (e) => {
    e.preventDefault();
    setNthError('');
    setNthResult(null);
    fetch(`${API_BASE}/routes/nth-node/?root_id=${nthForm.root_id}&direction=${nthForm.direction}&n=${nthForm.n}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => setNthResult(data))
      .catch(() => setNthError('No node found at that depth.'));
  };

  // ---- Q2: Longest Duration ----
  const fetchLongest = () => {
    fetch(`${API_BASE}/routes/longest/`)
      .then((res) => res.json())
      .then((data) => setLongest(data))
      .catch((err) => console.error(err));
  };

  // ---- Q3: Shortest Between Two ----
  const handleShortestSubmit = (e) => {
    e.preventDefault();
    setShortestError('');
    setShortestResult(null);
    fetch(`${API_BASE}/routes/shortest/?airport1_id=${shortestForm.airport1_id}&airport2_id=${shortestForm.airport2_id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not connected');
        return res.json();
      })
      .then((data) => setShortestResult(data))
      .catch(() => setShortestError('Airports are not connected.'));
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '700px' }}>
      <h1>Flight Routes</h1>

      {/* Add Route */}
      <h2>Add Airport Route</h2>
      <form onSubmit={handleSubmit} style={{ marginBottom: '30px' }}>
        <input name="airport_code" placeholder="Airport Code" value={form.airport_code} onChange={handleChange} required />
        <select name="position" value={form.position} onChange={handleChange}>
          <option value="root">Root</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
        <input name="duration" type="number" placeholder="Duration (km)" value={form.duration} onChange={handleChange} />
        <input name="parent" type="number" placeholder="Parent ID" value={form.parent} onChange={handleChange} />
        <button type="submit">Add Route</button>
      </form>

      <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', marginBottom: '30px' }}>
        <thead>
          <tr><th>ID</th><th>Code</th><th>Position</th><th>Duration</th><th>Parent</th></tr>
        </thead>
        <tbody>
          {routes.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td><td>{r.airport_code}</td><td>{r.position}</td><td>{r.duration}</td><td>{r.parent ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Q1: Nth Node */}
      <h2>Q1: Find Nth Left/Right Node</h2>
      <form onSubmit={handleNthSubmit} style={{ marginBottom: '10px' }}>
        <input placeholder="Root ID" value={nthForm.root_id} onChange={(e) => setNthForm({ ...nthForm, root_id: e.target.value })} required />
        <select value={nthForm.direction} onChange={(e) => setNthForm({ ...nthForm, direction: e.target.value })}>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
        <input type="number" placeholder="N" value={nthForm.n} onChange={(e) => setNthForm({ ...nthForm, n: e.target.value })} />
        <button type="submit">Search</button>
      </form>
      {nthResult && <p>Found: <strong>{nthResult.airport_code}</strong> (duration: {nthResult.duration}km)</p>}
      {nthError && <p style={{ color: 'red' }}>{nthError}</p>}

      {/* Q2: Longest Duration */}
      <h2>Q2: Longest Duration Node</h2>
      <button onClick={fetchLongest} style={{ marginBottom: '10px' }}>Find Longest</button>
      {longest && <p>Longest: <strong>{longest.airport_code}</strong> ({longest.duration}km)</p>}

      {/* Q3: Shortest Between Two */}
      <h2>Q3: Shortest Route Between Two Airports</h2>
      <form onSubmit={handleShortestSubmit} style={{ marginBottom: '10px' }}>
        <input placeholder="Airport 1 ID" value={shortestForm.airport1_id} onChange={(e) => setShortestForm({ ...shortestForm, airport1_id: e.target.value })} required />
        <input placeholder="Airport 2 ID" value={shortestForm.airport2_id} onChange={(e) => setShortestForm({ ...shortestForm, airport2_id: e.target.value })} required />
        <button type="submit">Find Route</button>
      </form>
      {shortestResult && <p>Path: <strong>{shortestResult.path.join(' → ')}</strong> — Total: {shortestResult.total_duration}km</p>}
      {shortestError && <p style={{ color: 'red' }}>{shortestError}</p>}
    </div>
  );
}

export default App;