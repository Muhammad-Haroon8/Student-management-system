import express from 'express'
import {
    submitAssignment,
    getStudentSubmissions,
    getCourseSubmissions,
    gradeSubmission,
    getSubmissionStats
} from '../controllers/submission.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const router = express.Router()

// Student routes
router.post('/submit', authenticate, authorize('student', 'admin'), submitAssignment)
router.get('/course/:courseId/student', authenticate, authorize('student', 'admin'), getStudentSubmissions)

// Instructor/Admin routes
router.get('/course/:courseId', authenticate, authorize('instructor', 'admin'), getCourseSubmissions)
router.put('/:submissionId/grade', authenticate, authorize('instructor', 'admin'), gradeSubmission)
router.get('/stats/:courseId', authenticate, authorize('instructor', 'admin'), getSubmissionStats)

export default router
