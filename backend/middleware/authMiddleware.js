import jwt from 'jsonwebtoken'
import User from '../models/User.js';

// Puts the signed-in user on req.user. The user always comes from the token,
// never from an email or id sent by the client.
const authenticateUser = async (req, res, next) => {
    const { token } = req.headers;
    if (!token) {
        return res.status(401).json({ success: false, message: 'Please log in to continue.' })
    }
    let userId;
    try {
        userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    } catch {
        return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' })
    }
    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({ success: false, message: 'This account no longer exists.' })
        }
        req.user = user;
        next();
    } catch (error) {
        console.error("Error authenticating user:", error);
        res.status(500).json({ success: false, message: 'Server error. Please try again later.' })
    }
}
export default authenticateUser;
