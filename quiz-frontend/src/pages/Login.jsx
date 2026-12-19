import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, saveAuth } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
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
      <div className="auth-card">
        <div className="auth-left">
          <div className="brand">
            <span className="small-logo">Q</span>
            QuizMaster
          </div>

          <div className="welcome-content">
            <h2>
              Welcome back to<br />
              your quiz journey
            </h2>

            <p>
              Pick up where you left off and keep your
              streak going.
            </p>
          </div>
        </div>

        <div className="auth-right">
          <h2>Login</h2>

          <p className="form-subtitle">
            Enter your details to continue
          </p>

          <form onSubmit={handleLogin}>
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
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className="form-error">{error}</p>}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="auth-footer">
            New to QuizMaster?{" "}
            <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;