import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="home-container">
            <div className="home-background">
                <div className="gradient-orb orb-1"></div>
                <div className="gradient-orb orb-2"></div>
                <div className="gradient-orb orb-3"></div>
            </div>

            <div className="home-content">
                <div className="hero-section fade-in">
                    <div className="hero-icon">🎬</div>
                    <h1 className="hero-title">
                        AI-Powered Video
                        <br />
                        Content Analysis
                    </h1>
                    <p className="hero-subtitle">
                        Upload, analyze, and stream your videos with advanced AI-powered
                        <br />
                        sensitivity detection and real-time processing updates
                    </p>

                    <div className="hero-actions">
                        {user ? (
                            <>
                                <Link to="/dashboard" className="btn btn-primary btn-lg">
                                    Go to Dashboard
                                </Link>
                                <Link to="/library" className="btn btn-secondary btn-lg">
                                    Browse Library
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to="/register" className="btn btn-primary btn-lg">
                                    Get Started
                                </Link>
                                <Link to="/login" className="btn btn-secondary btn-lg">
                                    Sign In
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                <div className="features-section slide-in">
                    <div className="feature-card card-glass">
                        <div className="feature-icon">🤖</div>
                        <h3>AI-Powered Analysis</h3>
                        <p>Advanced Gemini AI analyzes video content for sensitive material with high accuracy</p>
                    </div>

                    <div className="feature-card card-glass">
                        <div className="feature-icon">⚡</div>
                        <h3>Real-Time Updates</h3>
                        <p>Watch processing progress live with Socket.io powered real-time notifications</p>
                    </div>

                    <div className="feature-card card-glass">
                        <div className="feature-icon">🎥</div>
                        <h3>Seamless Streaming</h3>
                        <p>Stream videos with HTTP range request support for smooth playback experience</p>
                    </div>

                    <div className="feature-card card-glass">
                        <div className="feature-icon">🔒</div>
                        <h3>Secure & Private</h3>
                        <p>Multi-tenant architecture with role-based access control for complete data isolation</p>
                    </div>
                </div>

                <div className="stats-section slide-in">
                    <div className="stat-item">
                        <div className="stat-number">500MB</div>
                        <div className="stat-label">Max File Size</div>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="stat-item">
                        <div className="stat-number">1-5 min</div>
                        <div className="stat-label">Processing Time</div>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="stat-item">
                        <div className="stat-number">100%</div>
                        <div className="stat-label">Secure</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
