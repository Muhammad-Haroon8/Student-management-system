import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../api/axiosConfig'
import { API_ENDPOINTS } from '../../config/api'
import { Plus, Trash2, Upload, Users, FileText, BarChart3, X } from 'lucide-react'

// Toast Component
const Toast = ({ message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000)
        return () => clearTimeout(timer)
    }, [onClose])

    const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    
    return (
        <div className={`${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center justify-between fixed bottom-4 right-4 z-50`}>
            <span>{message}</span>
            <button onClick={onClose} className="ml-4">
                <X size={18} />
            </button>
        </div>
    )
}

export default function InstructorDashboard() {
    const [user, setUser] = useState(null)
    const [courses, setCourses] = useState([])
    const [enrollments, setEnrollments] = useState({})
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('overview')
    const [showAddCourse, setShowAddCourse] = useState(false)
    const [showMaterials, setShowMaterials] = useState(null)
    const [showGrading, setShowGrading] = useState(null)
    const [toast, setToast] = useState(null)
    const [totalStudents, setTotalStudents] = useState(0)
    const [courseForm, setCourseForm] = useState({
        courseName: '',
        courseDuration: '',
        difficultyLevel: 'Beginner',
        description: '',
        credits: 3
    })
    const [materials, setMaterials] = useState({})
    const [newMaterial, setNewMaterial] = useState({
        title: '',
        type: 'lecture',
        description: ''
    })
    const [grades, setGrades] = useState({})
    const [allStudents, setAllStudents] = useState([])
    const [submissions, setSubmissions] = useState({})
    const [loadingSubmissions, setLoadingSubmissions] = useState({})
    const [editingCourse, setEditingCourse] = useState(null)
    const [editForm, setEditForm] = useState({
        courseName: '',
        courseDuration: '',
        difficultyLevel: 'Beginner',
        description: '',
        credits: 3
    })
    const navigate = useNavigate()

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
        fetchCourses()
        fetchAllStudents()
        // Reset materials on initial load
        setMaterials({})
    }, [])

    useEffect(() => {
        if (courses.length > 0) {
            setTotalStudents(0)
            setEnrollments({})
            courses.forEach(course => fetchEnrollments(course._id))
        }
    }, [courses])

    const fetchCourses = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.GET_COURSES)
            setCourses(Array.isArray(response.data) ? response.data : [])
        } catch (error) {
            console.error('Error fetching courses:', error)
            showToast('Failed to load courses', 'error')
        } finally {
            setLoading(false)
        }
    }

    const fetchAllStudents = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.GET_ALL_USERS)
            const students = Array.isArray(response.data) ? response.data : response.data.users || []
            // Filter only students (role === 'student')
            const studentsList = students.filter(user => user.role === 'student')
            setAllStudents(studentsList)
            console.log(`[INSTRUCTOR] Fetched ${studentsList.length} students`)
        } catch (error) {
            console.error('[INSTRUCTOR] Error fetching students:', error)
        }
    }

    const fetchEnrollments = async (courseId) => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.GET_COURSE_ENROLLMENTS(courseId))
            const courseEnrollments = response.data.enrollments || []
            console.log(`[INSTRUCTOR] Fetched ${courseEnrollments.length} enrollments for course ${courseId}`)
            setEnrollments(prev => {
                const updated = {...prev, [courseId]: courseEnrollments}
                const total = Object.values(updated).flat().length
                setTotalStudents(total)
                return updated
            })
            // Fetch submissions for this course
            fetchCourseSubmissions(courseId)
        } catch (error) {
            console.error(`[INSTRUCTOR] Error fetching enrollments for course ${courseId}:`, error)
        }
    }

    const fetchCourseSubmissions = async (courseId) => {
        try {
            setLoadingSubmissions(prev => ({...prev, [courseId]: true}))
            const response = await axiosInstance.get(API_ENDPOINTS.GET_COURSE_SUBMISSIONS(courseId))
            const courseSubmissions = response.data.submissions || []
            console.log(`[INSTRUCTOR] Fetched ${courseSubmissions.length} submissions for course ${courseId}`)
            setSubmissions(prev => ({
                ...prev,
                [courseId]: courseSubmissions
            }))
        } catch (error) {
            console.error(`[INSTRUCTOR] Error fetching submissions for course ${courseId}:`, error)
            // Initialize empty submissions if error
            setSubmissions(prev => ({
                ...prev,
                [courseId]: []
            }))
        } finally {
            setLoadingSubmissions(prev => ({...prev, [courseId]: false}))
        }
    }

    const showToast = (message, type = 'success') => {
        setToast({ message, type })
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    const handleAddCourse = async (e) => {
        e.preventDefault()
        try {
            await axiosInstance.post(API_ENDPOINTS.ADD_COURSE, {
                ...courseForm,
                courseInstructor: user._id
            })
            
            setCourseForm({ courseName: '', courseDuration: '', difficultyLevel: 'Beginner', description: '', credits: 3 })
            setShowAddCourse(false)
            showToast('Course created successfully!', 'success')
            fetchCourses()
        } catch (error) {
            console.error('Error adding course:', error)
            showToast(error.response?.data?.message || 'Failed to create course', 'error')
        }
    }

    const handleAddMaterial = async (courseId) => {
        if (!newMaterial.title) {
            showToast('Please enter material title', 'error')
            return
        }
        try {
            const response = await axiosInstance.post(API_ENDPOINTS.ADD_MATERIAL(courseId), newMaterial)
            if (!materials[courseId]) {
                setMaterials({...materials, [courseId]: []})
            }
            // Use the material returned from the server
            setMaterials({
                ...materials,
                [courseId]: [...(materials[courseId] || []), response.data.material]
            })
            setNewMaterial({ title: '', type: 'lecture', description: '' })
            showToast('Material added successfully!', 'success')
            // Refresh course data to get updated materials from database
            fetchCourses()
        } catch (error) {
            console.error('Error adding material:', error)
            showToast(error.response?.data?.message || 'Failed to add material', 'error')
        }
    }

    const handleDeleteMaterial = async (courseId, materialId) => {
        try {
            await axiosInstance.delete(API_ENDPOINTS.DELETE_MATERIAL(courseId, materialId))
            showToast('Material deleted successfully', 'success')
            // Refresh course data to get updated materials from database
            fetchCourses()
        } catch (error) {
            console.error('Error deleting material:', error)
            showToast(error.response?.data?.message || 'Failed to delete material', 'error')
        }
    }

    const handleEditCourse = (course) => {
        setEditingCourse(course._id)
        setEditForm({
            courseName: course.courseName,
            courseDuration: course.courseDuration,
            difficultyLevel: course.difficultyLevel,
            description: course.description,
            credits: course.credits
        })
    }

    const handleSaveEditCourse = async (courseId) => {
        try {
            await axiosInstance.put(API_ENDPOINTS.UPDATE_COURSE(courseId), editForm)
            showToast('Course updated successfully!', 'success')
            setEditingCourse(null)
            fetchCourses()
        } catch (error) {
            console.error('Error updating course:', error)
            showToast(error.response?.data?.message || 'Failed to update course', 'error')
        }
    }

    const handleCancelEdit = () => {
        setEditingCourse(null)
        setEditForm({
            courseName: '',
            courseDuration: '',
            difficultyLevel: 'Beginner',
            description: '',
            credits: 3
        })
    }

    const handleDeleteCourse = async (courseId) => {
        if (window.confirm('Are you sure you want to delete this course?')) {
            try {
                await axiosInstance.delete(API_ENDPOINTS.DELETE_COURSE(courseId))
                showToast('Course deleted successfully', 'success')
                fetchCourses()
            } catch (error) {
                console.error('Error deleting course:', error)
                showToast(error.response?.data?.message || 'Failed to delete course', 'error')
            }
        }
    }

    const handleSaveGrades = async (courseId) => {
        try {
            const courseEnrollments = enrollments[courseId] || []
            
            // Save grades for each enrollment
            for (const enrollment of courseEnrollments) {
                const enrollmentGrade = grades[enrollment._id]
                if (enrollmentGrade) {
                    await axiosInstance.put(
                        API_ENDPOINTS.UPDATE_ENROLLMENT(enrollment._id),
                        { grade: enrollmentGrade }
                    )
                }
            }
            
            showToast('Grades saved successfully!', 'success')
            setShowGrading(null)
            setGrades({})
        } catch (error) {
            console.error('Error saving grades:', error)
            showToast('Failed to save grades', 'error')
        }
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            
            <header className="bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Instructor Dashboard</h1>
                        <p className="text-purple-100">Welcome, {user?.fullName}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-500 hover:bg-red-600 px-6 py-2 rounded-lg font-semibold transition"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <div className="max-w-7xl mx-auto p-6">
                <div className="flex gap-4 mb-6 border-b border-gray-300 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'overview'
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <BarChart3 size={18} /> Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('students')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'students'
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <Users size={18} /> Students
                    </button>
                    <button
                        onClick={() => setActiveTab('courses')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'courses'
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <FileText size={18} /> My Courses
                    </button>
                    <button
                        onClick={() => setActiveTab('materials')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'materials'
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <Upload size={18} /> Materials
                    </button>
                    <button
                        onClick={() => setActiveTab('grading')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'grading'
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <BarChart3 size={18} /> Grading
                    </button>
                </div>

                {activeTab === 'overview' && (
                    <div>
                        {(() => {
                            const totalMaterials = courses.reduce((total, course) => total + (course.materials?.length || 0), 0)
                            const totalEnrollments = Object.values(enrollments).flat().filter(e => e.studentId?.role === 'student').length
                            const totalSubmissions = Object.values(submissions).flat().length
                            const gradedSubmissions = Object.values(submissions).flat().filter(s => s.submissionStatus === 'graded').length
                            const pendingGrades = totalSubmissions - gradedSubmissions
                            
                            return (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-purple-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-purple-700 text-sm font-bold">Total Courses</div>
                                                    <div className="text-4xl font-bold text-purple-600 mt-2">{courses.length}</div>
                                                    <p className="text-xs text-purple-600 mt-1">Active courses</p>
                                                </div>
                                                <FileText size={40} className="text-purple-300" />
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-blue-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-blue-700 text-sm font-bold">Total Students</div>
                                                    <div className="text-4xl font-bold text-blue-600 mt-2">{totalEnrollments}</div>
                                                    <p className="text-xs text-blue-600 mt-1">Enrolled</p>
                                                </div>
                                                <Users size={40} className="text-blue-300" />
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-green-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-green-700 text-sm font-bold">Graded</div>
                                                    <div className="text-4xl font-bold text-green-600 mt-2">{gradedSubmissions}</div>
                                                    <p className="text-xs text-green-600 mt-1">Completed</p>
                                                </div>
                                                <BarChart3 size={40} className="text-green-300" />
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-orange-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-orange-700 text-sm font-bold">Pending Grades</div>
                                                    <div className="text-4xl font-bold text-orange-600 mt-2">{pendingGrades}</div>
                                                    <p className="text-xs text-orange-600 mt-1">To be graded</p>
                                                </div>
                                                <Upload size={40} className="text-orange-300" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                                        <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
                                            <h3 className="text-xl font-bold text-gray-800 mb-4">Grading Progress by Course</h3>
                                            <div className="space-y-4">
                                                {courses.length > 0 ? (
                                                    courses.map(course => {
                                                        const courseSubmissions = submissions[course._id] || []
                                                        const courseGraded = courseSubmissions.filter(s => s.submissionStatus === 'graded').length
                                                        const courseTotal = courseSubmissions.length
                                                        const progress = courseTotal > 0 ? Math.round((courseGraded / courseTotal) * 100) : 0
                                                        
                                                        return (
                                                            <div key={course._id} className="border-b pb-4 last:border-b-0">
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <div>
                                                                        <p className="font-semibold text-gray-800">{course.courseName}</p>
                                                                        <p className="text-xs text-gray-500">{courseGraded}/{courseTotal} graded</p>
                                                                    </div>
                                                                    <span className="text-sm font-bold text-purple-600">{progress}%</span>
                                                                </div>
                                                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                                    <div className="bg-gradient-to-r from-purple-400 to-purple-600 h-2.5 rounded-full" style={{width: `${progress}%`}}></div>
                                                                </div>
                                                            </div>
                                                        )
                                                    })
                                                ) : (
                                                    <p className="text-gray-500 text-center py-4">No courses created yet</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-lg shadow-lg p-6">
                                            <h3 className="text-xl font-bold text-gray-800 mb-4">Grading Summary</h3>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                                    <span className="text-sm font-semibold text-gray-700">Graded</span>
                                                    <span className="text-lg font-bold text-green-600">{gradedSubmissions}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                                                    <span className="text-sm font-semibold text-gray-700">Pending</span>
                                                    <span className="text-lg font-bold text-orange-600">{pendingGrades}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                                                    <span className="text-sm font-semibold text-gray-700">Assignments</span>
                                                    <span className="text-lg font-bold text-blue-600">{totalMaterials}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg border-t-2 border-purple-200 mt-2">
                                                    <span className="text-sm font-bold text-gray-700">Total Submissions</span>
                                                    <span className="text-lg font-bold text-purple-600">{totalSubmissions}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )
                        })()}
                    </div>
                )}

                {activeTab === 'students' && (
                    <div>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">All Students</h2>
                            <p className="text-gray-600 mt-2">Total Registered Students: <span className="font-bold text-purple-600">{allStudents.length}</span></p>
                        </div>
                        {allStudents.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <p className="text-gray-500 text-lg">No students registered yet.</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-lg shadow overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50 border-b border-gray-200">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Student Name</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Enrolled Courses</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Completion</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {allStudents.map((student) => {
                                                // Find enrollments for this student - get fresh data from enrollments state
                                                const studentEnrollments = Object.values(enrollments).flat().filter(e => e.studentId?._id === student._id || e.studentId === student._id)
                                                const enrolledCoursesCount = studentEnrollments.length
                                                const avgCompletion = studentEnrollments.length > 0 
                                                    ? Math.round(studentEnrollments.reduce((sum, e) => sum + (e.completionPercentage || 0), 0) / studentEnrollments.length)
                                                    : 0
                                                
                                                // Determine status based on enrollments
                                                let status = 'Not Started'
                                                if (enrolledCoursesCount > 0) {
                                                    const allCompleted = studentEnrollments.every(e => e.status === 'completed')
                                                    status = allCompleted ? 'Completed' : 'Active'
                                                }
                                                
                                                return (
                                                    <tr key={student._id} className="border-b border-gray-200 hover:bg-gray-50">
                                                        <td className="px-6 py-4 text-sm text-gray-800 font-medium">{student.fullName || 'Unknown'}</td>
                                                        <td className="px-6 py-4 text-sm text-gray-600">{student.email || 'N/A'}</td>
                                                        <td className="px-6 py-4 text-sm text-gray-600">
                                                            {enrolledCoursesCount > 0 ? `${enrolledCoursesCount} course(s)` : 'Not enrolled'}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                                                status === 'Not Started' ? 'bg-gray-100 text-gray-800' :
                                                                status === 'Active' ? 'bg-blue-100 text-blue-800' :
                                                                'bg-green-100 text-green-800'
                                                            }`}>
                                                                {status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-24 bg-gray-200 rounded-full h-2">
                                                                    <div 
                                                                        className="bg-purple-600 h-2 rounded-full" 
                                                                        style={{width: `${avgCompletion}%`}}
                                                                    ></div>
                                                                </div>
                                                                <span className="text-xs font-semibold">{avgCompletion}%</span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'courses' && (
                    <div>
                        <div className="mb-6 flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-800">My Courses</h2>
                            <button
                                onClick={() => setShowAddCourse(!showAddCourse)}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2"
                            >
                                <Plus size={18} /> {showAddCourse ? 'Cancel' : 'Add Course'}
                            </button>
                        </div>

                        {showAddCourse && (
                            <div className="bg-white rounded-lg shadow p-6 mb-6">
                                <h3 className="text-xl font-bold mb-4">Create New Course</h3>
                                <form onSubmit={handleAddCourse} className="space-y-4">
                                    <div>
                                        <label className="block text-gray-700 font-semibold mb-2">Course Name</label>
                                        <input
                                            type="text"
                                            value={courseForm.courseName}
                                            onChange={(e) => setCourseForm({...courseForm, courseName: e.target.value})}
                                            placeholder="Enter course name"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-gray-700 font-semibold mb-2">Duration</label>
                                            <input
                                                type="text"
                                                value={courseForm.courseDuration}
                                                onChange={(e) => setCourseForm({...courseForm, courseDuration: e.target.value})}
                                                placeholder="e.g., 8 weeks"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 font-semibold mb-2">Difficulty Level</label>
                                            <select
                                                value={courseForm.difficultyLevel}
                                                onChange={(e) => setCourseForm({...courseForm, difficultyLevel: e.target.value})}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option>Beginner</option>
                                                <option>Intermediate</option>
                                                <option>Advanced</option>
                                            </select>
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
                                    >
                                        Create Course
                                    </button>
                                </form>
                            </div>
                        )}

                        {loading ? (
                            <div className="text-center text-gray-500">Loading...</div>
                        ) : courses.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <p className="text-gray-500 text-lg">No courses created yet. Create one to get started!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {courses.map(course => (
                                    <div key={course._id}>
                                        {editingCourse === course._id ? (
                                            <div className="bg-white rounded-lg shadow p-6">
                                                <h3 className="text-xl font-bold mb-4">Edit Course</h3>
                                                <div className="space-y-4">
                                                    <div>
                                                        <label className="block text-gray-700 font-semibold mb-2">Course Name</label>
                                                        <input
                                                            type="text"
                                                            value={editForm.courseName}
                                                            onChange={(e) => setEditForm({...editForm, courseName: e.target.value})}
                                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-gray-700 font-semibold mb-2">Duration</label>
                                                        <input
                                                            type="text"
                                                            value={editForm.courseDuration}
                                                            onChange={(e) => setEditForm({...editForm, courseDuration: e.target.value})}
                                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-gray-700 font-semibold mb-2">Difficulty Level</label>
                                                        <select
                                                            value={editForm.difficultyLevel}
                                                            onChange={(e) => setEditForm({...editForm, difficultyLevel: e.target.value})}
                                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                        >
                                                            <option>Beginner</option>
                                                            <option>Intermediate</option>
                                                            <option>Advanced</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-gray-700 font-semibold mb-2">Description</label>
                                                        <textarea
                                                            value={editForm.description}
                                                            onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                            rows="3"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-gray-700 font-semibold mb-2">Credits</label>
                                                        <input
                                                            type="number"
                                                            value={editForm.credits}
                                                            onChange={(e) => setEditForm({...editForm, credits: parseInt(e.target.value)})}
                                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleSaveEditCourse(course._id)}
                                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={handleCancelEdit}
                                                            className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 rounded-lg transition"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                                                <h3 className="text-xl font-bold text-gray-800 mb-2">{course.courseName}</h3>
                                                <p className="text-gray-600 mb-4">Duration: {course.courseDuration}</p>
                                                <div className="flex justify-between items-center gap-2">
                                                    <span className="text-sm bg-purple-100 text-purple-800 px-3 py-1 rounded-full font-semibold">
                                                        {course.difficultyLevel}
                                                    </span>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEditCourse(course)}
                                                            className="text-purple-600 hover:text-purple-800 font-semibold text-sm"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteCourse(course._id)}
                                                            className="text-red-600 hover:text-red-800 font-semibold text-sm"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'materials' && (
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Course Materials</h2>
                        {courses.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <p className="text-gray-500 text-lg">Create a course first to upload materials.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {courses.map(course => (
                                    <div key={course._id} className="bg-white rounded-lg shadow p-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-xl font-bold text-gray-800">{course.courseName}</h3>
                                            <button
                                                onClick={() => setShowMaterials(showMaterials === course._id ? null : course._id)}
                                                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2"
                                            >
                                                <Upload size={16} /> {showMaterials === course._id ? 'Hide' : 'Add Material'}
                                            </button>
                                        </div>

                                        {showMaterials === course._id && (
                                            <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-3">
                                                <div>
                                                    <label className="block text-gray-700 font-semibold mb-2">Material Title</label>
                                                    <input
                                                        type="text"
                                                        value={newMaterial.title}
                                                        onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                                                        placeholder="e.g., Lecture 1 - Introduction"
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-gray-700 font-semibold mb-2">Material Type</label>
                                                        <select
                                                            value={newMaterial.type}
                                                            onChange={(e) => setNewMaterial({...newMaterial, type: e.target.value})}
                                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                        >
                                                            <option value="lecture">Lecture</option>
                                                            <option value="assignment">Assignment</option>
                                                            <option value="reading">Reading Material</option>
                                                            <option value="video">Video</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-gray-700 font-semibold mb-2">Description</label>
                                                        <input
                                                            type="text"
                                                            value={newMaterial.description}
                                                            onChange={(e) => setNewMaterial({...newMaterial, description: e.target.value})}
                                                            placeholder="Brief description"
                                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                        />
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleAddMaterial(course._id)}
                                                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg transition"
                                                >
                                                    Upload Material
                                                </button>
                                            </div>
                                        )}

                                        {course.materials && course.materials.length > 0 ? (
                                            <div className="space-y-2">
                                                <p className="text-gray-600 font-semibold mb-3">Materials ({course.materials.length})</p>
                                                {course.materials.map(material => (
                                                    <div key={material._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                                        <div>
                                                            <p className="font-semibold text-gray-800">{material.title}</p>
                                                            <p className="text-sm text-gray-600">{material.type} - {material.description}</p>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setNewMaterial({
                                                                        title: material.title,
                                                                        type: material.type,
                                                                        description: material.description
                                                                    })
                                                                    setEditingCourse(`edit-material-${material._id}`)
                                                                }}
                                                                className="text-blue-600 hover:text-blue-800 font-semibold"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteMaterial(course._id, material._id)}
                                                                className="text-red-600 hover:text-red-800 font-semibold"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-gray-500 text-sm">No materials uploaded yet.</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'grading' && (
                    <div>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">Grade Students</h2>
                            <p className="text-gray-600 mt-2">Manage student grades and track assignment submissions</p>
                        </div>

                        {courses.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <p className="text-gray-500 text-lg">No courses available for grading.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {courses.map(course => {
                                    const courseStudents = (enrollments[course._id] || []).filter(e => e.studentId?.role === 'student')
                                    const courseSubmissions = submissions[course._id] || []
                                    const isLoadingSubmissions = loadingSubmissions[course._id]

                                    return (
                                        <div key={course._id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <h3 className="text-xl font-bold text-white">{course.courseName}</h3>
                                                        <p className="text-purple-100 text-sm mt-1">
                                                            {courseStudents.length} student{courseStudents.length !== 1 ? 's' : ''} enrolled • {course.materials?.length || 0} assignment{course.materials?.length !== 1 ? 's' : ''}
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleSaveGrades(course._id)}
                                                        className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold transition shadow-md"
                                                    >
                                                        Save Grades
                                                    </button>
                                                </div>
                                            </div>

                                            {courseStudents.length === 0 ? (
                                                <div className="p-12 text-center">
                                                    <p className="text-gray-500 text-lg">No students enrolled in this course yet.</p>
                                                </div>
                                            ) : (
                                                <div className="overflow-x-auto">
                                                    {isLoadingSubmissions && (
                                                        <div className="p-4 bg-blue-50 border-b border-blue-200">
                                                            <p className="text-blue-700 text-sm">Loading submission data...</p>
                                                        </div>
                                                    )}
                                                    <table className="w-full">
                                                        <thead className="bg-gray-50 border-b-2 border-gray-300">
                                                            <tr>
                                                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800">Student Name</th>
                                                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800">Email</th>
                                                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800">Submissions</th>
                                                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800">Progress</th>
                                                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800">Status</th>
                                                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800">Grade</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {courseStudents.map((enrollment, idx) => {
                                                                const studentSubmissions = courseSubmissions.filter(s => s.studentId?._id === enrollment.studentId?._id)
                                                                const submittedCount = studentSubmissions.filter(s => s.submissionStatus === 'submitted' || s.submissionStatus === 'graded').length
                                                                const totalMaterials = course.materials?.length || 0
                                                                const submissionPercentage = totalMaterials > 0 ? Math.round((submittedCount / totalMaterials) * 100) : 0

                                                                return (
                                                                    <tr key={enrollment._id} className={`border-b transition ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-purple-50`}>
                                                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{enrollment.studentId?.fullName || 'Unknown'}</td>
                                                                        <td className="px-6 py-4 text-sm text-gray-600">{enrollment.studentId?.email || 'N/A'}</td>
                                                                        <td className="px-6 py-4">
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="text-sm font-semibold text-gray-800">{submittedCount}/{totalMaterials}</span>
                                                                                <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                                                                                    submittedCount === totalMaterials && totalMaterials > 0 ? 'bg-green-100 text-green-800' :
                                                                                    submittedCount > 0 ? 'bg-yellow-100 text-yellow-800' :
                                                                                    'bg-gray-100 text-gray-800'
                                                                                }`}>
                                                                                    {submittedCount === totalMaterials && totalMaterials > 0 ? 'Complete' : submittedCount > 0 ? 'In Progress' : 'Pending'}
                                                                                </span>
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <div className="flex items-center gap-3">
                                                                                <div className="w-32 bg-gray-200 rounded-full h-2.5">
                                                                                    <div 
                                                                                        className={`h-2.5 rounded-full transition-all ${
                                                                                            submissionPercentage === 100 ? 'bg-green-500' :
                                                                                            submissionPercentage > 50 ? 'bg-blue-500' :
                                                                                            submissionPercentage > 0 ? 'bg-yellow-500' :
                                                                                            'bg-gray-300'
                                                                                        }`}
                                                                                        style={{width: `${submissionPercentage}%`}}
                                                                                    ></div>
                                                                                </div>
                                                                                <span className="text-xs font-bold text-gray-700 w-8">{submissionPercentage}%</span>
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                                                                                enrollment.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                                                enrollment.status === 'active' ? 'bg-blue-100 text-blue-800' :
                                                                                'bg-gray-100 text-gray-800'
                                                                            }`}>
                                                                                {enrollment.status || 'Active'}
                                                                            </span>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <input
                                                                                type="text"
                                                                                placeholder="A, B, C..."
                                                                                value={grades[enrollment._id] || enrollment.grade || ''}
                                                                                onChange={(e) => setGrades({...grades, [enrollment._id]: e.target.value})}
                                                                                className="w-24 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent font-semibold text-center"
                                                                            />
                                                                        </td>
                                                                    </tr>
                                                                )
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
