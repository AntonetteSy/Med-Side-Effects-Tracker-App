import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import MedicationsPage from './pages/MedicationsPage';
import SideEffectsPage from './pages/SideEffectsPage'
import ViewMedicationsPage from './pages/ViewMedicationsPage';
import ViewSideEffectsPage from './pages/ViewSideEffectsPage';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/medications" element={<MedicationsPage />} />
        <Route path="/side-effects" element={<SideEffectsPage />} />
        <Route path="/view-medications" element={<ViewMedicationsPage />} />
        <Route path="/view-side-effects" element={<ViewSideEffectsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
