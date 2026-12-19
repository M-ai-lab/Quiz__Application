import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getUser } from "../services/api";

function Result() {
  const location = useLocation();
  const navigate = useNavigate();

  const result = location.state?.result;
  const user = getUser();

  if (!result) {
    return (
      <div className="result-page">
        <Navbar />
        <main className="result-v2-container">
          <div className="result-v2-card">
            <h2>No result available</h2>
            <p>Please complete a quiz to view your results.</p>
            <button
              className="result-dashboard-btn"
              onClick={() => navigate("/dashboard")}
            >
              Back to Categories
            </button>
          </div>
        </main>
      </div>
    );
  }

  const correct = result.correctAnswers ?? result.score ?? 0;
  const total = result.totalQuestions ?? 15;
  const incorrect = result.wrongAnswers ?? 0;
  const percentage =
    total > 0 ? Math.round((correct / total) * 100) : 0;

  const timeTaken = result.timeTaken ?? 0;
  const averageTime =
    total > 0 ? Math.round(timeTaken / total) : 0;

  const categoryName =
    result.category?.name || result.category || "your quiz";

  const userName = user?.name || "there";

  return (
    <div className="result-page">
      <Navbar />

      <main className="result-v2-container">
        <div className="result-v2-card">

          <span className="result-completed-label">
            QUIZ COMPLETED
          </span>

          <div
            className="result-score-circle"
            style={{
              background: `conic-gradient(#548b8d ${percentage * 3.6}deg, #e4eeee 0deg)`
            }}
          >
            <div className="result-score-inner">
              <span>{correct}/{total}</span>
            </div>
          </div>

          <h2 className="result-greeting">
            Great job, {userName}!
          </h2>

          <p className="result-message">
            You scored {percentage}% in {categoryName}.
          </p>

          <div className="result-stats">

            <div className="result-stat result-correct">
              <h3>{correct}</h3>
              <p>Correct</p>
            </div>

            <div className="result-stat result-wrong">
              <h3>{incorrect}</h3>
              <p>Wrong</p>
            </div>

            <div className="result-stat result-time">
              <h3>{averageTime}s</h3>
              <p>Avg. time</p>
            </div>

          </div>

          <div className="result-v2-buttons">
            <button
              className="result-dashboard-btn"
              onClick={() => navigate("/dashboard")}
            >
              Back to categories
            </button>

            <button
              className="result-leaderboard-btn"
              onClick={() => navigate("/leaderboard")}
            >
              View leaderboard
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}

export default Result;