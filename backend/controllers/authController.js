import User from '../models/User.js';
import OtpToken from '../models/OtpToken.js';
import { sendOtpEmail } from '../utils/emailService.js';
import otpGenerator from 'otp-generator';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret_fallback', { expiresIn: '30d' });
};

// ─── LOGIN: Send OTP ───────────────────────────────────────────
export const sendLoginOtp = async (req, res) => {
    try {
        const { identifier } = req.body;
        const user = await User.findOne({ 
            $or: [{ email: identifier }, { phone: identifier }] 
        });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found. Please sign up.' });
        }

        const otpCode = otpGenerator.generate(6, { digits: true, lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });
        await OtpToken.deleteMany({ email: user.email });
        await OtpToken.create({ email: user.email, otpCode });
        
        await sendOtpEmail(user.email, otpCode);
        const hasEmailCreds = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
        res.status(200).json({ 
            success: true, 
            message: hasEmailCreds ? 'OTP sent to your registered email' : `[DEV MODE] OTP: ${otpCode}`,
            email: user.email,
            devOtp: hasEmailCreds ? undefined : otpCode
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── LOGIN: Verify OTP ─────────────────────────────────────────
export const verifyLoginOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        
        // Find user by email or phone (the 'email' field here is the identifier from step 1)
        const user = await User.findOne({ 
            $or: [{ email: email }, { phone: email }] 
        });

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const validOtp = await OtpToken.findOne({ email: user.email, otpCode: otp.trim() });
        
        if (!validOtp) {
            return res.status(401).json({ success: false, message: 'Invalid or expired OTP' });
        }

        await OtpToken.deleteMany({ email: user.email });

        res.status(200).json({
            success: true,
            data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── SIGNUP: Send OTP ───────────────────────────────────────────
export const sendSignupOtp = async (req, res) => {
    try {
        const { email, phone } = req.body;
        
        const userExists = await User.findOne({ $or: [{ email }, { phone: phone || '' }] });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User with this email or phone already exists. Please log in.' });
        }

        const otpCode = otpGenerator.generate(6, { digits: true, lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });
        await OtpToken.deleteMany({ email });
        await OtpToken.create({ email, otpCode });
        
        await sendOtpEmail(email, otpCode);
        const hasEmailCreds = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
        res.status(200).json({ 
            success: true, 
            message: hasEmailCreds ? 'OTP successfully sent to your email.' : `[DEV MODE] OTP: ${otpCode}`,
            devOtp: hasEmailCreds ? undefined : otpCode
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── SIGNUP: Verify OTP ─────────────────────────────────────────
export const verifySignupOtp = async (req, res) => {
    try {
        const { name, email, phone, otp } = req.body;

        const validOtp = await OtpToken.findOne({ email, otpCode: otp.trim() });
        
        if (!validOtp) {
            return res.status(401).json({ success: false, message: 'Invalid or expired OTP' });
        }

        const user = await User.create({ name, email, phone });
        await OtpToken.deleteMany({ email });

        res.status(201).json({
            success: true,
            data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
