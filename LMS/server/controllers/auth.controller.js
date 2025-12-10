import jwt from 'jsonwebtoken'
import { User } from '../models/user.models.js'

// Generate JWT Token
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'your-secret-key', {
        expiresIn: '7d'
    })
}

// Register User
export const registerUser = async (req, res) => {
    try {
        const {
            fullName = '',
            email = '',
            password = '',
            confirmPassword,
            role
        } = req.body

        const sanitizedFullName = fullName.trim()
        const sanitizedEmail = email.trim().toLowerCase()
        const finalPassword = password.trim()
        const finalConfirmPassword = (confirmPassword ?? password).trim()

        // Validation
        if (!sanitizedFullName || !sanitizedEmail || !finalPassword || !finalConfirmPassword) {
            return res.status(400).json({ message: 'Please provide all required fields' })
        }

        if (finalPassword !== finalConfirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match' })
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: sanitizedEmail })
        if (existingUser) {
            return res.status(409).json({ message: 'Email already registered' })
        }

        // Create new user
        const newUser = new User({
            fullName: sanitizedFullName,
            email: sanitizedEmail,
            password: finalPassword,
            role: role || 'student'
        })

        await newUser.save()

        const token = generateToken(newUser._id, newUser.role)

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                role: newUser.role
            }
        })
    } catch (error) {
        console.error('Registration error:', error)
        res.status(500).json({ message: 'Server error during registration' })
    }
}

// Login User
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        // Validation
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' })
        }

        // Find user
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' })
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(403).json({ message: 'Your account has been deactivated' })
        }

        // Compare passwords
        const isPasswordValid = await user.comparePassword(password)
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password' })
        }

        const token = generateToken(user._id, user.role)

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                profilePicture: user.profilePicture
            }
        })
    } catch (error) {
        console.error('Login error:', error)
        res.status(500).json({ message: 'Server error during login' })
    }
}

// Get Current User
export const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                profilePicture: user.profilePicture,
                bio: user.bio,
                phone: user.phone,
                department: user.department
            }
        })
    } catch (error) {
        console.error('Get user error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}

// Update User Profile
export const updateUserProfile = async (req, res) => {
    try {
        const { fullName, bio, phone, department, profilePicture } = req.body
        const userId = req.user.id

        const user = await User.findByIdAndUpdate(
            userId,
            {
                fullName: fullName || undefined,
                bio: bio || undefined,
                phone: phone || undefined,
                department: department || undefined,
                profilePicture: profilePicture || undefined,
                updatedAt: new Date()
            },
            { new: true, runValidators: true }
        )

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                profilePicture: user.profilePicture,
                bio: user.bio,
                phone: user.phone,
                department: user.department
            }
        })
    } catch (error) {
        console.error('Update profile error:', error)
        res.status(500).json({ message: 'Server error during profile update' })
    }
}

// Get All Users (Admin only)
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password')
        res.status(200).json({ users })
    } catch (error) {
        console.error('Get users error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}

// Delete User (Admin only)
export const deleteUser = async (req, res) => {
    try {
        const { userId } = req.params
        const user = await User.findByIdAndDelete(userId)

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({ message: 'User deleted successfully' })
    } catch (error) {
        console.error('Delete user error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}
