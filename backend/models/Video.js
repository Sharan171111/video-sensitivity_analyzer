import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true,
        unique: true
    },
    originalName: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    duration: {
        type: Number,
        default: 0
    },
    mimeType: {
        type: String,
        required: true
    },
    path: {
        type: String,
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending',
        index: true
    },
    processingProgress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    classification: {
        type: String,
        enum: ['safe', 'flagged', 'unknown'],
        default: 'unknown',
        index: true
    },
    sensitivityScore: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    analysisDetails: {
        type: String,
        default: ''
    },
    errorMessage: {
        type: String,
        default: ''
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    },
    processedAt: {
        type: Date
    }
});

// Index for efficient querying
videoSchema.index({ userId: 1, status: 1 });
videoSchema.index({ userId: 1, classification: 1 });

export default mongoose.model('Video', videoSchema);
