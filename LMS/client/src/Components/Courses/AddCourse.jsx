import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const AddCourse = () => {
    const [instructors, setInstructors] = useState([])
    const [assignedInstructor, setAssignedInstructor] = useState("")

    const [course, setCourse] = useState({
        courseName:'',
        courseInstructor:'',
        courseDuration:'',
        difficultyLevel:''
    })

    const fetchInstructors = async()=>{
        try {
            const response = await axios.get("http://localhost:3638/api/instructors/all-instructors")
            console.log(response)
            if(response.data.success){
                const data = response.data.data
                setInstructors(data)
                console.log(data)
            }
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(()=>{fetchInstructors()},[])

    const levels = [
        {label: "Easy", value:"Easy"},
        {label: "Moderate", value:"Moderate"},
        {label: "Hard", value:"Hard"},
    ]

    const handleChange = (e) =>{
        const {name, value} = e.target
        setCourse({...course, [name]:value})
    }

    

    const handleSubmit = async(e) =>{
        e.preventDefault()
        try {
            const response = await axios.post("http://localhost:3638/api/courses/add-course", course)
            if(response.data.success){
                navigate('/all-courses')
            }
        } catch (error) {
            console.log(error)
        }
    }

  return (
    <>
                <div className='fixed inset-0 bg-black/5 backdrop-blur-xs flex justify-center items-center'>
                    <div className='w-[600px] flex flex-col'>
                        <div className=' bg-white rounded-xl shadow-2xl'>
                            <div className='p-4 flex justify-between items-center'>
                                <h1 className='font-bold text-blue-600 text-xl'>Add Coure</h1>
                                <Link to='/all-courses' className=' text-blue-800 place-self-end'>X</Link>
                            </div>
                            <hr />
                            <div className='p-4 bg-gray-50 rounded-b-xl'>
                                <form onSubmit={handleSubmit}>
                                    <div className='flex flex-col'>
                                        <label htmlFor="courseName">Course Name <span className='text-red-700'>*</span></label>
                                        <input type="text" name="courseName" id="courseName" className='p-2 focus:outline-none bg-white' placeholder='Enter course name' 
                                        onChange={handleChange} required />
                                    </div>
                                    <div className='flex flex-col'>
                                        <label htmlFor="courseDuration">Course Duration <span className='text-red-700'>*</span></label>
                                        <input type="text" name="courseDuration" id="courseDuration" className='p-2 focus:outline-none bg-white' placeholder='Enter instructor qualifications'
                                        onChange={handleChange} required />
                                    </div>
                                    <div className='flex flex-col'>
                                        <label htmlFor="courseInstructor">Select Instructor <span className='text-red-700'>*</span></label>
                                        <select name='courseInstructor' value={course.courseInstructor} onChange={handleChange} required>
                                            <option className='text-gray-300 focus:text-gray-300'>Please select</option>
                                            {instructors && instructors.map((instructor)=>(
                                                <option key={instructor._id} value={instructor._id}>{instructor.instructorName}</option>
                                            ))}
                                        </select>
                                    </div>
                                    
                                    <div className='flex flex-col'>
                                        <label htmlFor="difficultyLevel">Difficulty Level <span className='text-red-700'>*</span></label>
                                        <select name='difficultyLevel' value={course.difficultyLevel} onChange={handleChange} required>
                                            <option className='text-gray-300 focus:text-gray-300' value="">Please select</option>
                                            {levels && levels.map((level, i)=>(
                                                <option key={i} value={level.value}>{level.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button className='mt-4 py-2 px-8 w-full bg-blue-600 rounded shadow-sm text-white font-medium hover:bg-blue-800'>Save Course</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </>
  )
}

export default AddCourse