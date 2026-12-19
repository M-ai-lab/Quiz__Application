import { Link, NavLink, useNavigate } from "react-router-dom";
import { getUser, logout } from "../services/api";

function Navbar() {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <span className="small-logo">Q</span>
        QuizMaster
      </Link>

      <div className="nav-links">
        <NavLink to="/dashboard">Categories</NavLink>
        <NavLink to="/history">History</NavLink>
        <NavLink to="/leaderboard">Leaderboard</NavLink>
      </div>

      <div className="nav-user">
        <span>
          {(user?.name || "U").charAt(0).toUpperCase()}
        </span>

        {user?.name || "User"}

        <button
          type="button"
          onClick={handleLogout}
          className="logout-button"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;