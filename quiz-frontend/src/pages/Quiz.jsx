import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function Quiz() {
  const navigate = useNavigate();
  const location = useLocation();

  const quiz = location.state?.quiz;

  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState("");
  const [time, setTime] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const startCalled = useRef(false);
  const submitting = useRef(false);
  const selectedRef = useRef("");

  useEffect(() => {
    if (!quiz?._id && !quiz?.id) {
      navigate("/dashboard");
      return;
    }

    if (startCalled.current) return;
    startCalled.current = true;

    const startQuiz = async () => {
      try {
        const data = await apiRequest("/quizzes/start", {
          method: "POST",
          body: JSON.stringify({
            quizId: quiz._id || quiz.id,
          }),
        });

        setSession(data.session);
        setQuestion(data.session.question);
        setCurrent(data.session.currentQuestionIndex || 0);
        setTime(data.session.timePerQuestion || 30);
      } catch (err) {
        setError(err.message || "Unable to start quiz.");
      } finally {
        setLoading(false);
      }
    };

    startQuiz();
  }, [quiz, navigate]);

  const submitAnswer = async (answer) => {
    if (!session || submitting.current) return;

    submitting.current = true;

    try {
      const data = await apiRequest("/quizzes/submit", {
        method: "POST",
        body: JSON.stringify({
          sessionId: session.sessionId,
          selectedAnswer: answer || null,
        }),
      });

      if (data.completed) {
        navigate("/result", {
          state: {
            result: data.result,
            attemptId: session.attemptId,
          },
        });
        return;
      }

      setQuestion(data.question);
      setCurrent(data.currentQuestionIndex);
      setSelected("");
      selectedRef.current = "";
      setTime(data.timePerQuestion || 30);
    } catch (err) {
      setError(err.message || "Unable to submit your answer.");
    } finally {
      submitting.current = false;
    }
  };

  useEffect(() => {
    if (!question || loading || error || submitting.current) return;

    if (time <= 0) {
      submitAnswer(null);
      return;
    }

    const timer = setTimeout(() => {
      setTime((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [time, question, loading, error]);

  const handleNext = () => {
    submitAnswer(selectedRef.current);
  };

  if (loading) {
    return (
      <div className="quiz-page">
        <div className="quiz-loading">
          Loading your quiz...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-page">
        <header className="quiz-navbar">
          <Link to="/dashboard" className="nav-brand">
            <span className="small-logo">Q</span>
            QuizMaster
          </Link>

          <span className="quiz-nav-title">
            Quiz
          </span>

          <button
            className="exit-button"
            onClick={() => navigate("/dashboard")}
          >
            Exit quiz
          </button>
        </header>

        <main className="quiz-container">
          <div className="quiz-card quiz-error-card">
            <div className="quiz-error-icon">!</div>

            <h2>Unable to continue quiz</h2>

            <p>
              {error}
            </p>

            <p className="quiz-error-description">
              Your answer could not be submitted. Please return
              to the dashboard and try again.
            </p>

            <div className="quiz-error-actions">
              <button
                className="next-button"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard →
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!question || !session) {
    return (
      <div className="quiz-page">
        <main className="quiz-container">
          <div className="quiz-card quiz-error-card">
            <div className="quiz-error-icon">!</div>
            <h2>Unable to load question</h2>
            <p>Please return to the dashboard and try again.</p>

            <button
              className="next-button"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard →
            </button>
          </div>
        </main>
      </div>
    );
  }

  const totalQuestions = session.totalQuestions || 15;
  const categoryName = quiz.category?.name || quiz.category || "Quiz";

  return (
    <div className="quiz-page">
      <header className="quiz-navbar">
        <Link to="/dashboard" className="nav-brand">
          <span className="small-logo">Q</span>
          QuizMaster
        </Link>

        <span className="quiz-nav-title">
          {categoryName} Quiz
        </span>

        <button
          className="exit-button"
          onClick={() => navigate("/dashboard")}
        >
          Exit quiz
        </button>
      </header>

      <main className="quiz-container">
        <div className="quiz-card">
          <div className="quiz-top">
            <div>
              <span className="question-count">
                Question {current + 1} of {totalQuestions}
              </span>

              <p className="quiz-category">{categoryName}</p>
            </div>

            <div className={`timer ${time <= 10 ? "timer-warning" : ""}`}>
              <span>◷</span>
              0:{String(time).padStart(2, "0")}
              <small> sec left</small>
            </div>
          </div>

          <div className="progress-segments">
            {Array.from({ length: totalQuestions }).map((_, index) => (
              <div
                key={index}
                className={index <= current ? "segment active" : "segment"}
              />
            ))}
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${((current + 1) / totalQuestions) * 100}%`,
              }}
            />
          </div>

          <h2 className="question-title">
            {question.question}
          </h2>

          <p className="answer-instruction">
            Choose the correct answer
          </p>

          <div className="answer-options">
            {question.options.map((option, index) => (
              <button
                key={index}
                className={`answer-option ${
                  selected === option ? "selected" : ""
                }`}
                onClick={() => {
                  setSelected(option);
                  selectedRef.current = option;
                }}
                disabled={submitting.current}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span>{option}</span>

                <span className="option-check">
                  {selected === option ? "✓" : ""}
                </span>
              </button>
            ))}
          </div>

          <div className="quiz-bottom">
            <p>Moves on automatically when time runs out</p>

            <button
              className="next-button"
              onClick={handleNext}
              disabled={submitting.current}
            >
              {current === totalQuestions - 1
                ? "Finish quiz →"
                : "Next question →"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Quiz;