import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../api/axiosConfig'
import { API_ENDPOINTS } from '../../config/api'
import { Trash2, Edit2, Plus, Settings, BarChart3, Users, X } from 'lucide-react'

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

export default function AdminDashboard() {
    const [user, setUser] = useState(null)
    const [users, setUsers] = useState([])
    const [courses, setCourses] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('overview')
    const [showAddUser, setShowAddUser] = useState(false)
    const [showSettings, setShowSettings] = useState(false)
    const [editingUser, setEditingUser] = useState(null)
    const [systemConfig, setSystemConfig] = useState({
        siteName: 'FutureGenius LMS',
        maxStudentsPerCourse: 50,
        maintenanceMode: false,
        emailNotifications: true
    })
    const [newUser, setNewUser] = useState({
        fullName: '',
        email: '',
        password: '',
        role: 'student'
    })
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
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [usersRes, coursesRes] = await Promise.all([
                axiosInstance.get(API_ENDPOINTS.GET_ALL_USERS),
                axiosInstance.get(API_ENDPOINTS.GET_COURSES)
            ])
            setUsers(usersRes.data.users || [])
            setCourses(Array.isArray(coursesRes.data) ? coursesRes.data : [])
        } catch (error) {
            console.error('Error fetching data:', error)
            showToast('Failed to load data', 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
    }

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await axiosInstance.delete(API_ENDPOINTS.DELETE_USER(userId))
                fetchData()
            } catch (error) {
                console.error('Error deleting user:', error)
            }
        }
    }

    const handleAddUser = async (e) => {
        e.preventDefault()
        try {
            await axiosInstance.post(API_ENDPOINTS.REGISTER, {
                ...newUser,
                confirmPassword: newUser.password
            })
            setNewUser({ fullName: '', email: '', password: '', role: 'student' })
            setShowAddUser(false)
            showToast('User added successfully!', 'success')
            fetchData()
        } catch (error) {
            console.error('Error adding user:', error)
            showToast(error.response?.data?.message || 'Failed to add user', 'error')
        }
    }

    const handleSaveSettings = () => {
        localStorage.setItem('systemConfig', JSON.stringify(systemConfig))
        showToast('System settings saved successfully!', 'success')
        setShowSettings(false)
    }

    const stats = {
        totalUsers: users.length,
        students: users.filter(u => u.role === 'student').length,
        instructors: users.filter(u => u.role === 'instructor').length,
        admins: users.filter(u => u.role === 'admin').length,
        totalCourses: courses.length
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            {/* Header */}
            <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                        <p className="text-blue-100">Welcome, {user?.fullName}</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowSettings(!showSettings)}
                            className="bg-blue-500 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2"
                        >
                            <Settings size={18} /> Settings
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
                {/* System Settings Modal */}
                {showSettings && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                            <h3 className="text-2xl font-bold mb-4">System Configuration</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-gray-700 font-semibold mb-2">Site Name</label>
                                    <input
                                        type="text"
                                        value={systemConfig.siteName}
                                        onChange={(e) => setSystemConfig({...systemConfig, siteName: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 font-semibold mb-2">Max Students Per Course</label>
                                    <input
                                        type="number"
                                        value={systemConfig.maxStudentsPerCourse}
                                        onChange={(e) => setSystemConfig({...systemConfig, maxStudentsPerCourse: parseInt(e.target.value)})}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={systemConfig.maintenanceMode}
                                        onChange={(e) => setSystemConfig({...systemConfig, maintenanceMode: e.target.checked})}
                                        className="w-4 h-4"
                                    />
                                    <label className="text-gray-700 font-semibold">Maintenance Mode</label>
                                </div>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={systemConfig.emailNotifications}
                                        onChange={(e) => setSystemConfig({...systemConfig, emailNotifications: e.target.checked})}
                                        className="w-4 h-4"
                                    />
                                    <label className="text-gray-700 font-semibold">Email Notifications</label>
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={handleSaveSettings}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => setShowSettings(false)}
                                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 rounded-lg transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation Tabs */}
                <div className="flex gap-4 mb-6 border-b border-gray-300 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'overview'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <BarChart3 size={18} /> Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-6 py-3 font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                            activeTab === 'users'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        <Users size={18} /> Manage Users
                    </button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-gray-500 text-sm font-semibold">Total Users</div>
                                        <div className="text-4xl font-bold text-blue-600 mt-2">{stats.totalUsers}</div>
                                    </div>
                                    <Users size={40} className="text-blue-200" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-gray-500 text-sm font-semibold">Students</div>
                                        <div className="text-4xl font-bold text-green-600 mt-2">{stats.students}</div>
                                    </div>
                                    <Users size={40} className="text-green-200" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-gray-500 text-sm font-semibold">Instructors</div>
                                        <div className="text-4xl font-bold text-purple-600 mt-2">{stats.instructors}</div>
                                    </div>
                                    <Users size={40} className="text-purple-200" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-gray-500 text-sm font-semibold">Admins</div>
                                        <div className="text-4xl font-bold text-orange-600 mt-2">{stats.admins}</div>
                                    </div>
                                    <Users size={40} className="text-orange-200" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-gray-500 text-sm font-semibold">Total Courses</div>
                                        <div className="text-4xl font-bold text-indigo-600 mt-2">{stats.totalCourses}</div>
                                    </div>
                                    <BarChart3 size={40} className="text-indigo-200" />
                                </div>
                            </div>
                        </div>

                        {/* System Statistics */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-lg shadow p-6">
                                <h3 className="text-xl font-bold text-gray-800 mb-4">User Distribution</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Students</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-32 bg-gray-200 rounded-full h-2">
                                                <div className="bg-green-600 h-2 rounded-full" style={{width: `${stats.totalUsers > 0 ? (stats.students / stats.totalUsers) * 100 : 0}%`}}></div>
                                            </div>
                                            <span className="font-semibold text-gray-800">{stats.totalUsers > 0 ? Math.round((stats.students / stats.totalUsers) * 100) : 0}%</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Instructors</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-32 bg-gray-200 rounded-full h-2">
                                                <div className="bg-purple-600 h-2 rounded-full" style={{width: `${stats.totalUsers > 0 ? (stats.instructors / stats.totalUsers) * 100 : 0}%`}}></div>
                                            </div>
                                            <span className="font-semibold text-gray-800">{stats.totalUsers > 0 ? Math.round((stats.instructors / stats.totalUsers) * 100) : 0}%</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Admins</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-32 bg-gray-200 rounded-full h-2">
                                                <div className="bg-orange-600 h-2 rounded-full" style={{width: `${stats.totalUsers > 0 ? (stats.admins / stats.totalUsers) * 100 : 0}%`}}></div>
                                            </div>
                                            <span className="font-semibold text-gray-800">{stats.totalUsers > 0 ? Math.round((stats.admins / stats.totalUsers) * 100) : 0}%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow p-6">
                                <h3 className="text-xl font-bold text-gray-800 mb-4">System Status</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                        <span className="text-gray-700 font-semibold">System Status</span>
                                        <span className="bg-green-200 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">Active</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                                        <span className="text-gray-700 font-semibold">Database</span>
                                        <span className="bg-blue-200 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">Connected</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                                        <span className="text-gray-700 font-semibold">Maintenance Mode</span>
                                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${systemConfig.maintenanceMode ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
                                            {systemConfig.maintenanceMode ? 'ON' : 'OFF'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div>
                        <div className="mb-6 flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-800">Manage Users</h2>
                            <button
                                onClick={() => setShowAddUser(!showAddUser)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2"
                            >
                                <Plus size={18} /> Add User
                            </button>
                        </div>

                        {/* Add User Form */}
                        {showAddUser && (
                            <div className="bg-white rounded-lg shadow p-6 mb-6">
                                <h3 className="text-xl font-bold mb-4">Add New User</h3>
                                <form onSubmit={handleAddUser} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-gray-700 font-semibold mb-2">Full Name</label>
                                            <input
                                                type="text"
                                                value={newUser.fullName}
                                                onChange={(e) => setNewUser({...newUser, fullName: e.target.value})}
                                                placeholder="Enter full name"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 font-semibold mb-2">Email</label>
                                            <input
                                                type="email"
                                                value={newUser.email}
                                                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                                                placeholder="Enter email"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 font-semibold mb-2">Password</label>
                                            <input
                                                type="password"
                                                value={newUser.password}
                                                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                                                placeholder="Enter password"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 font-semibold mb-2">Role</label>
                                            <select
                                                value={newUser.role}
                                                onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="student">Student</option>
                                                <option value="instructor">Instructor</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition"
                                        >
                                            Add User
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowAddUser(false)}
                                            className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 rounded-lg transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Users Table */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            {loading ? (
                                <div className="p-6 text-center text-gray-500">Loading...</div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50 border-b border-gray-200">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Role</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Department</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map(u => (
                                                <tr key={u._id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                                                    <td className="px-6 py-4 text-sm text-gray-800 font-semibold">{u.fullName}</td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">{u.email}</td>
                                                    <td className="px-6 py-4 text-sm">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                            u.role === 'admin' ? 'bg-orange-100 text-orange-800' :
                                                            u.role === 'instructor' ? 'bg-purple-100 text-purple-800' :
                                                            'bg-green-100 text-green-800'
                                                        }`}>
                                                            {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">{u.department || '-'}</td>
                                                    <td className="px-6 py-4 text-sm">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                            {u.isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm flex gap-2">
                                                        <button
                                                            onClick={() => handleDeleteUser(u._id)}
                                                            className="text-red-600 hover:text-red-800 font-semibold flex items-center gap-1 transition"
                                                        >
                                                            <Trash2 size={16} /> Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
