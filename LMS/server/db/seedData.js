import mongoose from 'mongoose'
import { User } from '../models/user.models.js'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

const seedData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.DB_URL)
        console.log('Connected to MongoDB')

        // Check if users already exist
        const existingUsers = await User.countDocuments()
        if (existingUsers > 0) {
            console.log('Demo users already exist. Skipping seed.')
            process.exit(0)
        }

        // Hash passwords
        const hashedPassword = await bcrypt.hash('password123', 10)

        // Create demo users
        const demoUsers = [
            {
                fullName: 'Admin User',
                email: 'admin@lms.com',
                password: hashedPassword,
                role: 'admin',
                bio: 'System Administrator',
                phone: '03001234567',
                department: 'Administration',
                isActive: true
            },
            {
                fullName: 'Instructor User',
                email: 'instructor@lms.com',
                password: hashedPassword,
                role: 'instructor',
                bio: 'Senior Instructor',
                phone: '03009876543',
                department: 'Computer Science',
                isActive: true
            },
            {
                fullName: 'Student User',
                email: 'student@lms.com',
                password: hashedPassword,
                role: 'student',
                bio: 'Enthusiastic Learner',
                phone: '03005555555',
                department: 'Engineering',
                isActive: true
            }
        ]

        // Insert demo users
        const createdUsers = await User.insertMany(demoUsers)
        console.log('✅ Demo users created successfully:')
        createdUsers.forEach(user => {
            console.log(`   - ${user.email} (${user.role})`)
        })

        // Disconnect
        await mongoose.disconnect()
        console.log('✅ Seed completed successfully!')
        process.exit(0)
    } catch (error) {
        console.error('❌ Seed error:', error.message)
        process.exit(1)
    }
}

seedData()
