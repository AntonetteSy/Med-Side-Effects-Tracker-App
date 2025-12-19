import React, { useState } from 'react';

const API_BASE = '/api';

function Signup({ onSignup }) {
  const [form, setForm] = useState({ username: '', password: '', name: '', dob: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.token) {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("username", form.username);

        onSignup(data.token, form.username);
      } else {
        setMessage(data.error);
      }
    } catch (err) {
      setMessage('Error connecting to server');
    }
  };

  return (
    <div className="login-card card p-5 shadow-sm text-start">
      <h2 className="mb-4 text-center blue">Sign Up</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="username" className="form-label">
            Username <span className="text-danger">*</span>
          </label>
          <input
            id="username"
            className="form-control"
            name="username"
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label">
            Password <span className="text-danger">*</span>
          </label>
          <input
            id="password"
            className="form-control"
            type="password"
            name="password"
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="name" className="form-label">Full Name</label>
          <input
            id="name"
            className="form-control"
            name="name"
            placeholder="(Optional) For doctor reports"
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="dob" className="form-label">Date of Birth</label>
          <input
            id="dob"
            className="form-control"
            type="date"
            name="dob"
            onChange={handleChange}
          />
        </div>

        <div className="text-center">
          <p className="my-3 small text-muted">
            <span className="text-danger">*</span> Required fields
          </p>
          <button type="submit" className="home-btn-secondary mt-3 btn btn-primary">
            Register
          </button>
        </div>
      </form>

      {message && <p className="mt-3 text-danger text-center">{message}</p>}
    </div>
  );
}

export default Signup;
