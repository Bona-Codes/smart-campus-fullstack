
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import connect from './config/db.js'
import { User } from './models/index.js'

async function createAdmin() {
    try {
        const email = process.env.ADMIN_EMAIL
        const password = process.env.ADMIN_PASSWORD

        if (!email || !password || password.length < 12) {
            throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env')
        }

        await connect()

        const existingAdmin = await User.findOne({
            email: email.toLowerCase()
        })

        if (existingAdmin) {
            console.log('Administrator already exists.')
            return
        }

        const passwordHash = await bcrypt.hash(password, 12)

        await User.create({
            name: 'System Administrator',
            email: email.toLowerCase(),
            passwordHash,
            role: 'admin',
            active: true
        })

        console.log('Administrator created successfully.')
    } catch (error) {
        console.error(error.message)
        process.exitCode = 1
    } finally {
        await mongoose.disconnect()
    }
}

createAdmin()
