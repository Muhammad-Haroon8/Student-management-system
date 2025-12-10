import express from "express"
import cors from "cors"
import authRouter from "../routes/auth.routes.js"
import coursesRouter from "../routes/courses.routes.js"
import instructorRouter from "../routes/instructors.routes.js"
import enrollmentRouter from "../routes/enrollment.routes.js"
import submissionRouter from "../routes/submission.routes.js"

const app = express()

// Enhanced CORS configuration
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false
}))

app.use(express.json())

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
    next()
})

app.use("/api/auth", authRouter)
app.use("/api/courses", coursesRouter)
app.use("/api/instructors", instructorRouter)
app.use("/api/enrollments", enrollmentRouter)
app.use("/api/submissions", submissionRouter)

app.get("/", (req, res)=>{
    res.send("Welcome to LMS")
})

// Test route
app.get("/test", (req, res)=>{
    res.json({message: "Test route working"})
})

// 404 handler
app.use((req, res) => {
    console.error(`[404] ${req.method} ${req.path} - No route matched`)
    res.status(404).json({message: "Route not found", path: req.path, method: req.method})
})

// Error handler
app.use((err, req, res, next) => {
    console.error(`[ERROR] ${err.message}`, err.stack)
    res.status(500).json({message: "Internal server error", error: err.message})
})

export default app