import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { apiRequest, getUser } from "../services/api";

const colors = ["mint", "cream", "green", "blue"];

function Dashboard() {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingCategory, setStartingCategory] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const user = getUser();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setError("");

        const data = await apiRequest("/categories");
        setCategories(data.categories || []);
      } catch (err) {
        setError(err.message || "Unable to load categories.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleStartQuiz = async (category) => {
    try {
      setError("");
      setStartingCategory(category._id);

      const data = await apiRequest("/quizzes/generate", {
        method: "POST",
        body: JSON.stringify({
          categoryId: category._id,
        }),
      });

      navigate("/quiz", {
        state: {
          quiz: data.quiz,
        },
      });
    } catch (err) {
      setError(err.message || "Unable to generate quiz.");
    } finally {
      setStartingCategory(null);
    }
  };

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <h1>Welcome back, {user?.name || "Quiz Player"}</h1>
            <p>
              Pick a category to start a 15-question quiz.
              You get 30 seconds per question.
            </p>
          </div>

          <input
            type="text"
            className="search-input"
            placeholder="Search categories"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {error && (
          <p className="form-error">
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading categories...</p>
        ) : (
          <div className="category-grid">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category, index) => (
                <div className="category-card" key={category._id}>
                  <div
                    className={`category-icon ${
                      colors[index % colors.length]
                    }`}
                  >
                    {category.name?.charAt(0).toUpperCase()}
                  </div>

                  <h3>{category.name}</h3>

                  <p>15 questions · 30 sec each</p>

                  <button
                    type="button"
                    className="start-quiz"
                    onClick={() => handleStartQuiz(category)}
                    disabled={startingCategory !== null}
                  >
                    {startingCategory === category._id
                      ? "Generating..."
                      : "Start Quiz"}
                  </button>
                </div>
              ))
            ) : (
              <p className="no-results">
                No categories found.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;