import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiRequest } from "../services/api";

function Leaderboard() {
  const [period, setPeriod] = useState("All Time");
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/leaderboard");

        const leaderboard = (data.leaderboard || []).map((item) => ({
          id: item._id || item.user?._id || item.user?.id,
          name: item.name || item.user?.name || "Quiz Player",
          points: item.points ?? item.totalScore ?? item.score ?? 0,
          quizzes: item.quizzes ?? item.totalQuizzes ?? item.quizCount ?? 0,
        }));

        setPlayers(leaderboard);
      } catch (err) {
        setError(err.message || "Unable to load leaderboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <div className="leaderboard-page">
      <Navbar />

      <main className="leaderboard-content">
        <div className="leaderboard-heading">
          <h1>Leaderboard</h1>
          <p>See how you rank against other quiz players.</p>
        </div>

        <div className="leaderboard-controls">
          <div className="period-buttons">
            <button
              className="active"
              disabled
              title="Weekly rankings are not currently supported by the backend"
            >
              Weekly
            </button>

            <button
              className={period === "All Time" ? "active" : ""}
              onClick={() => setPeriod("All Time")}
            >
              All Time
            </button>
          </div>
        </div>

        {loading ? (
          <p>Loading leaderboard...</p>
        ) : error ? (
          <p>{error}</p>
        ) : players.length === 0 ? (
          <p>No leaderboard records yet. Complete a quiz to appear here.</p>
        ) : (
          <>
            <div className="top-players">
              {players.slice(0, 3).map((player, index) => (
                <div
                  className={`top-player rank-${index + 1}`}
                  key={player.id || index}
                >
                  <div className="player-rank">{index + 1}</div>

                  <div className="player-avatar">
                    {player.name.charAt(0).toUpperCase()}
                  </div>

                  <h3>{player.name}</h3>
                  <p>{player.points} points</p>
                </div>
              ))}
            </div>

            <div className="leaderboard-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Player</th>
                    <th>Quizzes</th>
                    <th>Points</th>
                  </tr>
                </thead>

                <tbody>
                  {players.map((player, index) => (
                    <tr key={player.id || index}>
                      <td>#{index + 1}</td>

                      <td>
                        <span className="leaderboard-avatar">
                          {player.name.charAt(0).toUpperCase()}
                        </span>
                        {player.name}
                      </td>

                      <td>{player.quizzes}</td>
                      <td>{player.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Leaderboard;