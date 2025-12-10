import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            Welcome to <span className="text-blue-600">FutureGenius</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            The Modern Learning Management System for Educational Excellence
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to='/login' className='bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition duration-200'>
              Login
            </Link>
            <Link to='/signup' className='bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition duration-200'>
              Sign Up
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
            <div className="text-4xl mb-4">🔐</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Secure Authentication</h3>
            <p className="text-gray-600">
              JWT-based authentication with role-based access control for Admin, Instructor, and Student users.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Course Management</h3>
            <p className="text-gray-600">
              Create, manage, and organize courses with materials, assignments, and student tracking.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Progress Tracking</h3>
            <p className="text-gray-600">
              Monitor student progress, completion rates, and performance with detailed analytics.
            </p>
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">For Everyone</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Admin */}
          <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg shadow-lg p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">👨‍💼 Administrators</h3>
            <ul className="space-y-2">
              <li>✓ Manage all users</li>
              <li>✓ System overview</li>
              <li>✓ User statistics</li>
              <li>✓ System configuration</li>
            </ul>
          </div>

          {/* Instructor */}
          <div className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg shadow-lg p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">👨‍🏫 Instructors</h3>
            <ul className="space-y-2">
              <li>✓ Create courses</li>
              <li>✓ Upload materials</li>
              <li>✓ Track students</li>
              <li>✓ Grade assignments</li>
            </ul>
          </div>

          {/* Student */}
          <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-lg shadow-lg p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">👨‍🎓 Students</h3>
            <ul className="space-y-2">
              <li>✓ Enroll in courses</li>
              <li>✓ Access materials</li>
              <li>✓ Track progress</li>
              <li>✓ Submit assignments</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Demo Credentials Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Try Demo Credentials</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border-l-4 border-orange-500 pl-4">
              <h3 className="font-bold text-orange-600 mb-2">Admin Account</h3>
              <p className="text-gray-600 text-sm">Email: admin@lms.com</p>
              <p className="text-gray-600 text-sm">Password: password123</p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="font-bold text-purple-600 mb-2">Instructor Account</h3>
              <p className="text-gray-600 text-sm">Email: instructor@lms.com</p>
              <p className="text-gray-600 text-sm">Password: password123</p>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="font-bold text-green-600 mb-2">Student Account</h3>
              <p className="text-gray-600 text-sm">Email: student@lms.com</p>
              <p className="text-gray-600 text-sm">Password: password123</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg mb-8">Join thousands of educators and students using FutureGenius LMS</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to='/signup' className='bg-white text-blue-600 hover:bg-gray-100 font-bold py-3 px-8 rounded-lg transition duration-200'>
              Create Account
            </Link>
            <Link to='/login' className='border-2 border-white text-white hover:bg-white hover:text-blue-600 font-bold py-3 px-8 rounded-lg transition duration-200'>
              Login Now
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2025 FutureGenius LMS. All rights reserved.</p>
          <p className="text-sm mt-2">Prototype Phase - Virtual University of Pakistan</p>
        </div>
      </footer>
    </div>
  )
}

export default Home