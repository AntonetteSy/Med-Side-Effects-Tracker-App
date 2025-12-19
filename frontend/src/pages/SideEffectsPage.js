import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const LOGS_API = '/logs/logs';
const MEDS_API = '/logs/medications';

function SideEffectsPage() {
  const navigate = useNavigate();
  const username = sessionStorage.getItem('username');
  const token = sessionStorage.getItem('token');

  const [medications, setMedications] = useState([]);
  const [selectedMedId, setSelectedMedId] = useState('');
  const [manualMedName, setManualMedName] = useState('');
  const [useManual, setUseManual] = useState(false);

  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token || !username) {
      navigate('/');
      return;
    }

    const fetchMeds = async () => {
      try {
        const res = await fetch(MEDS_API, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setMedications(data);
        if (data.length > 0) setSelectedMedId(data[0]._id);
      } catch (err) {
        console.error(err);
        setMedications([]);
      }
    };

    fetchMeds();
  }, [token, username, navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('username');
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    let medId = selectedMedId;
    let medName = manualMedName.trim();
    
    if ((!medId && !medName) || !description.trim() || !severity) {
      setFormError('All fields are required');
      return;
    }

    setLoading(true);
    try {
      let medId = selectedMedId;

      // If using manual medication, first create the medication
      if (useManual) {
        const medRes = await fetch(MEDS_API, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            userId: username,
            name: manualMedName.trim(),
          }),
        });
        const medData = await medRes.json();
        if (!medRes.ok) throw new Error(medData.message || 'Failed to create medication');
        medId = medData._id; //Use the newly created medication ID
      }

      // Now create the side effect log with medicationId
      const payload = {
        userId: username,
        medicationId: medId,
        description: description.trim(),
        severity: Number(severity),
      };

      const res = await fetch(LOGS_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save side effect');

      // Reset form
      setDescription('');
      setSeverity('');
      setManualMedName('');
      if (medications.length > 0) setSelectedMedId(medications[0]._id);
      setUseManual(false);

      alert('Side effect logged successfully');
    } catch (err) {
      console.error(err);
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vh-100 d-flex flex-column">
      <Header username={username} onLogout={handleLogout} />

      <div className="home-bg page-content p-4">
        <h2 className="blue">Side Effects</h2>
        <p className="text-muted mb-4">
          Record any side effects from your medications.
        </p>

        <div className="form-bg p-5 rounded">
          <div className="d-flex flex-column align-items-center mb-3">
            <h4 className="text-light">Add new side effect</h4>

            {/* Medication selection / Manual toggle */}
            {!useManual ? (
              <div className="mb-2 w-100">
                <select
                  className="form-select"
                  value={selectedMedId}
                  onChange={(e) => setSelectedMedId(e.target.value)}
                  disabled={medications.length === 0}
                >
                  {medications.length === 0 ? (
                    <option>No saved medications</option>
                  ) : (
                    medications.map((med) => (
                      <option key={med._id} value={med._id}>
                        {med.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            ) : (
              <div className="mb-2 w-100">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter medication name"
                  value={manualMedName}
                  onChange={(e) => setManualMedName(e.target.value)}
                />
              </div>
            )}

            <button
              type="button"
              className="mb-3 btn btn-link text-light p-0"
              onClick={() => setUseManual(!useManual)}
            >
              {useManual ? 'See saved medications' : 'Or add new medication'}
            </button>

            {/* Side effect form */}
            <form onSubmit={handleSubmit} className="w-100">
              <div className="mb-2">
                <textarea
                  className="form-control"
                  placeholder="Describe side effect"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>
              <div className="mb-2">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Severity (1-10)"
                  min="1"
                  max="10"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                />
              </div>

              {formError && <div className="text-danger mb-2">{formError}</div>}

              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Add Side Effect'}
              </button>
            </form>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="mt-4 d-flex flex-wrap py-3 px-5 rounded gap-3 justify-content-center">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => navigate('/view-side-effects')}
          >
            View My Side Effects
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

export default SideEffectsPage;
