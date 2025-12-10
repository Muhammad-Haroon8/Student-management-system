import mongoose from 'mongoose'

console.log("Loading Course model...")

const courseSchema = new mongoose.Schema({
    courseName:{
        type: String,
        unique: true,
        required: true,
    },
    courseInstructor:{
        type: String,
        default: 'Instructor',
    },
    courseDuration:{
        type: String,
        required: true,
    },
    difficultyLevel:{
        type: String,
        required: true,
    },
    description:{
        type: String,
        default: '',
    },
    credits:{
        type: Number,
        default: 3,
    },
    materials:[{
        _id: {
            type: String,
            default: () => new Date().getTime().toString()
        },
        title: {
            type: String,
            required: true
        },
        type: {
            type: String,
            required: true
        },
        description: {
            type: String,
            default: ''
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
},{timestamps: true})

export const Course = mongoose.model("Course", courseSchema)