import React, { useState } from 'react';

const API_BASE = '/api';

function Login({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if  (data.token) {
        // Save to sessionStorage
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('username', form.username);

        onLogin(data.token, form.username);
      } else {
        setMessage(data.error);
      }
    } catch (err) {
      setMessage('Error connecting to server');
    }
  };

  return (
    <div className="login-card card p-5 shadow-sm">
      <h2 className="blue mb-4 text-center">Login</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            className="form-control"
            name="username"
            placeholder="Username"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <input
            className="form-control"
            name="password"
            type="password"
            placeholder="Password"
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" className="home-btn-secondary btn btn-primary mt-3">
          Login
        </button>
      </form>
      {message && <p className="mt-3 text-danger text-center">{message}</p>}
    </div>
  );
}

export default Login;
