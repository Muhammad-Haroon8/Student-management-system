import { Course } from '../models/courses.models.js'

export const getAllCourses = async (req, res) => {
    try {
        console.log('[COURSES] Fetching all courses...')
        const courses = await Course.find()
        console.log(`[COURSES] Found ${courses.length} courses`)
        res.json(courses)
    } catch (error) {
        console.error('[COURSES] Error fetching courses:', error.message, error.stack)
        res.status(500).json({ message: 'Error fetching courses', error: error.message })
    }
}

export const addCourse = async (req, res) => {
    try {
        const { courseName, courseDuration, difficultyLevel, courseInstructor, description, credits } = req.body

        if (!courseName || !courseDuration || !difficultyLevel) {
            return res.status(400).json({ message: 'Course name, duration, and difficulty level are required' })
        }

        const course = new Course({
            courseName,
            courseDuration,
            difficultyLevel,
            courseInstructor: courseInstructor || 'Instructor',
            description: description || '',
            credits: credits || 3
        })

        await course.save()
        res.status(201).json(course)
    } catch (error) {
        res.status(500).json({ message: 'Error creating course', error: error.message })
    }
}

export const updateCourse = async (req, res) => {
    try {
        const { courseId } = req.params
        const { courseName, courseDuration, difficultyLevel, description, credits } = req.body

        console.log('[COURSES] Updating course:', courseId, { courseName, courseDuration, difficultyLevel, description, credits })

        const course = await Course.findByIdAndUpdate(
            courseId,
            {
                courseName: courseName || undefined,
                courseDuration: courseDuration || undefined,
                difficultyLevel: difficultyLevel || undefined,
                description: description || undefined,
                credits: credits || undefined
            },
            { new: true, runValidators: true }
        )

        if (!course) {
            console.log('[COURSES] Course not found for update:', courseId)
            return res.status(404).json({ message: 'Course not found' })
        }

        console.log('[COURSES] Course updated successfully:', courseId)
        res.status(200).json({ message: 'Course updated successfully', course })
    } catch (error) {
        console.error('[COURSES] Update course error:', error)
        res.status(500).json({ message: 'Error updating course', error: error.message })
    }
}

export const deleteCourse = async (req, res) => {
    try {
        const { courseId } = req.params

        const course = await Course.findByIdAndDelete(courseId)

        if (!course) {
            return res.status(404).json({ message: 'Course not found' })
        }

        res.status(200).json({ message: 'Course deleted successfully' })
    } catch (error) {
        console.error('Delete course error:', error)
        res.status(500).json({ message: 'Error deleting course', error: error.message })
    }
}

export const addMaterial = async (req, res) => {
    try {
        const { courseId } = req.params
        const { title, type, description } = req.body

        console.log('[MATERIAL] Adding material to course:', courseId, { title, type, description })

        if (!title || !type) {
            return res.status(400).json({ message: 'Title and type are required' })
        }

        const course = await Course.findById(courseId)
        if (!course) {
            console.log('[MATERIAL] Course not found:', courseId)
            return res.status(404).json({ message: 'Course not found' })
        }

        console.log('[MATERIAL] Course found, current materials:', course.materials?.length || 0)

        if (!course.materials) {
            course.materials = []
        }

        const material = {
            _id: new Date().getTime().toString(),
            title,
            type,
            description: description || '',
            createdAt: new Date()
        }

        course.materials.push(material)
        console.log('[MATERIAL] Material pushed, saving course...')
        const savedCourse = await course.save()
        console.log('[MATERIAL] Course saved successfully, materials count:', savedCourse.materials?.length || 0)

        res.status(201).json({ message: 'Material added successfully', material })
    } catch (error) {
        console.error('[MATERIAL] Add material error:', error)
        res.status(500).json({ message: 'Error adding material', error: error.message })
    }
}

export const deleteMaterial = async (req, res) => {
    try {
        const { courseId, materialId } = req.params

        const course = await Course.findById(courseId)
        if (!course) {
            return res.status(404).json({ message: 'Course not found' })
        }

        course.materials = course.materials.filter(m => m._id.toString() !== materialId)
        await course.save()

        res.status(200).json({ message: 'Material deleted successfully' })
    } catch (error) {
        console.error('Delete material error:', error)
        res.status(500).json({ message: 'Error deleting material', error: error.message })
    }
}
