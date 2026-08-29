// src/App.jsx
import { useState, useEffect } from 'react';

const API_BASE = 'http://127.0.0.1:8000/api';

function App() {
  const [airports, setAirports] = useState([]);
  const [routes, setRoutes] = useState([]);

  // --- Add Airport ---
  const [airportCode, setAirportCode] = useState('');

  // --- Add Route ---
  const [routeForm, setRouteForm] = useState({ from_airport: '', to_airport: '', position: 'left', duration: '' });

  // --- Nth Node ---
  const [nthForm, setNthForm] = useState({ root_id: '', direction: 'left', n: 1 });
  const [nthResult, setNthResult] = useState(null);
  const [nthError, setNthError] = useState('');

  // --- Longest Duration ---
  const [longest, setLongest] = useState(null);

  // --- Shortest Path ---
  const [shortestForm, setShortestForm] = useState({ airport1_id: '', airport2_id: '' });
  const [shortestResult, setShortestResult] = useState(null);
  const [shortestError, setShortestError] = useState('');

  useEffect(() => {
    fetchAirports();
    fetchRoutes();
  }, []);

  const fetchAirports = () => {
    fetch(`${API_BASE}/airports/`).then((res) => res.json()).then(setAirports).catch(console.error);
  };

  const fetchRoutes = () => {
    fetch(`${API_BASE}/routes/`).then((res) => res.json()).then(setRoutes).catch(console.error);
  };

  // ---- Add Airport ----
  const handleAddAirport = (e) => {
    e.preventDefault();
    fetch(`${API_BASE}/airports/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: airportCode }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(JSON.stringify(data));
        setAirportCode('');
        fetchAirports();
      })
      .catch((err) => alert('Error adding airport: ' + err.message));
  };

  // ---- Add Route ----
  const handleAddRoute = (e) => {
    e.preventDefault();
    const payload = {
      from_airport: parseInt(routeForm.from_airport),
      to_airport: parseInt(routeForm.to_airport),
      position: routeForm.position,
      duration: parseFloat(routeForm.duration),
    };
    fetch(`${API_BASE}/routes/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(JSON.stringify(data));
        setRouteForm({ from_airport: '', to_airport: '', position: 'left', duration: '' });
        fetchRoutes();
      })
      .catch((err) => alert('Error adding route: ' + err.message));
  };

  // ---- Nth Node ----
  const handleNthSubmit = (e) => {
    e.preventDefault();
    setNthError('');
    setNthResult(null);
    fetch(`${API_BASE}/routes/nth-node/?root_id=${nthForm.root_id}&direction=${nthForm.direction}&n=${nthForm.n}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setNthResult)
      .catch(() => setNthError('No node found at that depth.'));
  };

  // ---- Longest ----
  const fetchLongest = () => {
    fetch(`${API_BASE}/routes/longest/`).then((res) => res.json()).then(setLongest).catch(console.error);
  };

  // ---- Shortest Path ----
  const handleShortestSubmit = (e) => {
    e.preventDefault();
    setShortestError('');
    setShortestResult(null);
    fetch(`${API_BASE}/routes/shortest/?airport1_id=${shortestForm.airport1_id}&airport2_id=${shortestForm.airport2_id}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setShortestResult)
      .catch(() => setShortestError('No path found between these airports.'));
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '750px' }}>
      <h1>Flight Routes (Graph)</h1>

      <h2>Add Airport</h2>
      <form onSubmit={handleAddAirport} style={{ marginBottom: '20px' }}>
        <input placeholder="Airport Code (e.g. A)" value={airportCode} onChange={(e) => setAirportCode(e.target.value)} required />
        <button type="submit">Add Airport</button>
      </form>
      <ul>
        {airports.map((a) => (
          <li key={a.id}>ID: {a.id} — {a.code}</li>
        ))}
      </ul>

     
      <h2>Add Route</h2>
      <form onSubmit={handleAddRoute} style={{ marginBottom: '20px' }}>
        <select value={routeForm.from_airport} onChange={(e) => setRouteForm({ ...routeForm, from_airport: e.target.value })} required>
          <option value="">From Airport</option>
          {airports.map((a) => <option key={a.id} value={a.id}>{a.code} (id {a.id})</option>)}
        </select>
        <select value={routeForm.to_airport} onChange={(e) => setRouteForm({ ...routeForm, to_airport: e.target.value })} required>
          <option value="">To Airport</option>
          {airports.map((a) => <option key={a.id} value={a.id}>{a.code} (id {a.id})</option>)}
        </select>
        <select value={routeForm.position} onChange={(e) => setRouteForm({ ...routeForm, position: e.target.value })}>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
        <input type="number" placeholder="Duration (km)" value={routeForm.duration} onChange={(e) => setRouteForm({ ...routeForm, duration: e.target.value })} required />
        <button type="submit">Add Route</button>
      </form>

      <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', marginBottom: '30px' }}>
        <thead>
          <tr><th>ID</th><th>From</th><th>To</th><th>Position</th><th>Duration</th></tr>
        </thead>
        <tbody>
          {routes.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td><td>{r.from_code}</td><td>{r.to_code}</td><td>{r.position}</td><td>{r.duration}</td>
            </tr>
          ))}
        </tbody>
      </table>

     
      <h2>Q1: Find Nth Left/Right Node</h2>
      <form onSubmit={handleNthSubmit} style={{ marginBottom: '10px' }}>
        <input placeholder="Root Airport ID" value={nthForm.root_id} onChange={(e) => setNthForm({ ...nthForm, root_id: e.target.value })} required />
        <select value={nthForm.direction} onChange={(e) => setNthForm({ ...nthForm, direction: e.target.value })}>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
        <input type="number" placeholder="N" value={nthForm.n} onChange={(e) => setNthForm({ ...nthForm, n: e.target.value })} />
        <button type="submit">Search</button>
      </form>
      {nthResult && <p>Found: <strong>{nthResult.code}</strong> (id {nthResult.id})</p>}
      {nthError && <p style={{ color: 'red' }}>{nthError}</p>}

      
      <h2>Q2: Longest Duration Route</h2>
      <button onClick={fetchLongest} style={{ marginBottom: '10px' }}>Find Longest</button>
      {longest && <p><strong>{longest.from_code} → {longest.to_code}</strong>: {longest.duration}km</p>}

      
      <h2>Q3: Shortest Path Between Two Airports</h2>
      <form onSubmit={handleShortestSubmit} style={{ marginBottom: '10px' }}>
        <input placeholder="Airport 1 ID" value={shortestForm.airport1_id} onChange={(e) => setShortestForm({ ...shortestForm, airport1_id: e.target.value })} required />
        <input placeholder="Airport 2 ID" value={shortestForm.airport2_id} onChange={(e) => setShortestForm({ ...shortestForm, airport2_id: e.target.value })} required />
        <button type="submit">Find Shortest Path</button>
      </form>
      {shortestResult && <p>Path: <strong>{shortestResult.path.join(' → ')}</strong> — Total: {shortestResult.total_duration}km</p>}
      {shortestError && <p style={{ color: 'red' }}>{shortestError}</p>}
    </div>
  );
}

export default App;