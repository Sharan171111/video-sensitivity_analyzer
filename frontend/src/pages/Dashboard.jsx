import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Dashboard.css';

const Dashboard = () => {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        processing: 0,
        completed: 0,
        safe: 0,
        flagged: 0
    });
    const { user } = useAuth();

    useEffect(() => {
        fetchVideos();

        // Connect to Socket.io for real-time updates
        const socket = io('http://localhost:5000');

        socket.on('connect', () => {
            console.log('Connected to server');
            socket.emit('join', user._id);
        });

        socket.on('video:uploaded', (data) => {
            console.log('New video uploaded:', data);
            fetchVideos();
        });

        socket.on('video:progress', (data) => {
            console.log('Progress update:', data);

            setVideos(prevVideos =>
                prevVideos.map(video =>
                    video._id === data.videoId
                        ? {
                            ...video,
                            status: data.status,
                            processingProgress: data.progress,
                            classification: data.classification,
                            sensitivityScore: data.sensitivityScore
                        }
                        : video
                )
            );
        });

        return () => {
            socket.disconnect();
        };
    }, [user._id]);

    const fetchVideos = async () => {
        try {
            const response = await api.get('/videos');
            setVideos(response.data.videos);
            calculateStats(response.data.videos);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch videos:', error);
            setLoading(false);
        }
    };

    const calculateStats = (videoList) => {
        const stats = {
            total: videoList.length,
            processing: videoList.filter(v => v.status === 'processing' || v.status === 'pending').length,
            completed: videoList.filter(v => v.status === 'completed').length,
            safe: videoList.filter(v => v.classification === 'safe').length,
            flagged: videoList.filter(v => v.classification === 'flagged').length
        };
        setStats(stats);
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { class: 'badge-info', icon: '⏳', text: 'Pending' },
            processing: { class: 'badge-warning', icon: '⚙️', text: 'Processing' },
            completed: { class: 'badge-success', icon: '✅', text: 'Completed' },
            failed: { class: 'badge-danger', icon: '❌', text: 'Failed' }
        };
        const badge = badges[status] || badges.pending;
        return (
            <span className={`badge ${badge.class}`}>
                {badge.icon} {badge.text}
            </span>
        );
    };

    const getClassificationBadge = (classification) => {
        if (classification === 'safe') {
            return <span className="badge badge-success">✓ Safe</span>;
        } else if (classification === 'flagged') {
            return <span className="badge badge-danger">⚠ Flagged</span>;
        }
        return <span className="badge badge-info">? Unknown</span>;
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="container">
                    <div className="loading-state">
                        <div className="spinner-large"></div>
                        <p>Loading dashboard...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="container">
                <div className="dashboard-header fade-in">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Real-time video processing overview</p>
                    </div>
                    {(user.role === 'editor' || user.role === 'admin') && (
                        <Link to="/upload" className="btn btn-primary">
                            ⬆️ Upload Video
                        </Link>
                    )}
                </div>

                <div className="stats-grid slide-in">
                    <div className="stat-card card">
                        <div className="stat-icon">📊</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.total}</div>
                            <div className="stat-label">Total Videos</div>
                        </div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon">⚙️</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.processing}</div>
                            <div className="stat-label">Processing</div>
                        </div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.completed}</div>
                            <div className="stat-label">Completed</div>
                        </div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon">✓</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.safe}</div>
                            <div className="stat-label">Safe Content</div>
                        </div>
                    </div>

                    <div className="stat-card card">
                        <div className="stat-icon">⚠️</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.flagged}</div>
                            <div className="stat-label">Flagged Content</div>
                        </div>
                    </div>
                </div>

                <div className="recent-videos">
                    <div className="section-header">
                        <h2>Recent Activity</h2>
                        <Link to="/library" className="btn btn-secondary">
                            View All →
                        </Link>
                    </div>

                    {videos.length === 0 ? (
                        <div className="empty-state card">
                            <div className="empty-icon">📹</div>
                            <h3>No videos yet</h3>
                            <p>Upload your first video to get started</p>
                            {(user.role === 'editor' || user.role === 'admin') && (
                                <Link to="/upload" className="btn btn-primary">
                                    Upload Video
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="video-list">
                            {videos.slice(0, 5).map(video => (
                                <div key={video._id} className="video-item card fade-in">
                                    <div className="video-item-header">
                                        <div className="video-item-info">
                                            <h3>{video.originalName}</h3>
                                            <div className="video-item-meta">
                                                <span>{new Date(video.uploadedAt).toLocaleDateString()}</span>
                                                <span>•</span>
                                                <span>{(video.size / (1024 * 1024)).toFixed(2)} MB</span>
                                            </div>
                                        </div>
                                        <div className="video-item-badges">
                                            {getStatusBadge(video.status)}
                                            {video.classification !== 'unknown' && getClassificationBadge(video.classification)}
                                        </div>
                                    </div>

                                    {(video.status === 'processing' || video.status === 'pending') && (
                                        <div className="video-progress">
                                            <div className="progress-info">
                                                <span>Processing...</span>
                                                <span>{video.processingProgress}%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: `${video.processingProgress}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )}

                                    {video.status === 'completed' && video.sensitivityScore !== undefined && (
                                        <div className="sensitivity-score">
                                            <span>Sensitivity Score:</span>
                                            <div className="score-bar">
                                                <div
                                                    className="score-fill"
                                                    style={{
                                                        width: `${video.sensitivityScore}%`,
                                                        background: video.sensitivityScore > 50
                                                            ? 'linear-gradient(90deg, var(--danger-500), var(--danger-600))'
                                                            : 'linear-gradient(90deg, var(--success-500), var(--success-600))'
                                                    }}
                                                ></div>
                                            </div>
                                            <span className="score-value">{video.sensitivityScore}/100</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
