import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Video from '../models/Video.js';
import upload from '../middleware/upload.js';
import { authenticate, requireEditor } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Upload video
router.post('/upload', ...requireEditor, upload.single('video'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No video file provided' });
        }

        // Create video record
        const video = new Video({
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimeType: req.file.mimetype,
            path: req.file.path,
            userId: req.userId,
            status: 'pending'
        });

        await video.save();

        // Emit socket event for new video
        if (req.app.get('io')) {
            req.app.get('io').to(`user-${req.userId}`).emit('video:uploaded', {
                videoId: video._id,
                filename: video.originalName
            });
        }

        res.status(201).json({
            message: 'Video uploaded successfully',
            video
        });
    } catch (error) {
        console.error('Upload error:', error);

        // Clean up file if database save failed
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({ error: 'Upload failed', details: error.message });
    }
});

// Get all videos for current user
router.get('/', authenticate, async (req, res) => {
    try {
        const { status, classification, search } = req.query;

        // Build query
        const query = {};

        // If not admin, restrict to own videos
        if (req.user.role !== 'admin') {
            query.userId = req.userId;
        }

        if (status) {
            query.status = status;
        }

        if (classification && classification !== 'all') {
            query.classification = classification;
        }

        if (search) {
            query.originalName = { $regex: search, $options: 'i' };
        }

        const videos = await Video.find(query)
            .sort({ uploadedAt: -1 })
            .select('-path'); // Don't expose file path to client

        res.json({
            count: videos.length,
            videos
        });
    } catch (error) {
        console.error('Get videos error:', error);
        res.status(500).json({ error: 'Failed to fetch videos' });
    }
});

// Get single video
router.get('/:id', authenticate, async (req, res) => {
    try {
        const video = await Video.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        res.json({ video });
    } catch (error) {
        console.error('Get video error:', error);
        res.status(500).json({ error: 'Failed to fetch video' });
    }
});

// Stream video with range request support
router.get('/:id/stream', authenticate, async (req, res) => {
    try {
        const video = await Video.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        if (video.status !== 'completed') {
            return res.status(400).json({ error: 'Video is not ready for streaming' });
        }

        const videoPath = video.path;

        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({ error: 'Video file not found' });
        }

        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            // Parse range header
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunkSize = (end - start) + 1;

            const file = fs.createReadStream(videoPath, { start, end });

            res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunkSize,
                'Content-Type': video.mimeType
            });

            file.pipe(res);
        } else {
            // No range, send entire file
            res.writeHead(200, {
                'Content-Length': fileSize,
                'Content-Type': video.mimeType
            });

            fs.createReadStream(videoPath).pipe(res);
        }
    } catch (error) {
        console.error('Stream error:', error);
        res.status(500).json({ error: 'Failed to stream video' });
    }
});

// Delete video
router.delete('/:id', ...requireEditor, async (req, res) => {
    try {
        const video = await Video.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Delete file
        if (fs.existsSync(video.path)) {
            fs.unlinkSync(video.path);
        }

        // Delete database record
        await Video.deleteOne({ _id: video._id });

        res.json({ message: 'Video deleted successfully' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete video' });
    }
});

export default router;
