import express from 'express';
import { sendLoginOtp, verifyLoginOtp, sendSignupOtp, verifySignupOtp } from '../controllers/authController.js';

const router = express.Router();

// OTP-based passwordless auth
router.post('/send-login-otp', sendLoginOtp);
router.post('/verify-login-otp', verifyLoginOtp);
router.post('/send-signup-otp', sendSignupOtp);
router.post('/verify-signup-otp', verifySignupOtp);

export default router;
