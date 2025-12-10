import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom'
import RootLayout from './Layout/RootLayout'
import Home from './Components/Home'
import NotFound from './Components/NotFound'
import GetAllInstructors from './Components/Instructors/GetAllInstructors'
import GetAllCourses from './Components/Courses/GetAllCourses'
import AddInstructor from './Components/Instructors/AddInstructor'
import UpdateInstructor from './Components/Instructors/UpdateInstructor'
import AddCourse from './Components/Courses/AddCourse'
import Login from './Components/Auth/Login'
import Signup from './Components/Auth/Signup'
import AdminDashboard from './Components/Dashboards/AdminDashboard'
import InstructorDashboard from './Components/Dashboards/InstructorDashboard'
import StudentDashboard from './Components/Dashboards/StudentDashboard'

function App() {
const router = createBrowserRouter(
    createRoutesFromElements(
      <>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/instructor-dashboard" element={<InstructorDashboard />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Home />} />
          <Route path='all-instructors' element={<GetAllInstructors />} />
          <Route path='add-instructor' element={<AddInstructor />}/>
          <Route path='update-instructor/:id' element={<UpdateInstructor />}/>
          <Route path='all-courses' element={<GetAllCourses />} />
          <Route path='add-course' element={<AddCourse />}/>
          <Route path="*" element={<NotFound />} />
        </Route>
      </>
    )
  )

  return (
    <RouterProvider router={router} />
  )
}

export default App
