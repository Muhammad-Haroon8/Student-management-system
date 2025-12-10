import { Enrollment } from '../models/enrollment.models.js'
import { Course } from '../models/courses.models.js'
import { User } from '../models/user.models.js'

// Enroll student in course
export const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body
        const studentId = req.user.id

        // Check if course exists
        const course = await Course.findById(courseId)
        if (!course) {
            return res.status(404).json({ message: 'Course not found' })
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({ studentId, courseId })
        if (existingEnrollment) {
            return res.status(409).json({ message: 'Already enrolled in this course' })
        }

        // Create enrollment
        const enrollment = new Enrollment({
            studentId,
            courseId,
            status: 'active'
        })

        await enrollment.save()

        res.status(201).json({
            message: 'Successfully enrolled in course',
            enrollment
        })
    } catch (error) {
        console.error('Enrollment error:', error)
        res.status(500).json({ message: 'Server error during enrollment' })
    }
}

// Get student's enrolled courses
export const getStudentCourses = async (req, res) => {
    try {
        const studentId = req.user.id

        const enrollments = await Enrollment.find({ studentId })
            .populate('courseId')
            .populate('studentId', 'fullName email')

        res.status(200).json({ enrollments })
    } catch (error) {
        console.error('Get courses error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}

// Get course enrollments (instructor/admin)
export const getCourseEnrollments = async (req, res) => {
    try {
        const { courseId } = req.params

        const enrollments = await Enrollment.find({ courseId })
            .populate('studentId', 'fullName email')
            .populate('courseId')

        res.status(200).json({ enrollments })
    } catch (error) {
        console.error('Get enrollments error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}

// Update enrollment progress
export const updateEnrollmentProgress = async (req, res) => {
    try {
        const { enrollmentId } = req.params
        const { completionPercentage, status, grade } = req.body

        const enrollment = await Enrollment.findByIdAndUpdate(
            enrollmentId,
            {
                completionPercentage: completionPercentage || undefined,
                status: status || undefined,
                grade: grade || undefined,
                lastAccessedAt: new Date()
            },
            { new: true, runValidators: true }
        )

        if (!enrollment) {
            return res.status(404).json({ message: 'Enrollment not found' })
        }

        res.status(200).json({
            message: 'Enrollment updated successfully',
            enrollment
        })
    } catch (error) {
        console.error('Update enrollment error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}

// Drop course
export const dropCourse = async (req, res) => {
    try {
        const { enrollmentId } = req.params
        const studentId = req.user.id

        const enrollment = await Enrollment.findById(enrollmentId)
        if (!enrollment) {
            return res.status(404).json({ message: 'Enrollment not found' })
        }

        // Verify ownership
        if (enrollment.studentId.toString() !== studentId) {
            return res.status(403).json({ message: 'Unauthorized' })
        }

        enrollment.status = 'dropped'
        await enrollment.save()

        res.status(200).json({
            message: 'Course dropped successfully',
            enrollment
        })
    } catch (error) {
        console.error('Drop course error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}

// Get enrollment statistics
export const getEnrollmentStats = async (req, res) => {
    try {
        const { courseId } = req.params

        const totalEnrollments = await Enrollment.countDocuments({ courseId })
        const activeEnrollments = await Enrollment.countDocuments({ 
            courseId, 
            status: 'active' 
        })
        const completedEnrollments = await Enrollment.countDocuments({ 
            courseId, 
            status: 'completed' 
        })

        const avgCompletion = await Enrollment.aggregate([
            { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
            { $group: { _id: null, avgProgress: { $avg: '$completionPercentage' } } }
        ])

        res.status(200).json({
            totalEnrollments,
            activeEnrollments,
            completedEnrollments,
            averageCompletion: avgCompletion[0]?.avgProgress || 0
        })
    } catch (error) {
        console.error('Stats error:', error)
        res.status(500).json({ message: 'Server error' })
    }
}
