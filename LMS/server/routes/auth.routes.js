import express from 'express'
import {
    registerUser,
    loginUser,
    getCurrentUser,
    updateUserProfile,
    getAllUsers,
    deleteUser
} from '../controllers/auth.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const router = express.Router()

// Public routes
router.post('/register', registerUser)
router.post('/login', loginUser)

// Protected routes
router.get('/me', authenticate, getCurrentUser)
router.put('/profile', authenticate, updateUserProfile)

// Admin routes
router.get('/users', authenticate, authorize('admin'), getAllUsers)
router.delete('/users/:userId', authenticate, authorize('admin'), deleteUser)

export default router
