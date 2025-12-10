// API Configuration
export const API_BASE_URL = 'http://localhost:3638'

export const API_ENDPOINTS = {
    // Auth
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    GET_CURRENT_USER: '/api/auth/me',
    UPDATE_PROFILE: '/api/auth/profile',
    GET_ALL_USERS: '/api/auth/users',
    DELETE_USER: (userId) => `/api/auth/users/${userId}`,

    // Courses
    GET_COURSES: '/api/courses',
    GET_ALL_COURSES: '/api/courses/all-courses',
    ADD_COURSE: '/api/courses',
    UPDATE_COURSE: (courseId) => `/api/courses/${courseId}`,
    DELETE_COURSE: (courseId) => `/api/courses/${courseId}`,
    ADD_MATERIAL: (courseId) => `/api/courses/${courseId}/materials`,
    DELETE_MATERIAL: (courseId, materialId) => `/api/courses/${courseId}/materials/${materialId}`,

    // Instructors
    GET_INSTRUCTORS: '/api/instructors',
    ADD_INSTRUCTOR: '/api/instructors',

    // Enrollments
    GET_ENROLLMENTS: '/api/enrollments',
    GET_STUDENT_COURSES: '/api/enrollments/student/courses',
    GET_COURSE_ENROLLMENTS: (courseId) => `/api/enrollments/course/${courseId}`,
    ENROLL_COURSE: '/api/enrollments/enroll',
    UPDATE_ENROLLMENT: (enrollmentId) => `/api/enrollments/${enrollmentId}`,
    DROP_COURSE: (enrollmentId) => `/api/enrollments/${enrollmentId}/drop`,
    GET_ENROLLMENT_STATS: (courseId) => `/api/enrollments/stats/${courseId}`,

    // Submissions
    SUBMIT_ASSIGNMENT: '/api/submissions/submit',
    GET_STUDENT_SUBMISSIONS: (courseId) => `/api/submissions/course/${courseId}/student`,
    GET_COURSE_SUBMISSIONS: (courseId) => `/api/submissions/course/${courseId}`,
    GRADE_SUBMISSION: (submissionId) => `/api/submissions/${submissionId}/grade`,
    GET_SUBMISSION_STATS: (courseId) => `/api/submissions/stats/${courseId}`,
}
