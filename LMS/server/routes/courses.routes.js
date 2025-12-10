import express from 'express'
import { addCourse, getAllCourses, updateCourse, deleteCourse, addMaterial, deleteMaterial } from '../controllers/courses.controllers.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const router = express.Router()

// Public routes
router.get('/', getAllCourses)
router.get('/all-courses', getAllCourses)

// Protected routes (instructor/admin)
router.post('/', authenticate, authorize('instructor', 'admin'), addCourse)
router.post('/add-course', authenticate, authorize('instructor', 'admin'), addCourse)
router.put('/:courseId', authenticate, authorize('instructor', 'admin'), updateCourse)
router.delete('/:courseId', authenticate, authorize('instructor', 'admin'), deleteCourse)
router.get('/:courseId', getAllCourses)

// Material routes
router.post('/:courseId/materials', authenticate, authorize('instructor', 'admin'), addMaterial)
router.delete('/:courseId/materials/:materialId', authenticate, authorize('instructor', 'admin'), deleteMaterial)

export default router
