import express from 'express'
import { addInstructors, getAllInstructors, getInstructorById, updateInstructor, deleteInstructor } from '../controllers/instructors.controllers.js'

const instructorRouter = express.Router()

instructorRouter.post("/add-instructor", addInstructors)
instructorRouter.get("/all-instructors", getAllInstructors)
instructorRouter.get("/find-instructor/:id", getInstructorById)
instructorRouter.put("/update-instructor/:id", updateInstructor)
instructorRouter.delete("/delete-instructor/:id", deleteInstructor)


export default instructorRouter