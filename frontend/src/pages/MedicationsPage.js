import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const API_BASE = '/meds';
const LOGS_API = '/logs/medications'; 

function MedicationsPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');

  // Search / manual toggle
  const [useManual, setUseManual] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedSearchName, setSelectedSearchName] = useState('');
  const [manualName, setManualName] = useState('');

  // Other fields
  const [dose, setDose] = useState('');
  const [frequency, setFrequency] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchError, setSearchError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedToken = sessionStorage.getItem('token');
    const storedUsername = sessionStorage.getItem('username');

    if (!storedToken || !storedUsername) {
      navigate('/');
    } else {
      setUsername(storedUsername);
    }
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('username');
    navigate('/');
  };

  // OpenFDA search
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResults([]);
    setFormError('');

    try {
      const res = await fetch(`${API_BASE}/medications?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
      setSearchError('Search unavailable. Please try manual search.');
    } finally {
      setLoading(false);
    }
  };

  // Form submission to logs-service
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const medName = useManual ? manualName.trim() : selectedSearchName.trim();
    if (!medName) {
      setFormError('Medication name is required');
      return;
    }

    const token = sessionStorage.getItem('token');

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

    const payload = {
        userId: username,
        name: medName,
        dose: dose || null,
        frequency: frequency || null,
        startDate: startDate ? startDate : today,
        endDate: endDate ? endDate : null
    };

    try {
      const res = await fetch(`${LOGS_API}`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json', 
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save medication');

      // Reset form
      setQuery('');
      setResults([]);
      setSelectedSearchName('');
      setManualName('');
      setDose('');
      setFrequency('');
      setStartDate('');
      setEndDate('');
      alert('Medication saved successfully');
    } catch (err) {
      console.error(err);
      setFormError(err.message);
    }
  };

  return (
    <div className="vh-100 d-flex flex-column">
      <Header username={username} onLogout={handleLogout} />

      <div className="home-bg page-content p-4">
        <h2 className="blue">Medications</h2>
        <p className="text-muted mb-4">
          Record or view your medications.
        </p>
        <div className="form-bg p-5 rounded">
            <div className="d-flex flex-column align-items-center mb-3">
                <h4 className="text-light">Add new medication</h4>
                {/* Search / Manual toggle */}
                {!useManual && (
                <form onSubmit={handleSearch} className="mb-1">
                    {searchError && <div className="text-danger mb-2">{searchError}</div>}

                    <div className="input-group">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search medications..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <button className="btn btn-primary" type="submit" disabled={loading}>
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                    </div>
                    {results.length > 0 && (
                    <div className="list-group mt-2">
                      {results.map((med, idx) => {
                        const medName = med.brand_name || med.generic_name;
                        const isSelected = selectedSearchName === medName;
                        return (
                          <button
                            key={idx}
                            type="button"
                            className={`list-group-item list-group-item-action ${isSelected ? 'bg-primary text-white' : ''}`}
                            onClick={() => setSelectedSearchName(medName)}
                          >
                            {medName}
                          </button>
                        );
                      })}
                    </div>
                    )}
                    {selectedSearchName && <div className="mt-2 text-light fs-5">Selected: <strong>{selectedSearchName}</strong></div>}
                </form>
                )}

                {/* Manual entry */}
                {useManual && (
                <div className="mb-1">
                    <input
                    type="text"
                    className="form-control"
                    placeholder="Enter medication name"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    />
                    
                </div>
                )}

                <button
                type="button"
                className="mb-2 btn btn-link text-light p-0"
                onClick={() => setUseManual(!useManual)}
                >
                {useManual ? 'Use Search Instead' : 'Or enter manually'}
                </button>
            </div>

            {/* Additional fields */}
            <form onSubmit={handleSubmit}>
            <div className="mb-2">
                <input
                type="text"
                className="form-control"
                placeholder="Dose"
                value={dose}
                onChange={(e) => setDose(e.target.value)}
                />
            </div>
            <div className="mb-2">
                <input
                type="text"
                className="form-control"
                placeholder="Frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                />
            </div>
            <div className="mb-2">
                <input
                type="date"
                className="form-control"
                placeholder="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                />
            </div>
            <div className="mb-2">
                <input
                type="date"
                className="form-control"
                placeholder="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                />
            </div>

            {formError && <div className="text-danger mb-2">{formError}</div>}

            <button className="btn btn-primary" type="submit">Add Medication</button>
            </form>
        </div>

        {/* Button to navigate to ViewMedicationsPage */}
        <div className="mt-4 d-flex flex-wrap py-3 px-5 rounded gap-3 justify-content-center">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => navigate('/view-medications')}
          >
            View My Medications
          </button>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default MedicationsPage;
