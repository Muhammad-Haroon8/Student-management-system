import { Submission } from '../models/submission.models.js'
import { Course } from '../models/courses.models.js'

// Submit an assignment
export const submitAssignment = async (req, res) => {
    try {
        const { courseId, materialId, materialTitle } = req.body
        const studentId = req.user.id

        console.log('[SUBMISSION] Submitting assignment:', { studentId, courseId, materialId })

        // Check if submission already exists
        const existingSubmission = await Submission.findOne({
            studentId,
            courseId,
            materialId
        })

        if (existingSubmission) {
            // Update existing submission
            existingSubmission.submissionStatus = 'submitted'
            existingSubmission.submittedAt = new Date()
            await existingSubmission.save()
            console.log('[SUBMISSION] Assignment resubmitted:', materialId)
            return res.status(200).json({
                message: 'Assignment resubmitted successfully',
                submission: existingSubmission
            })
        }

        // Create new submission
        const submission = new Submission({
            studentId,
            courseId,
            materialId,
            materialTitle,
            submissionStatus: 'submitted',
            submittedAt: new Date()
        })

        await submission.save()
        console.log('[SUBMISSION] Assignment submitted successfully:', materialId)

        res.status(201).json({
            message: 'Assignment submitted successfully',
            submission
        })
    } catch (error) {
        console.error('[SUBMISSION] Submit error:', error)
        res.status(500).json({ message: 'Error submitting assignment', error: error.message })
    }
}

// Get student submissions for a course
export const getStudentSubmissions = async (req, res) => {
    try {
        const { courseId } = req.params
        const studentId = req.user.id

        console.log('[SUBMISSION] Fetching submissions for student:', studentId)

        const submissions = await Submission.find({
            studentId,
            courseId
        }).populate('courseId', 'courseName')

        res.status(200).json({ submissions })
    } catch (error) {
        console.error('[SUBMISSION] Fetch error:', error)
        res.status(500).json({ message: 'Error fetching submissions', error: error.message })
    }
}

// Get all submissions for a course (instructor)
export const getCourseSubmissions = async (req, res) => {
    try {
        const { courseId } = req.params

        console.log('[SUBMISSION] Fetching all submissions for course:', courseId)

        const submissions = await Submission.find({ courseId })
            .populate('studentId', 'fullName email')
            .populate('courseId', 'courseName')
            .sort({ submittedAt: -1 })

        res.status(200).json({ submissions })
    } catch (error) {
        console.error('[SUBMISSION] Fetch error:', error)
        res.status(500).json({ message: 'Error fetching submissions', error: error.message })
    }
}

// Grade a submission
export const gradeSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params
        const { grade, feedback } = req.body

        console.log('[SUBMISSION] Grading submission:', submissionId)

        const submission = await Submission.findByIdAndUpdate(
            submissionId,
            {
                grade,
                feedback: feedback || '',
                submissionStatus: 'graded'
            },
            { new: true }
        )

        if (!submission) {
            return res.status(404).json({ message: 'Submission not found' })
        }

        console.log('[SUBMISSION] Submission graded successfully:', submissionId)

        res.status(200).json({
            message: 'Submission graded successfully',
            submission
        })
    } catch (error) {
        console.error('[SUBMISSION] Grade error:', error)
        res.status(500).json({ message: 'Error grading submission', error: error.message })
    }
}

// Get submission statistics for a course
export const getSubmissionStats = async (req, res) => {
    try {
        const { courseId } = req.params

        const totalSubmissions = await Submission.countDocuments({ courseId })
        const submittedCount = await Submission.countDocuments({
            courseId,
            submissionStatus: { $in: ['submitted', 'graded'] }
        })
        const gradedCount = await Submission.countDocuments({
            courseId,
            submissionStatus: 'graded'
        })

        res.status(200).json({
            totalSubmissions,
            submittedCount,
            gradedCount,
            pendingCount: totalSubmissions - submittedCount
        })
    } catch (error) {
        console.error('[SUBMISSION] Stats error:', error)
        res.status(500).json({ message: 'Error fetching stats', error: error.message })
    }
}
