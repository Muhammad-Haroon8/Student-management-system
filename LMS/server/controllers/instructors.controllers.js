import { Instructor } from "../models/instructors.models.js";

export const addInstructors = async(req, res)=>{
    try {
        const {instructorName, qualification, contact} = req.body
        if(!instructorName || !contact){
            res.status(404).json({success:false, message:"Instructor name and contact are required"})
        }
        const newInstructor = new Instructor({instructorName, qualification, contact})
        const savedInstructor = await newInstructor.save()
        if(!savedInstructor){
            return res.status(400).json({success:false, message:"Error in saving instructor data"})
        }
        return res.status(200).json({success:true, data:savedInstructor, message:"Instructor data successfull saved"})
    } catch (error) {
        console.log(error)
        return res.status(500).json({success: false, message:"Internal Server Error"})
    }
}

export const getAllInstructors = async(req, res)=>{
    try {
        const allInstructors = await Instructor.find()
        if(!allInstructors){
            return res.status(400).json({success:false, message:"Error in getting Instructor data"})
        }
        return res.status(200).json({success:true, data:allInstructors, message:"Instructors list found successfully"})
        
    } catch (error) {
        console.log(error)
        return res.status(500).json({success: false, message:"Internal Server Error"})
    }
}

export const getInstructorById = async(req, res)=>{
    try {
        const instructorId = req.params.id
        if(!instructorId){
            res.status(400).json({success:false, message:"Instructor id is mandetory"})
        }
        const instructorFound = await Instructor.findById({_id:instructorId})
        if(!instructorFound){
            res.status(404).json({success: false, message:"Instructor doesn't exist"})
        }
        res.status(200).json({success:true, data:instructorFound, message:"Instructor found"})
    } catch (error) {
        console.log(error)
        return res.status(500).json({success: false, message:"Internal Server Error"})
    }
}

export const updateInstructor = async(req, res)=>{
    try {
        const instructorId = req.params.id
        if(!instructorId){
            res.status(400).json({success:false, message:"Instructor id is mandetory"})
        }
        const updatedInstructor = await Instructor.findByIdAndUpdate({_id:instructorId}, req.body, {new:true})
        if(!updatedInstructor){
            res.status(404).json({success: false, message:"Instructor doesn't exist"})
        }
        res.status(200).json({success:true, data:updatedInstructor, message:"Instructor updated successfully"})
    } catch (error) {
        console.log(error)
        return res.status(500).json({success: false, message:"Internal Server Error"})
    }
}

export const deleteInstructor = async(req, res)=>{
    try {
        const instructorId = req.params.id
        if(!instructorId){
            res.status(400).json({success:false, message:"Instructor id is mandetory"})
        }
        const deletedInstructor = await Instructor.findByIdAndDelete({_id:instructorId})
        if(!deletedInstructor){
            res.status(404).json({success: false, message:"Instructor doesn't exist"})
        }
        res.status(200).json({success:true, data:deletedInstructor, message:"Instructor deleted successfully"})
    } catch (error) {
        console.log(error)
        return res.status(500).json({success: false, message:"Internal Server Error"})
    }
}