import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, saveAuth } from "../services/api";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      saveAuth(data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-page"
      style={{
        background: `
          radial-gradient(circle at 10% 15%, rgba(50, 93, 81, 0.12), transparent 32%),
          radial-gradient(circle at 90% 85%, rgba(50, 93, 81, 0.10), transparent 30%),
          #f3f0e9
        `,
      }}
    >
      <div className="auth-card signup-card">
        <div className="auth-left signup-left">
          <div className="brand">
            <span className="small-logo">Q</span>
            QuizMaster
          </div>

          <div className="welcome-content">
            <h2>
              Join the community<br />
              of quiz lovers
            </h2>

            <p>
              Create a free account to track your history
              and appear on the leaderboard.
            </p>
          </div>
        </div>

        <div className="auth-right">
          <h2>Create account</h2>

          <p className="form-subtitle">
            Enter your details to continue
          </p>

          <form onSubmit={handleSignup}>
            <label>Full name</label>

            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
            />

            <label>Email</label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={72}
              required
            />

            <label>Confirm password</label>

            <input
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {error && <p className="form-error">{error}</p>}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;