import React from 'react';
import { Link } from 'react-router-dom';
import Icon1 from '../images/capsule-pill.svg';
import Icon2 from '../images/heart-pulse-fill.svg';
import Icon3 from '../images/file-earmark-medical-fill.svg';

function Home() {
  return (
    <div className="home-bg home">
      <h1 className="title mb-5">Med Side Effects Tracker</h1>
      <div className="d-flex flex-wrap gap-3 mb-3 justify-content-center">
        
          <div className="feature-card card border border-0 text-center py-1 px-3 d-flex flex-row align-items-center">
            <img src={Icon1} alt="Icon 1" className="feature-icon card-img-top mx-auto" style={{ width: '40px' }} />
            <div className="card-body p-2">
              <p className="feature-text card-text">Track your medications in one place</p>
            </div>
          </div>

          <div className="feature-card card  border border-0 text-center py-1 px-3 d-flex flex-row align-items-center">
            <img src={Icon2} alt="Icon 2" className="feature-icon card-img-top mx-auto" style={{ width: '40px' }} />
            <div className="card-body p-2">
              <p className="feature-text card-text">Log any side effects you experience</p>
            </div>
          </div>


          <div className="feature-card card border border-0 text-center py-1 px-3 d-flex flex-row align-items-center">
            <img src={Icon3} alt="Icon 3" className="feature-icon card-img-top mx-auto" style={{ width: '40px' }} />
            <div className="card-body p-2">
              <p className="feature-text card-text">Share with your healthcare provider</p>
            </div>
          </div>

      </div>

      <Link to="/login" className="home-btn btn btn-outline-primary mt-5 mb-3">LOGIN</Link>
      <Link to="/signup" className="home-btn-secondary btn btn-primary">SIGN UP</Link>
    </div>
  );
}

export default Home;
