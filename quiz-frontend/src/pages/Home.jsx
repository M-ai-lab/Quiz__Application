import { Link } from "react-router-dom";

function Home() {
  return (
    <div
      className="home-page"
      style={{
        background: `
          radial-gradient(
            circle at 10% 15%,
            rgba(50, 93, 81, 0.12),
            transparent 32%
          ),
          radial-gradient(
            circle at 90% 85%,
            rgba(50, 93, 81, 0.10),
            transparent 30%
          ),
          #f3f0e9
        `,
      }}
    >
      <div className="home-circle circle-one"></div>
      <div className="home-circle circle-two"></div>

      <div className="home-card">
        <div className="quiz-logo">
          Q<span>.</span>
        </div>

        <h1>QuizMaster</h1>

        <p>
          Test your knowledge across many categories and climb
          the leaderboard.
        </p>

        <div className="home-buttons">
          <Link to="/login" className="primary-btn">
            Login
          </Link>

          <Link to="/signup" className="secondary-btn">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;