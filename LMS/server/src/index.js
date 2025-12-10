import dotenv from "dotenv"
import app from "./app.js"
import DbCon from '../db/dbCon.js'

dotenv.config()

    DbCon()
    .then(
    app.listen(process.env.PORT, ()=>{
        console.log(`App running at port ${process.env.PORT}`)
    }))