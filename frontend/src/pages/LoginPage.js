import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Login from '../components/Login';

function LoginPage() {
  const navigate = useNavigate();

  const handleLogin = (jwt, username) => {
    // Save to sessionStorage
    sessionStorage.setItem("token", jwt);
    if (username) {
      sessionStorage.setItem("username", username);
    }

    navigate("/dashboard");
  };

  return (
    <div className="home-bg home">
      <Login onLogin={handleLogin} />
      <p className="mt-3">
        Don’t have an account?{" "}
        <Link to="/signup" className="text-primary">Sign up</Link>
      </p>
    </div>
  );
}

export default LoginPage;
