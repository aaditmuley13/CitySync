import User from '../models/User.js';
import OtpToken from '../models/OtpToken.js';
import { sendOtpEmail } from '../utils/emailService.js';
import otpGenerator from 'otp-generator';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret_fallback', { expiresIn: '30d' });
};

export const sendLoginOtp = async (req, res) => {
    try {
        const { identifier } = req.body; // Email or Phone number
        
        // 1. Find user by email or phone
        const user = await User.findOne({ 
            $or: [{ email: identifier }, { phone: identifier }] 
        });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found. Please sign up.' });
        }

        // 2. Generate new 6-digit strictly numerical OTP
        const otpCode = otpGenerator.generate(6, { digits: true, lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });
        
        // 3. Delete any existing OTPs for them so only the latest is active
        await OtpToken.deleteMany({ email: user.email });
        await OtpToken.create({ email: user.email, otpCode });
        console.log(`🚀 Saved OTP ${otpCode} for ${user.email} (ID: ${user._id})`);
        
        // 4. Send email
        await sendOtpEmail(user.email, otpCode);

        // We return the email address so the frontend knows who it mailed if they typed their phone number
        res.status(200).json({ success: true, message: 'OTP sent to your registered email', email: user.email });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const verifyLoginOtp = async (req, res) => {
    try {
        const { email, otp } = req.body; 
        console.log(`🔍 Verifying OTP for ${email}: ${otp}`);
        
        const user = await User.findOne({ 
            $or: [{ email: email }, { phone: email }] 
        });

        if (!user) {
            console.warn('❌ User not found for identifier:', email);
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        console.log(`✅ Found user: ${user.email}. Checking against DB...`);
        
        // DEBUG: Peek at what is actually in the DB for this user
        const allTokens = await OtpToken.find({ email: user.email });
        console.log(`📋 DB has ${allTokens.length} tokens for this email:`, allTokens.map(t => t.otpCode));

        const validOtp = await OtpToken.findOne({ email: user.email, otpCode: otp.trim() });
        
        if (!validOtp) {
            console.warn(`❌ OTP Mismatch or Expired for ${user.email}. Provided: "${otp}"`);
            return res.status(401).json({ success: false, message: 'Invalid or expired OTP' });
        }

        console.log('🎉 OTP Match! Cleaning up and logging in.');
        await OtpToken.deleteMany({ email: user.email }); 

        res.status(200).json({
            success: true,
            data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const sendSignupOtp = async (req, res) => {
    try {
        const { email, phone } = req.body;
        
        // Ensure no duplicate accounts
        const userExists = await User.findOne({ $or: [{ email }, { phone }] });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User with this email or phone already exists. Please log in.' });
        }

        const otpCode = otpGenerator.generate(6, { digits: true, lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });
        await OtpToken.deleteMany({ email });
        await OtpToken.create({ email, otpCode });
        
        await sendOtpEmail(email, otpCode);

        res.status(200).json({ success: true, message: 'OTP successfully sent to your email.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const verifySignupOtp = async (req, res) => {
    try {
        const { name, email, phone, otp } = req.body;
        console.log(`🔍 Verifying Signup OTP for ${email}: ${otp}`);

        // DEBUG: Peek at what is actually in the DB 
        const allTokens = await OtpToken.find({ email });
        console.log(`📋 [Signup] DB has ${allTokens.length} tokens for this email:`, allTokens.map(t => t.otpCode));

        const validOtp = await OtpToken.findOne({ email, otpCode: otp.trim() });
        
        if (!validOtp) {
            console.warn(`❌ Signup OTP Mismatch or Expired for ${email}. Provided: "${otp}"`);
            return res.status(401).json({ success: false, message: 'Invalid or expired OTP' });
        }

        console.log('🎉 Signup OTP Match! Creating user.');
        // OTP Valid. Securely create user
        const user = await User.create({ name, email, phone });
        await OtpToken.deleteMany({ email }); // security cleanup

        res.status(201).json({
            success: true,
            data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
