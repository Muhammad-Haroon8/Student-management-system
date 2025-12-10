import mongoose from 'mongoose'

const submissionSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    materialId: {
        type: String,
        required: true
    },
    materialTitle: {
        type: String,
        required: true
    },
    submissionStatus: {
        type: String,
        enum: ['pending', 'submitted', 'graded'],
        default: 'pending'
    },
    submittedAt: {
        type: Date,
        default: null
    },
    grade: {
        type: String,
        default: null
    },
    feedback: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true })

export const Submission = mongoose.model('Submission', submissionSchema)
