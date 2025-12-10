import mongoose from "mongoose"

const DbCon = async()=>{
    try {
        const con = await mongoose.connect(process.env.DB_URL)
        .then(()=>{
            console.log("DB connected")
        })
    } catch (error) {
        console.log(error)
    }
} 

export default DbCon