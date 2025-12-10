import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../api/axiosConfig'
import { API_ENDPOINTS } from '../../config/api'
import { BookOpen, BarChart3, FileText, Send, Users, Download, X, RefreshCw } from 'lucide-react'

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

export default function StudentDashboard() {
    const [user, setUser] = useState(null)
    const [courses, setCourses] = useState([])
    const [enrolledCourses, setEnrolledCourses] = useState([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [activeTab, setActiveTab] = useState('overview')
    const [courseProgress, setCourseProgress] = useState({})
    const [assignments, setAssignments] = useState({})
    const [submittedAssignments, setSubmittedAssignments] = useState({})
    const [assignmentGrades, setAssignmentGrades] = useState({})
    const [showSubmitAssignment, setShowSubmitAssignment] = useState(null)
    const [toast, setToast] = useState(null)
    const navigate = useNavigate()

    const showToast = (message, type = 'success') => {
        setToast({ message, type })
    }

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
        fetchCourses()
        fetchEnrolledCourses()
        
        // Auto-refresh courses every 5 seconds
        const interval = setInterval(() => {
            fetchCourses()
            fetchEnrolledCourses()
        }, 5000)
        return () => clearInterval(interval)
    }, [])

    const fetchCourses = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.GET_COURSES)
            const coursesData = Array.isArray(response.data) ? response.data : []
            setCourses(coursesData)
        } catch (error) {
            console.error('Error fetching courses:', error)
            showToast('Failed to load courses', 'error')
        } finally {
            setLoading(false)
        }
    }

    const fetchEnrolledCourses = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.GET_STUDENT_COURSES)
            const enrollments = response.data.enrollments || []
            console.log('[STUDENT] Fetched enrollments:', enrollments)
            // Extract course data from enrollments
            const enrolledCoursesList = enrollments.map(e => e.courseId).filter(Boolean)
            setEnrolledCourses(enrolledCoursesList)
            
            // Extract assignments (materials) from enrolled courses
            const assignmentsMap = {}
            enrolledCoursesList.forEach(course => {
                if (course.materials && course.materials.length > 0) {
                    assignmentsMap[course._id] = course.materials.map((material, idx) => ({
                        id: material._id,
                        title: material.title,
                        type: material.type,
                        description: material.description,
                        dueDate: '2025-02-15',
                        submitted: false
                    }))
                } else {
                    assignmentsMap[course._id] = []
                }
            })
            setAssignments(assignmentsMap)
            
            // Fetch submissions and grades for each course
            enrolledCoursesList.forEach(course => {
                fetchStudentSubmissions(course._id)
            })
        } catch (error) {
            console.error('Error fetching enrolled courses:', error)
            // Check if it's a 403 Forbidden error
            if (error.response?.status === 403) {
                console.log('[STUDENT] Access denied - user may not have student role')
                showToast('You need to be logged in as a student to view enrolled courses', 'error')
            }
            // Fallback: show no enrolled courses
            setEnrolledCourses([])
        }
    }

    const fetchStudentSubmissions = async (courseId) => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.GET_STUDENT_SUBMISSIONS(courseId))
            const submissions = response.data.submissions || []
            console.log('[STUDENT] Fetched submissions for course:', courseId, submissions)
            
            // Map submissions to grades
            const gradesMap = {}
            submissions.forEach(submission => {
                gradesMap[submission.materialId] = {
                    status: submission.submissionStatus,
                    grade: submission.grade,
                    feedback: submission.feedback,
                    submittedAt: submission.submittedAt
                }
            })
            
            setAssignmentGrades(prev => ({
                ...prev,
                [courseId]: gradesMap
            }))
        } catch (error) {
            console.error('[STUDENT] Error fetching submissions:', error)
            // Initialize empty grades if error
            setAssignmentGrades(prev => ({
                ...prev,
                [courseId]: {}
            }))
        }
    }

    const handleRefresh = async () => {
        setRefreshing(true)
        await Promise.all([fetchCourses(), fetchEnrolledCourses()])
        setRefreshing(false)
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    const handleEnrollCourse = async (courseId) => {
        try {
            await axiosInstance.post(API_ENDPOINTS.ENROLL_COURSE, { courseId })
            const course = courses.find(c => c._id === courseId)
            setEnrolledCourses([...enrolledCourses, course])
            setCourseProgress({...courseProgress, [courseId]: 0})
            setAssignments({...assignments, [courseId]: [{id: 1, title: 'Assignment 1', dueDate: '2025-01-20', submitted: false}, {id: 2, title: 'Assignment 2', dueDate: '2025-02-03', submitted: false}]})
            showToast('Successfully enrolled in course!', 'success')
        } catch (error) {
            console.error('Error enrolling in course:', error)
            showToast(error.response?.data?.message || 'Failed to enroll in course', 'error')
        }
    }

    const handleSubmitAssignment = async (courseId, assignmentId) => {
        try {
            // Find the assignment details
            const assignment = assignments[courseId]?.find(a => a.id === assignmentId)
            if (!assignment) {
                showToast('Assignment not found', 'error')
                return
            }

            // Submit to backend
            await axiosInstance.post(API_ENDPOINTS.SUBMIT_ASSIGNMENT, {
                courseId,
                materialId: assignmentId,
                materialTitle: assignment.title
            })

            const key = `${courseId}-${assignmentId}`
            setSubmittedAssignments({...submittedAssignments, [key]: true})
            showToast('Assignment submitted successfully!', 'success')
            setShowSubmitAssignment(null)
        } catch (error) {
            console.error('Error submitting assignment:', error)
            showToast(error.response?.data?.message || 'Failed to submit assignment', 'error')
        }
    }

    const handleDownloadMaterial = (materialName) => {
        showToast(`Downloading: ${materialName}`, 'success')
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            <header className="bg-gradient-to-r from-green-600 to-green-800 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Student Dashboard</h1>
                        <p className="text-green-100">Welcome, {user?.fullName}</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="bg-green-500 hover:bg-green-600 disabled:opacity-50 px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2"
                        >
                            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
                            {refreshing ? 'Refreshing...' : 'Refresh'}
                        </button>
                        <button
                            onClick={handleLogout}
                            className="bg-red-500 hover:bg-red-600 px-6 py-2 rounded-lg font-semibold transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto p-6">
                <div className="flex gap-4 mb-6 border-b border-gray-300 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'overview'
                                ? 'text-green-600 border-b-2 border-green-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <BarChart3 size={18} /> Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('enrolled')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'enrolled'
                                ? 'text-green-600 border-b-2 border-green-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <BookOpen size={18} /> My Courses
                    </button>
                    <button
                        onClick={() => setActiveTab('assignments')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'assignments'
                                ? 'text-green-600 border-b-2 border-green-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <FileText size={18} /> Assignments
                    </button>
                    <button
                        onClick={() => setActiveTab('explore')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'explore'
                                ? 'text-green-600 border-b-2 border-green-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <Users size={18} /> Explore Courses
                    </button>
                </div>

                {activeTab === 'overview' && (
                    <div>
                        {(() => {
                            const totalAssignments = Object.values(assignments).flat().length
                            const submittedCount = Object.keys(submittedAssignments).length
                            const gradedAssignments = Object.values(assignmentGrades).reduce((count, courseGrades) => {
                                return count + Object.values(courseGrades).filter(g => g?.status === 'graded').length
                            }, 0)
                            const pendingAssignments = totalAssignments - submittedCount
                            
                            return (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                                        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-green-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-green-700 text-sm font-bold">Enrolled Courses</div>
                                                    <div className="text-4xl font-bold text-green-600 mt-2">{enrolledCourses.length}</div>
                                                    <p className="text-xs text-green-600 mt-1">Active learning</p>
                                                </div>
                                                <BookOpen size={40} className="text-green-300" />
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-blue-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-blue-700 text-sm font-bold">Graded Assignments</div>
                                                    <div className="text-4xl font-bold text-blue-600 mt-2">{gradedAssignments}</div>
                                                    <p className="text-xs text-blue-600 mt-1">Completed & graded</p>
                                                </div>
                                                <BarChart3 size={40} className="text-blue-300" />
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-yellow-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-yellow-700 text-sm font-bold">Submitted</div>
                                                    <div className="text-4xl font-bold text-yellow-600 mt-2">{submittedCount}</div>
                                                    <p className="text-xs text-yellow-600 mt-1">Awaiting grades</p>
                                                </div>
                                                <FileText size={40} className="text-yellow-300" />
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg shadow-lg p-6 hover:shadow-xl transition border-l-4 border-red-600">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-red-700 text-sm font-bold">Pending</div>
                                                    <div className="text-4xl font-bold text-red-600 mt-2">{pendingAssignments}</div>
                                                    <p className="text-xs text-red-600 mt-1">To be submitted</p>
                                                </div>
                                                <Send size={40} className="text-red-300" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                        <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
                                            <h3 className="text-xl font-bold text-gray-800 mb-4">Course Progress</h3>
                                            <div className="space-y-4">
                                                {enrolledCourses.length > 0 ? (
                                                    enrolledCourses.map(course => {
                                                        const courseAssignments = assignments[course._id] || []
                                                        const courseGrades = assignmentGrades[course._id] || {}
                                                        const courseGraded = Object.values(courseGrades).filter(g => g?.status === 'graded').length
                                                        const progress = courseAssignments.length > 0 ? Math.round((courseGraded / courseAssignments.length) * 100) : 0
                                                        
                                                        return (
                                                            <div key={course._id} className="border-b pb-4 last:border-b-0">
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <div>
                                                                        <p className="font-semibold text-gray-800">{course.courseName}</p>
                                                                        <p className="text-xs text-gray-500">{courseAssignments.length} assignments</p>
                                                                    </div>
                                                                    <span className="text-sm font-bold text-green-600">{progress}%</span>
                                                                </div>
                                                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                                    <div className="bg-gradient-to-r from-green-400 to-green-600 h-2.5 rounded-full" style={{width: `${progress}%`}}></div>
                                                                </div>
                                                            </div>
                                                        )
                                                    })
                                                ) : (
                                                    <p className="text-gray-500 text-center py-4">No courses enrolled yet</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-lg shadow-lg p-6">
                                            <h3 className="text-xl font-bold text-gray-800 mb-4">Assignment Summary</h3>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                                    <span className="text-sm font-semibold text-gray-700">Graded</span>
                                                    <span className="text-lg font-bold text-green-600">{gradedAssignments}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                                                    <span className="text-sm font-semibold text-gray-700">Submitted</span>
                                                    <span className="text-lg font-bold text-yellow-600">{submittedCount}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                                    <span className="text-sm font-semibold text-gray-700">Pending</span>
                                                    <span className="text-lg font-bold text-red-600">{pendingAssignments}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-t-2 border-blue-200 mt-2">
                                                    <span className="text-sm font-bold text-gray-700">Total</span>
                                                    <span className="text-lg font-bold text-blue-600">{totalAssignments}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )
                        })()}
                    </div>
                )}

                {/* My Courses Tab */}
                {activeTab === 'enrolled' && (
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">My Enrolled Courses</h2>
                        {loading ? (
                            <div className="text-center text-gray-500">Loading...</div>
                        ) : enrolledCourses.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <p className="text-gray-500 text-lg">You haven't enrolled in any courses yet.</p>
                                <button
                                    onClick={() => setActiveTab('explore')}
                                    className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold transition"
                                >
                                    Explore Courses
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {enrolledCourses.map(course => (
                                    <div key={course._id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">{course.courseName}</h3>
                                        <p className="text-gray-600 mb-2">Duration: {course.courseDuration}</p>
                                        <div className="mb-4">
                                            <div className="text-sm text-gray-600 mb-1">Progress</div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div className="bg-green-600 h-2 rounded-full" style={{width: '45%'}}></div>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">45% Complete</p>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">
                                                {course.difficultyLevel}
                                            </span>
                                            <button className="text-green-600 hover:text-green-800 font-semibold">
                                                Continue
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Assignments Tab */}
                {activeTab === 'assignments' && (
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">My Assignments</h2>
                        {enrolledCourses.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <p className="text-gray-500 text-lg">Enroll in a course to see assignments.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {enrolledCourses.map(course => (
                                    <div key={course._id} className="bg-white rounded-lg shadow p-6">
                                        <h3 className="text-xl font-bold text-gray-800 mb-4">{course.courseName}</h3>
                                        {assignments[course._id] && assignments[course._id].length > 0 ? (
                                            <div className="space-y-3">
                                                {assignments[course._id].map(assignment => {
                                                    const submissionKey = `${course._id}-${assignment.id}`
                                                    const isSubmitted = submittedAssignments[submissionKey]
                                                    const courseGrades = assignmentGrades[course._id] || {}
                                                    const assignmentGrade = courseGrades[assignment.id]
                                                    
                                                    return (
                                                        <div key={assignment.id} className={`border-2 rounded-lg p-4 hover:shadow-md transition ${
                                                            assignmentGrade?.status === 'graded' ? 'border-green-300 bg-green-50' :
                                                            assignmentGrade?.status === 'submitted' ? 'border-blue-300 bg-blue-50' :
                                                            'border-gray-200'
                                                        }`}>
                                                            <div className="flex justify-between items-start mb-3">
                                                                <div className="flex-1">
                                                                    <h4 className="font-bold text-gray-800">{assignment.title}</h4>
                                                                    <p className="text-sm text-gray-600">Due: {assignment.dueDate}</p>
                                                                    {assignment.description && (
                                                                        <p className="text-sm text-gray-500 mt-1">{assignment.description}</p>
                                                                    )}
                                                                </div>
                                                                <div className="flex flex-col gap-2 items-end">
                                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                                                                        assignmentGrade?.status === 'graded' ? 'bg-green-100 text-green-800' :
                                                                        assignmentGrade?.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                                                                        isSubmitted ? 'bg-yellow-100 text-yellow-800' :
                                                                        'bg-orange-100 text-orange-800'
                                                                    }`}>
                                                                        {assignmentGrade?.status === 'graded' ? 'Graded' :
                                                                         assignmentGrade?.status === 'submitted' ? 'Submitted' :
                                                                         isSubmitted ? 'Submitted' : 'Pending'}
                                                                    </span>
                                                                    {assignmentGrade?.grade && (
                                                                        <span className="text-lg font-bold text-green-700 bg-green-100 px-3 py-1 rounded-lg">
                                                                            Grade: {assignmentGrade.grade}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            
                                                            {assignmentGrade?.feedback && (
                                                                <div className="mb-3 p-3 bg-white rounded border-l-4 border-blue-500">
                                                                    <p className="text-xs font-semibold text-gray-700 mb-1">Instructor Feedback:</p>
                                                                    <p className="text-sm text-gray-600">{assignmentGrade.feedback}</p>
                                                                </div>
                                                            )}
                                                            
                                                            {!isSubmitted && !assignmentGrade && (
                                                                <button
                                                                    onClick={() => setShowSubmitAssignment(submissionKey)}
                                                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2"
                                                                >
                                                                    <Send size={16} /> Submit Assignment
                                                                </button>
                                                            )}
                                                            {showSubmitAssignment === submissionKey && (
                                                                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                                                    <label className="block text-gray-700 font-semibold mb-2">Upload Assignment</label>
                                                                    <input
                                                                        type="file"
                                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 mb-3"
                                                                    />
                                                                    <div className="flex gap-2">
                                                                        <button
                                                                            onClick={() => handleSubmitAssignment(course._id, assignment.id)}
                                                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition"
                                                                        >
                                                                            Confirm Submit
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setShowSubmitAssignment(null)}
                                                                            className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 rounded-lg transition"
                                                                        >
                                                                            Cancel
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        ) : (
                                            <p className="text-gray-500">No assignments yet.</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Explore Courses Tab */}
                {activeTab === 'explore' && (
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Explore All Courses</h2>
                        {loading ? (
                            <div className="text-center text-gray-500">Loading...</div>
                        ) : courses.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <p className="text-gray-500 text-lg">No courses available yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {courses.map(course => (
                                    <div key={course._id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">{course.courseName}</h3>
                                        <p className="text-gray-600 mb-4">Duration: {course.courseDuration}</p>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold">
                                                {course.difficultyLevel}
                                            </span>
                                            <button
                                                onClick={() => handleEnrollCourse(course._id)}
                                                disabled={enrolledCourses.find(c => c._id === course._id)}
                                                className={`font-semibold px-4 py-2 rounded-lg transition ${
                                                    enrolledCourses.find(c => c._id === course._id)
                                                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                                        : 'bg-green-600 text-white hover:bg-green-700'
                                                }`}
                                            >
                                                {enrolledCourses.find(c => c._id === course._id) ? 'Enrolled' : 'Enroll'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
