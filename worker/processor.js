import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { io as ioClient } from 'socket.io-client';
import GeminiService from './geminiService.js';

// Load environment variables from backend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

// Video model (same as backend)
const videoSchema = new mongoose.Schema({
    filename: String,
    originalName: String,
    size: Number,
    duration: Number,
    mimeType: String,
    path: String,
    userId: mongoose.Schema.Types.ObjectId,
    status: String,
    processingProgress: Number,
    classification: String,
    sensitivityScore: Number,
    analysisDetails: String,
    errorMessage: String,
    uploadedAt: Date,
    processedAt: Date
});

const Video = mongoose.model('Video', videoSchema);

// Initialize Gemini service
const geminiService = new GeminiService(process.env.GEMINI_API_KEY);

// Socket.io client for real-time updates
const socket = ioClient(`http://localhost:${process.env.PORT || 5000}`);

socket.on('connect', () => {
    console.log('✅ Connected to backend server via Socket.io');
});

socket.on('disconnect', () => {
    console.log('❌ Disconnected from backend server');
});

/**
 * Extract frames from video using FFmpeg
 */
async function extractFrames(videoPath, outputDir, numFrames = 3) {
    return new Promise((resolve, reject) => {
        // Create output directory
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Get video duration first
        ffmpeg.ffprobe(videoPath, (err, metadata) => {
            if (err) {
                return reject(err);
            }

            const duration = metadata.format.duration;
            const interval = duration / (numFrames + 1);
            const framePaths = [];

            let framesExtracted = 0;

            // Extract frames at intervals
            for (let i = 1; i <= numFrames; i++) {
                const timestamp = interval * i;
                const outputPath = path.join(outputDir, `frame-${i}.jpg`);

                ffmpeg(videoPath)
                    .screenshots({
                        timestamps: [timestamp],
                        filename: `frame-${i}.jpg`,
                        folder: outputDir,
                        size: '640x480'
                    })
                    .on('end', () => {
                        framePaths.push(outputPath);
                        framesExtracted++;

                        if (framesExtracted === numFrames) {
                            resolve(framePaths);
                        }
                    })
                    .on('error', (error) => {
                        reject(error);
                    });
            }
        });
    });
}

/**
 * Process a single video
 */
async function processVideo(video) {
    const framesDir = path.join(__dirname, 'temp', video._id.toString());

    try {
        console.log(`\n🎬 Processing video: ${video.originalName}`);

        // Update status to processing
        video.status = 'processing';
        video.processingProgress = 10;
        await video.save();

        // Emit progress update
        emitProgress(video, 10, 'Extracting frames...');

        // Extract frames
        const framePaths = await extractFrames(video.path, framesDir, 3);
        console.log(`✅ Extracted ${framePaths.length} frames`);

        video.processingProgress = 40;
        await video.save();
        emitProgress(video, 40, 'Analyzing content with AI...');

        // Analyze frames with Gemini
        const analysis = await geminiService.analyzeFrames(framePaths);

        video.processingProgress = 80;
        await video.save();
        emitProgress(video, 80, 'Finalizing analysis...');

        // Update video with results
        video.classification = analysis.classification;
        video.sensitivityScore = analysis.score;
        video.analysisDetails = analysis.details;
        video.status = 'completed';
        video.processingProgress = 100;
        video.processedAt = new Date();
        await video.save();

        emitProgress(video, 100, 'Processing complete!');

        console.log(`✅ Video processed: ${analysis.classification} (score: ${analysis.score})`);

        // Clean up frames
        if (fs.existsSync(framesDir)) {
            fs.rmSync(framesDir, { recursive: true, force: true });
        }
    } catch (error) {
        console.error(`❌ Error processing video ${video.originalName}:`, error);

        // Update video with error
        video.status = 'failed';
        video.errorMessage = error.message;
        await video.save();

        emitProgress(video, 0, `Error: ${error.message}`);

        // Clean up frames
        if (fs.existsSync(framesDir)) {
            fs.rmSync(framesDir, { recursive: true, force: true });
        }
    }
}

/**
 * Emit progress update via Socket.io
 */
function emitProgress(video, progress, message) {
    socket.emit('video:progress', {
        videoId: video._id,
        userId: video.userId,
        progress,
        status: video.status,
        message,
        classification: video.classification,
        sensitivityScore: video.sensitivityScore
    });
}

/**
 * Poll for pending videos
 */
async function pollForVideos() {
    try {
        const pendingVideos = await Video.find({ status: 'pending' })
            .sort({ uploadedAt: 1 })
            .limit(5);

        if (pendingVideos.length > 0) {
            console.log(`\n📋 Found ${pendingVideos.length} pending video(s)`);

            for (const video of pendingVideos) {
                await processVideo(video);
            }
        }
    } catch (error) {
        console.error('Polling error:', error);
    }
}

/**
 * Start worker
 */
async function startWorker() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB connected');

        // Test Gemini connection
        await geminiService.testConnection();

        console.log('\n🚀 Video processing worker started');
        console.log(`📊 Polling interval: ${process.env.WORKER_POLL_INTERVAL || 5000}ms`);

        // Start polling
        const pollInterval = parseInt(process.env.WORKER_POLL_INTERVAL) || 5000;
        setInterval(pollForVideos, pollInterval);

        // Process immediately on start
        pollForVideos();
    } catch (error) {
        console.error('❌ Worker startup error:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down worker...');
    await mongoose.connection.close();
    socket.close();
    process.exit(0);
});

// Start the worker
startWorker();
