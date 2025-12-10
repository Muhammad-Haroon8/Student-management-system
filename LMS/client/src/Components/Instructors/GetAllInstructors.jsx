import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const GetAllInstructors = () => {
  let sno = 1
  const [instructors, setInstructors] = useState([])

  const fetchInstructors = async () => {
    try {
      const response = await axios.get("http://localhost:3638/api/instructors/all-instructors")
      if (response.data.success) {
        setInstructors(response.data.data)
      }
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchInstructors()
  }, [])

  const handleDelete = async(id) =>{
    try {
      const reponse = await axios.delete(`http://localhost:3638/api/instructors/delete-instructor/${id}`)
      if(reponse.data.success){
        fetchInstructors()
      }
    } catch (error) {
      console.log(error)
    }
  }


  return (
    <>
      <div className='mt-4 flex flex-col gap-2'>
          <div className='flex justify-around items-center gap-4'>
            <Link to='/' className='text-xs rounded-full hover:bg-gray-300 hover:px-2 hover:py-2'>Back</Link>
            <Link to='/add-instructor' className='bg-green-400 text-white text-md py-1 px-2.5 rounded-md hover:bg-green-700 hover:text-yellow-500'>Add Instructor</Link>
          </div>
          <div className='place-self-center'>
            <table className='min-w-full table-auto border-collapse'>
              <thead className='bg-gray-300 rounded border-b-2 border-gray-100'>
                <tr>
                  <th className='px-4 py-2 text-sm font-bold tracking-wide text-center'>Sr. No.</th>
                  <th className='px-4 py-2 text-sm font-bold tracking-wide text-center'>Instructor Name</th>
                  <th className='px-4 py-2 text-sm font-bold tracking-wide text-center'>Qualification</th>
                  <th className='px-4 py-2 text-sm font-bold tracking-wide text-center'>Email</th>
                  <th className='px-4 py-2 text-sm font-bold tracking-wide text-center'>Actions</th>
                </tr>
              </thead>
              <tbody className='bg-slate-100 rounded'>
                {instructors && instructors.map((instructor) => (
                  <tr key={instructor._id}>
                    <td className='px-4 py-1.5 text-sm text-center'>{sno++}</td>
                    <td className='px-4 py-1.5 text-sm text-left'>{instructor.instructorName}</td>
                    <td className='px-4 py-1.5 text-sm text-left'>{instructor.qualification}</td>
                    <td className='px-4 py-1.5 text-sm text-left'>{instructor.contact}</td>
                    <td className='px-4 py-1.5 text-sm text-left'>
                      <Link to={`/update-instructor/${instructor._id}`} className='py-1 px-3 text-sm bg-amber-400 text-gray-50 rounded'>Edit</Link>
                      <button className='ms-2 py-1 px-3 bg-amber-600 text-sm text-gray-100 rounded' onClick={()=>handleDelete(instructor._id)} >Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
    </>
  )
}

export default GetAllInstructors