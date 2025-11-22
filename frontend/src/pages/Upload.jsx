import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Upload.css';

const Upload = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleFileSelect = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        // Validate file type
        const validTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
        if (!validTypes.includes(file.type)) {
            setError('Invalid file type. Please upload a video file (mp4, avi, mov, mkv, mpeg)');
            return;
        }

        // Validate file size (500MB)
        const maxSize = 500 * 1024 * 1024;
        if (file.size > maxSize) {
            setError('File too large. Maximum size is 500MB');
            return;
        }

        setSelectedFile(file);
        setError('');
        setSuccess(false);
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setUploading(true);
        setError('');
        setUploadProgress(0);

        const formData = new FormData();
        formData.append('video', selectedFile);

        try {
            await api.post('/videos/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (progressEvent) => {
                    const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(progress);
                }
            });

            setSuccess(true);
            setSelectedFile(null);
            setUploadProgress(0);

            // Redirect to dashboard after 2 seconds
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Upload failed. Please try again.');
            setUploadProgress(0);
        } finally {
            setUploading(false);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <div className="upload-container">
            <div className="container">
                <div className="upload-header fade-in">
                    <h1>Upload Video</h1>
                    <p>Upload your video for AI-powered content analysis</p>
                </div>

                <div className="upload-content">
                    <div className="upload-card card-glass slide-in">
                        {!selectedFile ? (
                            <div className="upload-dropzone">
                                <input
                                    type="file"
                                    id="video-upload"
                                    accept="video/*"
                                    onChange={handleFileSelect}
                                    className="upload-input"
                                />
                                <label htmlFor="video-upload" className="upload-label">
                                    <div className="upload-icon">📹</div>
                                    <h3>Choose a video file</h3>
                                    <p>or drag and drop here</p>
                                    <div className="upload-info">
                                        <span className="badge badge-info">MP4</span>
                                        <span className="badge badge-info">AVI</span>
                                        <span className="badge badge-info">MOV</span>
                                        <span className="badge badge-info">MKV</span>
                                    </div>
                                    <p className="upload-limit">Maximum file size: 500MB</p>
                                </label>
                            </div>
                        ) : (
                            <div className="upload-preview">
                                <div className="file-info">
                                    <div className="file-icon">🎬</div>
                                    <div className="file-details">
                                        <h3>{selectedFile.name}</h3>
                                        <p>{formatFileSize(selectedFile.size)}</p>
                                    </div>
                                    {!uploading && !success && (
                                        <button
                                            onClick={() => setSelectedFile(null)}
                                            className="btn btn-secondary btn-sm"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>

                                {uploading && (
                                    <div className="upload-progress-container">
                                        <div className="progress-info">
                                            <span>Uploading...</span>
                                            <span>{uploadProgress}%</span>
                                        </div>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{ width: `${uploadProgress}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                )}

                                {success && (
                                    <div className="upload-success">
                                        <div className="success-icon">✅</div>
                                        <h3>Upload Successful!</h3>
                                        <p>Your video is now being processed...</p>
                                        <p className="redirect-info">Redirecting to dashboard...</p>
                                    </div>
                                )}

                                {!uploading && !success && (
                                    <button
                                        onClick={handleUpload}
                                        className="btn btn-primary btn-block"
                                    >
                                        Start Upload
                                    </button>
                                )}
                            </div>
                        )}

                        {error && (
                            <div className="alert alert-error">
                                <span>⚠️</span>
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="upload-sidebar slide-in">
                        <div className="info-card card">
                            <h3>📊 What happens next?</h3>
                            <div className="process-steps">
                                <div className="process-step">
                                    <div className="step-number">1</div>
                                    <div className="step-content">
                                        <h4>Upload</h4>
                                        <p>Your video is securely uploaded to our servers</p>
                                    </div>
                                </div>
                                <div className="process-step">
                                    <div className="step-number">2</div>
                                    <div className="step-content">
                                        <h4>Analysis</h4>
                                        <p>AI analyzes frames for sensitive content</p>
                                    </div>
                                </div>
                                <div className="process-step">
                                    <div className="step-number">3</div>
                                    <div className="step-content">
                                        <h4>Classification</h4>
                                        <p>Video is classified as safe or flagged</p>
                                    </div>
                                </div>
                                <div className="process-step">
                                    <div className="step-number">4</div>
                                    <div className="step-content">
                                        <h4>Ready</h4>
                                        <p>Stream your video with full details</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="info-card card">
                            <h3>ℹ️ Guidelines</h3>
                            <ul className="guidelines-list">
                                <li>Supported formats: MP4, AVI, MOV, MKV, MPEG</li>
                                <li>Maximum file size: 500MB</li>
                                <li>Processing time: 1-5 minutes</li>
                                <li>Real-time progress updates available</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Upload;
