import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const LOGS_API = '/logs/logs';

function ViewSideEffectsPage() {
  const navigate = useNavigate();
  const username = sessionStorage.getItem('username');
  const token = sessionStorage.getItem('token');

  const [sideEffects, setSideEffects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  // Modal state
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedEffect, setSelectedEffect] = useState(null);
  const [editData, setEditData] = useState({
    description: '',
    severity: 1
  });

  useEffect(() => {
    if (!token || !username) {
      navigate('/');
      return;
    }

    const fetchSideEffects = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(LOGS_API, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        // Sort descending by timestamp
        const sorted = data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setSideEffects(sorted);
      } catch (err) {
        console.error(err);
        setError('Failed to load side effects');
      } finally {
        setLoading(false);
      }
    };

    fetchSideEffects();
  }, [token, username, navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('username');
    navigate('/');
  };

  // Edit
  const openEditModal = (effect) => {
    setSelectedEffect(effect);
    setEditData({
      description: effect.description,
      severity: effect.severity
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const res = await fetch(`${LOGS_API}/${selectedEffect._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const updated = await res.json();
      setSideEffects(prev => prev.map(e => e._id === updated._id ? updated : e));
      setEditModalVisible(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update side effect');
    }
  };

  // Delete
  const openDeleteModal = (effect) => {
    setSelectedEffect(effect);
    setDeleteModalVisible(true);
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`${LOGS_API}/${selectedEffect._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSideEffects(prev => prev.filter(e => e._id !== selectedEffect._id));
      setDeleteModalVisible(false);
    } catch (err) {
      console.error(err);
      alert('Failed to delete side effect');
    }
  };

  // Pagination helpers
  const indexOfLast = currentPage * pageSize;
  const indexOfFirst = indexOfLast - pageSize;
  const currentEffects = sideEffects.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(sideEffects.length / pageSize);

  const renderSideEffects = () => {
    if (!currentEffects.length) return <div className="text-light">No side effects logged</div>;

    return currentEffects.map(effect => (
      <div key={effect._id} className="border-bottom border-primary bg-white p-2 d-flex flex-wrap justify-content-between align-items-center">
        <div className="d-flex flex-column text-start">
          <span><strong>Medication:</strong> {effect.medicationId?.name || effect.manualMedicationName || 'Unknown'}</span>
          <span><strong>Description:</strong> {effect.description}</span>
          <span><strong>Severity:</strong> {effect.severity}</span>
          <span><strong>Logged At:</strong> {new Date(effect.timestamp).toLocaleString()}</span>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-sm btn-outline-primary" onClick={() => openEditModal(effect)}>Edit</button>
          <button className="btn btn-sm btn-outline-danger" onClick={() => openDeleteModal(effect)}>Delete</button>
        </div>
      </div>
    ));
  };

  return (
    <div className="vh-100 d-flex flex-column">
      <Header username={username} onLogout={handleLogout} />

      <div className="home-bg page-content p-4">
        <h2 className="blue">Side Effects</h2>
        <p className="text-muted mb-4">View all logged side effects.</p>

        {loading ? (
          <div>Loading side effects...</div>
        ) : error ? (
          <div className="text-danger">{error}</div>
        ) : (
          <div className="d-flex flex-column gap-3">
            <div className="form-bg p-4 rounded">
              {renderSideEffects()}

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-center gap-2 mt-2">
                  <button className="btn btn-sm btn-secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)}>Prev</button>
                  <span className="align-self-center">Page {currentPage} of {totalPages}</span>
                  <button className="btn btn-sm btn-secondary" disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)}>Next</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-4 d-flex flex-wrap py-3 px-5 rounded gap-3 justify-content-center">
          <button className="btn btn-primary" onClick={() => navigate('/side-effects')}>Add New Side Effect</button>
          <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
        </div>

        {/* Edit Modal */}
        {editModalVisible && (
          <div className="modal-backdrop">
            <div className="modal-box">
              <h5>Edit Side Effect</h5>
              <label>Description:</label>
              <textarea
                rows={5}
                value={editData.description}
                onChange={e => setEditData({...editData, description: e.target.value})}
                className="form-control mb-2"
              />
              <label>Severity (1-10):</label>
              <input
                type="number"
                min={1}
                max={10}
                value={editData.severity}
                onChange={e => setEditData({...editData, severity: e.target.value})}
                className="form-control mb-2"
              />
              <div className="mt-2 d-flex gap-2">
                <button className="btn btn-secondary" onClick={() => setEditModalVisible(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleEditSubmit}>Save</button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {deleteModalVisible && (
          <div className="modal-backdrop">
            <div className="modal-box">
              <h5>Confirm Delete</h5>
              <p>Are you sure you want to delete this side effect?</p>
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

export default ViewSideEffectsPage;
