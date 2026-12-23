import express from 'express';
import upload from '../middleware/multer.js';
import {
  registerUser,
  loginUser,
  getUser,
  changeUsername,
  deactivateAccount,
  forgotPassword,
  resetPassword,
  googleLogin,
  sendFeedback,
  uploadProfilePic,
  getLeaderboard,
} from '../controllers/userController.js';
import authenticateUser from '../middleware/authMiddleware.js';
const userRouter = express.Router();
userRouter.post('/uploadProfilePic', authenticateUser, upload.single('image1'),uploadProfilePic)
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/googlelogin',googleLogin);
userRouter.post('/forgotpassword',forgotPassword);
userRouter.post('/resetpassword',resetPassword);
userRouter.get('/leaderboard',authenticateUser, getLeaderboard);
userRouter.get('/user', authenticateUser, getUser);
userRouter.post('/deactivateAccount', authenticateUser, deactivateAccount);
userRouter.post('/sendFeedback', authenticateUser, sendFeedback);
userRouter.post('/username', authenticateUser, changeUsername);
export default userRouter;
