import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const AddInstructor = () => {
    const navigate = useNavigate()
    const [data, setData] = useState({
        instructorName:'',
        qualification:'',
        contact:''
    })

    const handleChange = (e) =>{
        setData({...data, [e.target.name]:e.target.value})
    }

    const handleSubmit = async (e) =>{
        e.preventDefault()
        try {
            const response = await axios.post("http://localhost:3638/api/instructors/add-instructor", data)
            if(response.data){
                navigate('/all-instructors')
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
                            <h1 className='font-bold text-blue-600 text-xl'>Add Instructor</h1>
                            <Link to='/all-instructors' className=' text-blue-800 place-self-end'>X</Link>
                        </div>
                        <hr />
                        <div className='p-4 bg-gray-50 rounded-b-xl'>
                            <form onSubmit={handleSubmit}>
                                <div className='flex flex-col'>
                                    <label htmlFor="instructorName">Name <span className='text-red-700'>*</span></label>
                                    <input type="text" name="instructorName" id="instructorName" className='p-2 focus:outline-none bg-white' placeholder='Enter instructor name' 
                                    onChange={handleChange} required />
                                </div>
                                <div className='flex flex-col'>
                                    <label htmlFor="qualification">Qualification</label>
                                    <input type="text" name="qualification" id="qualification" className='p-2 focus:outline-none bg-white' placeholder='Enter instructor qualifications'
                                    onChange={handleChange} />
                                </div>
                                <div className='flex flex-col'>
                                    <label htmlFor="contact">Email <span className='text-red-700'>*</span></label>
                                    <input type="email" name="contact" id="contact" className='p-2 focus:outline-none bg-white' placeholder='Enter email address'
                                    onChange={handleChange} required />
                                </div>
                                <button className='mt-4 py-2 px-8 w-full bg-blue-600 rounded shadow-sm text-white font-medium hover:bg-blue-800'>Save</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default AddInstructor