import mongoose from 'mongoose'

const enrollmentSchema = new mongoose.Schema({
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
    enrollmentDate: {
        type: Date,
        default: Date.now
    },
    completionPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'dropped'],
        default: 'active'
    },
    grade: {
        type: String,
        default: null
    },
    lastAccessedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true })

// Compound index for unique enrollment
enrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true })

export const Enrollment = mongoose.model('Enrollment', enrollmentSchema)
