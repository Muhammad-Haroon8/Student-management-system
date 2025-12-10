import express from 'express'
import {
    enrollCourse,
    getStudentCourses,
    getCourseEnrollments,
    updateEnrollmentProgress,
    dropCourse,
    getEnrollmentStats
} from '../controllers/enrollment.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const router = express.Router()

// Student routes
router.post('/enroll', authenticate, authorize('student', 'admin'), enrollCourse)
router.get('/my-courses', authenticate, authorize('student', 'admin'), getStudentCourses)
router.get('/student/courses', authenticate, authorize('student', 'admin'), getStudentCourses)

// Instructor/Admin routes
router.get('/course/:courseId', authenticate, authorize('instructor', 'admin'), getCourseEnrollments)
router.get('/stats/:courseId', authenticate, authorize('instructor', 'admin'), getEnrollmentStats)

// Student routes with ID parameters (must come after specific routes)
router.put('/:enrollmentId', authenticate, authorize('student'), updateEnrollmentProgress)
router.put('/:enrollmentId/drop', authenticate, authorize('student'), dropCourse)

export default router
