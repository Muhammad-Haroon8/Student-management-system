import mongoose from 'mongoose'

const instructorSchema = new mongoose.Schema({
    instructorName:{
        type: String,
        lowercase: true,
        required: true,
    },
    qualification:{
        type: String,
    },
    contact:{
        type: String,
        required: true,
    },

},{timestamps: true})

export const Instructor = new mongoose.model("Instructor", instructorSchema)