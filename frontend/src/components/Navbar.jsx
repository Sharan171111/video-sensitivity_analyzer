import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <div className="brand-icon">🎬</div>
                    <span className="brand-text">VideoAI</span>
                </Link>

                {user && (
                    <div className="navbar-menu">
                        <Link
                            to="/dashboard"
                            className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                        >
                            📊 Dashboard
                        </Link>
                        <Link
                            to="/library"
                            className={`nav-link ${isActive('/library') ? 'active' : ''}`}
                        >
                            📚 Library
                        </Link>
                        {(user.role === 'editor' || user.role === 'admin') && (
                            <Link
                                to="/upload"
                                className={`nav-link ${isActive('/upload') ? 'active' : ''}`}
                            >
                                ⬆️ Upload
                            </Link>
                        )}
                    </div>
                )}

                <div className="navbar-actions">
                    {user ? (
                        <>
                            <div className="user-info">
                                <div className="user-avatar">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="user-details">
                                    <div className="user-name">{user.name}</div>
                                    <div className="user-role badge badge-purple">
                                        {user.role}
                                    </div>
                                </div>
                            </div>
                            <button onClick={handleLogout} className="btn btn-secondary">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary">
                                Login
                            </Link>
                            <Link to="/register" className="btn btn-primary">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
