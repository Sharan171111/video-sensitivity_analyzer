import React, { useRef, useEffect } from 'react';
import './VideoPlayer.css';

const VideoPlayer = ({ video, onClose }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className="video-player-modal" onClick={handleBackdropClick}>
            <div className="video-player-container">
                <div className="player-header">
                    <div className="player-info">
                        <h2>{video.originalName}</h2>
                        <div className="player-meta">
                            <span className="badge badge-success">✓ {video.classification}</span>
                            <span>Sensitivity Score: {video.sensitivityScore}/100</span>
                        </div>
                    </div>
                    <button className="close-button" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div className="player-body">
                    <video
                        ref={videoRef}
                        controls
                        autoPlay
                        className="video-element"
                        src={`/api/videos/${video._id}/stream`}
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>

                {video.analysisDetails && (
                    <div className="player-details">
                        <h3>Analysis Details</h3>
                        <p>{video.analysisDetails}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoPlayer;
