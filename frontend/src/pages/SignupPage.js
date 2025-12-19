import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Signup from '../components/Signup';

function SignupPage() {
  const navigate = useNavigate();

  const handleSignup = (jwt, username) => {
    // Save to sessionStorage
    sessionStorage.setItem("token", jwt);
    if (username) {
      sessionStorage.setItem("username", username);
    }

    navigate("/dashboard");
  };

  return (
    <div className="home-bg home">
      <Signup onSignup={handleSignup} />
      <p className="mt-3">
        Already have an account?{" "}
        <Link to="/login" className="text-primary">Log in</Link>
      </p>
    </div>
  );
}

export default SignupPage;
