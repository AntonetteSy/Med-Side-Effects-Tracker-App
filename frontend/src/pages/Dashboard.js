import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Icon1 from '../images/capsule-pill.svg';
import Icon2 from '../images/heart-pulse-fill.svg';

function Dashboard() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');

  // On mount, load token and username from sessionStorage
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

  return (
    <div className="vh-100 d-flex flex-column">
      <Header username={username} onLogout={handleLogout} />

      <div className="home-bg page-content">
        <h2 className="blue mb-4">Welcome, {username}!</h2>

        <div className="d-flex flex-wrap gap-3 justify-content-center">
          {/* Medications Card */}
          <Link
            to="/medications"
            className="blue dashboard-card card p-4 shadow-sm text-decoration-none border-0 d-flex flex-column align-items-center gap-2"
          >
            <img src={Icon1} alt="Icon 1" className="dashboard-icon p-2" />
            <h4 className="mb-2 fw-bold">Medications </h4>
            <p className="text-muted">Add, view, and edit your medications</p>
          </Link>

          {/* Side Effects Card */}
          <Link
            to="/side-effects"
            className="blue dashboard-card card p-4 shadow-sm text-decoration-none border-0 d-flex flex-column align-items-center gap-2"
          >
            <img src={Icon2} alt="Icon 2" className="dashboard-icon p-2" />
            <h4 className="mb-2 fw-bold">Side Effects </h4>
            <p className="text-muted">Record your side effects and review your logs</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
