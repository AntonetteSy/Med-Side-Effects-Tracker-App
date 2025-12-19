import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const LOGS_API = '/logs/medications';

function ViewMedicationsPage() {
  const navigate = useNavigate();
  const username = sessionStorage.getItem('username');
  const token = sessionStorage.getItem('token');

  const [currentMeds, setCurrentMeds] = useState([]);
  const [pastMeds, setPastMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedMed, setSelectedMed] = useState(null);
  const [editData, setEditData] = useState({
    name: '',
    dose: '',
    frequency: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (!token || !username) {
      navigate('/');
      return;
    }

    const fetchMeds = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(LOGS_API, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const now = new Date();
        setCurrentMeds(data.filter(med => !med.endDate || new Date(med.endDate) > now));
        setPastMeds(data.filter(med => med.endDate && new Date(med.endDate) <= now));
      } catch (err) {
        console.error(err);
        setError('Failed to load medications');
      } finally {
        setLoading(false);
      }
    };

    fetchMeds();
  }, [token, username, navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('username');
    navigate('/');
  };

  // Open edit modal
  const openEditModal = (med) => {
    setSelectedMed(med);
    setEditData({
      name: med.name,
      dose: med.dose || '',
      frequency: med.frequency || '',
      startDate: med.startDate ? med.startDate.split('T')[0] : '',
      endDate: med.endDate ? med.endDate.split('T')[0] : ''
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const res = await fetch(`${LOGS_API}/${selectedMed._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const updatedMed = await res.json();

      setCurrentMeds(prev => prev.map(m => m._id === updatedMed._id ? updatedMed : m));
      setPastMeds(prev => prev.map(m => m._id === updatedMed._id ? updatedMed : m));
      setEditModalVisible(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update medication');
    }
  };

  const openDeleteModal = (med) => {
    setSelectedMed(med);
    setDeleteModalVisible(true);
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`${LOGS_API}/${selectedMed._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setCurrentMeds(prev => prev.filter(m => m._id !== selectedMed._id));
      setPastMeds(prev => prev.filter(m => m._id !== selectedMed._id));
      setDeleteModalVisible(false);
    } catch (err) {
      console.error(err);
      alert('Failed to delete medication');
    }
  };

  const renderMeds = (meds) => {
    if (!meds.length) return <div className="text-light">No medications</div>;
    return meds.map(med => (
      <div key={med._id} className="border-bottom border-primary bg-white p-2 d-flex flex-wrap justify-content-between align-items-center">
        <div className="d-flex flex-column text-start">
          <span><strong>Name:</strong> {med.name}</span>
          <span><strong>Dose:</strong> {med.dose || 'N/A'}</span>
          <span><strong>Frequency:</strong> {med.frequency || 'N/A'}</span>
          <span><strong>Start Date:</strong> {med.startDate ? new Date(med.startDate).toLocaleDateString() : 'N/A'}</span>
          <span><strong>End Date:</strong> {med.endDate ? new Date(med.endDate).toLocaleDateString() : 'Ongoing'}</span>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-sm btn-outline-primary" onClick={() => openEditModal(med)}>Edit</button>
          <button className="btn btn-sm btn-outline-danger" onClick={() => openDeleteModal(med)}>Delete</button>
        </div>
      </div>
    ));
  };

  return (
    <div className="vh-100 d-flex flex-column">
      <Header username={username} onLogout={handleLogout} />

      <div className="home-bg page-content p-4">
        <h2 className="blue">Medications</h2>
        <p className="text-muted mb-4">View your current and past medications.</p>

        {loading ? (
          <div>Loading medications...</div>
        ) : error ? (
          <div className="text-danger">{error}</div>
        ) : (
          <div className="d-flex flex-column gap-3">
            <div className="form-bg p-4 rounded">
              <h5 className="text-light">Current Medications</h5>
              {renderMeds(currentMeds)}
            </div>
            <div className="form-bg p-4 rounded">
              <h5 className="text-light">Past Medications</h5>
              {renderMeds(pastMeds)}
            </div>
          </div>
        )}

        <div className="mt-4 d-flex flex-wrap py-3 px-5 rounded gap-3 justify-content-center">
          <button className="btn btn-primary" onClick={() => navigate('/medications')}>Add New Medication</button>
          <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
        </div>

        {/* Plain CSS Edit Modal */}
        {editModalVisible && (
          <div className="modal-backdrop">
            <div className="modal-box">
              <h5>Edit Medication</h5>
              <label>Name:</label>
              <input type="text" value={editData.name} onChange={e => setEditData({...editData, name: e.target.value})} />
              <label>Dose:</label>
              <input type="text" value={editData.dose} onChange={e => setEditData({...editData, dose: e.target.value})} />
              <label>Frequency:</label>
              <input type="text" value={editData.frequency} onChange={e => setEditData({...editData, frequency: e.target.value})} />
              <label>Start Date:</label>
              <input type="date" value={editData.startDate} onChange={e => setEditData({...editData, startDate: e.target.value})} />
              <label>End Date:</label>
              <input type="date" value={editData.endDate} onChange={e => setEditData({...editData, endDate: e.target.value})} />
              <div className="mt-2">
                <button className="btn btn-secondary me-2" onClick={() => setEditModalVisible(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleEditSubmit}>Save</button>
              </div>
            </div>
          </div>
        )}

        {/* Plain CSS Delete Modal */}
        {deleteModalVisible && (
          <div className="modal-backdrop">
            <div className="modal-box">
              <h5>Confirm Delete</h5>
              <p>Are you sure you want to delete <strong>{selectedMed?.name}</strong>?</p>
              <div className="mt-2">
                <button className="btn btn-secondary me-2" onClick={() => setDeleteModalVisible(false)}>Cancel</button>
                <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default ViewMedicationsPage;
