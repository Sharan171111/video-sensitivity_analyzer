import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import VideoPlayer from '../components/VideoPlayer';
import './VideoLibrary.css';

const VideoLibrary = () => {
    const [videos, setVideos] = useState([]);
    const [filteredVideos, setFilteredVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [filters, setFilters] = useState({
        status: 'all',
        classification: 'all',
        search: ''
    });
    const { user } = useAuth();

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [filters, videos]);

    const fetchVideos = async () => {
        try {
            const response = await api.get('/videos');
            setVideos(response.data.videos);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch videos:', error);
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...videos];

        if (filters.status !== 'all') {
            filtered = filtered.filter(v => v.status === filters.status);
        }

        if (filters.classification !== 'all') {
            filtered = filtered.filter(v => v.classification === filters.classification);
        }

        if (filters.search) {
            filtered = filtered.filter(v =>
                v.originalName.toLowerCase().includes(filters.search.toLowerCase())
            );
        }

        setFilteredVideos(filtered);
    };

    const handleDelete = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video?')) {
            return;
        }

        try {
            await api.delete(`/videos/${videoId}`);
            setVideos(videos.filter(v => v._id !== videoId));
            if (selectedVideo?._id === videoId) {
                setSelectedVideo(null);
            }
        } catch (error) {
            console.error('Failed to delete video:', error);
            alert('Failed to delete video');
        }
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
            <div className="library-container">
                <div className="container">
                    <div className="loading-state">
                        <div className="spinner-large"></div>
                        <p>Loading library...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="library-container">
            <div className="container">
                <div className="library-header fade-in">
                    <h1>Video Library</h1>
                    <p>Browse and manage your video collection</p>
                </div>

                <div className="library-filters slide-in">
                    <div className="filter-group">
                        <label>Search</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="Search videos..."
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        />
                    </div>

                    <div className="filter-group">
                        <label>Status</label>
                        <select
                            className="input"
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Classification</label>
                        <select
                            className="input"
                            value={filters.classification}
                            onChange={(e) => setFilters({ ...filters, classification: e.target.value })}
                        >
                            <option value="all">All Classifications</option>
                            <option value="safe">Safe</option>
                            <option value="flagged">Flagged</option>
                            <option value="unknown">Unknown</option>
                        </select>
                    </div>

                    <div className="filter-results">
                        <span className="badge badge-purple">
                            {filteredVideos.length} {filteredVideos.length === 1 ? 'video' : 'videos'}
                        </span>
                    </div>
                </div>

                {filteredVideos.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-icon">🎬</div>
                        <h3>No videos found</h3>
                        <p>Try adjusting your filters or upload a new video</p>
                    </div>
                ) : (
                    <div className="video-grid">
                        {filteredVideos.map(video => (
                            <div key={video._id} className="video-card card fade-in">
                                <div className="video-card-header">
                                    <div className="video-thumbnail">
                                        <div className="thumbnail-placeholder">
                                            🎬
                                        </div>
                                        {video.status === 'completed' && (
                                            <button
                                                className="play-button"
                                                onClick={() => setSelectedVideo(video)}
                                            >
                                                ▶
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="video-card-body">
                                    <h3 className="video-title">{video.originalName}</h3>

                                    <div className="video-meta">
                                        <span>{new Date(video.uploadedAt).toLocaleDateString()}</span>
                                        <span>•</span>
                                        <span>{(video.size / (1024 * 1024)).toFixed(2)} MB</span>
                                    </div>

                                    <div className="video-badges">
                                        {getStatusBadge(video.status)}
                                        {video.classification !== 'unknown' && getClassificationBadge(video.classification)}
                                    </div>

                                    {video.status === 'completed' && video.analysisDetails && (
                                        <div className="video-analysis">
                                            <p className="analysis-text">{video.analysisDetails.substring(0, 100)}...</p>
                                        </div>
                                    )}

                                    {(user.role === 'editor' || user.role === 'admin') && (
                                        <div className="video-actions">
                                            {video.status === 'completed' && (
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => setSelectedVideo(video)}
                                                >
                                                    ▶ Play
                                                </button>
                                            )}
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDelete(video._id)}
                                            >
                                                🗑 Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {selectedVideo && (
                <VideoPlayer
                    video={selectedVideo}
                    onClose={() => setSelectedVideo(null)}
                />
            )}
        </div>
    );
};

export default VideoLibrary;
