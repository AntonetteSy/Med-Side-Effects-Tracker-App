import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Header({ username, onLogout }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="top-header d-flex flex-wrap justify-content-between align-items-center p-3 shadow-sm text-light">
      <h6 className="header-title m-0">Med Side Effects Tracker</h6>

      <div className="position-relative ms-auto">
        <button
          className="dropdown btn border border-0 text-info pe-1"
          onClick={() => setOpen(!open)}
        >
          {username} <span className="ms-3">{"\u25BE"}</span>
        </button>

        {open && (
          <div
            className="dropdown position-absolute shadow-sm text-info p-3 rounded"
            style={{ right: 0, zIndex: 1000, minWidth: '150px' }}
          >
            <button
              className="dropdown-item"
              onClick={() => navigate('/dashboard')}
            >
              My Dashboard
            </button>
            <div className="dropdown-divider" />
            <button className="dropdown-item text-info" onClick={onLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
