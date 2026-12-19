import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiRequest } from "../services/api";

function History() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await apiRequest("/results/history");
        setAttempts(data.history || []);
      } catch (err) {
        setError(err.message || "Unable to load quiz history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getPercentage = (attempt) => {
    const total = attempt.totalQuestions || attempt.quiz?.totalQuestions || 15;
    const score = attempt.correctAnswers ?? attempt.score ?? 0;

    return total > 0 ? Math.round((score / total) * 100) : 0;
  };

  const totalQuizzes = attempts.length;

  const averageScore = totalQuizzes
    ? Math.round(
        attempts.reduce((sum, attempt) => sum + getPercentage(attempt), 0) /
          totalQuizzes
      )
    : 0;

  const bestScore = totalQuizzes
    ? Math.max(...attempts.map(getPercentage))
    : 0;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="history-page">
      <Navbar />

      <main className="history-content">
        <div className="history-heading">
          <h1>Quiz History</h1>
          <p>Track your previous quizzes and monitor your progress.</p>
        </div>

        <div className="history-stats">
          <div className="history-stat-card">
            <span>Total Quizzes</span>
            <h2>{totalQuizzes}</h2>
          </div>

          <div className="history-stat-card">
            <span>Average Score</span>
            <h2>{averageScore}%</h2>
          </div>

          <div className="history-stat-card">
            <span>Best Score</span>
            <h2>{bestScore}%</h2>
          </div>
        </div>

        <div className="history-table-wrapper">
          <h2>Recent Attempts</h2>

          {loading ? (
            <p>Loading quiz history...</p>
          ) : error ? (
            <p>{error}</p>
          ) : attempts.length === 0 ? (
            <p>No quiz attempts yet. Complete a quiz to see your history.</p>
          ) : (
            <table className="history-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {attempts.map((attempt, index) => {
                  const total =
                    attempt.totalQuestions ||
                    attempt.quiz?.totalQuestions ||
                    15;

                  const score =
                    attempt.correctAnswers ?? attempt.score ?? 0;

                  const category =
                    attempt.quiz?.category?.name ||
                    attempt.quiz?.category ||
                    attempt.category?.name ||
                    attempt.category ||
                    "Quiz";

                  return (
                    <tr key={attempt._id || index}>
                      <td>{category}</td>
                      <td>
                        {formatDate(
                          attempt.completedAt ||
                          attempt.createdAt ||
                          attempt.date
                        )}
                      </td>
                      <td>{score}/{total}</td>
                      <td>{getPercentage(attempt)}%</td>
                      <td>
                        <span className="history-status">
                          {attempt.status || "Completed"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

export default History;