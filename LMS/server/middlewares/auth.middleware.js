import jwt from 'jsonwebtoken'

export const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization
        console.log('[AUTH] Authorization header:', authHeader ? 'Present' : 'Missing')
        
        const token = authHeader?.split(' ')[1]

        if (!token) {
            console.log('[AUTH] No token provided')
            return res.status(401).json({ message: 'No token provided' })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
        console.log('[AUTH] Token verified for user:', decoded.id)
        req.user = decoded
        next()
    } catch (error) {
        console.error('[AUTH] Authentication error:', error.message)
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired' })
        }
        return res.status(401).json({ message: 'Invalid token' })
    }
}

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            console.log('[AUTH] No user in request')
            return res.status(401).json({ message: 'Unauthorized' })
        }

        console.log('[AUTH] Checking role:', req.user.role, 'against allowed:', roles)
        if (!roles.includes(req.user.role)) {
            console.log('[AUTH] Role not authorized')
            return res.status(403).json({ message: 'Forbidden: Insufficient permissions' })
        }

        next()
    }
}
