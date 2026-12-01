import nodemailer from 'nodemailer';

const getTransporter = () => {
    const user = process.env.EMAIL_USER ? process.env.EMAIL_USER.trim() : '';
    const pass = process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, '') : '';
    return nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass }
    });
};

export const sendOtpEmail = async (email, otpCode) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('⚠️ WARNING: EMAIL_USER is missing in .env!');
        console.log(`🔐 [DEV MODE] Simulated Email Sent. Use OTP Code: ${otpCode}`);
        return true; 
    }

    try {
        const transporter = getTransporter();
        const mailOptions = {
            from: process.env.EMAIL_USER.trim(),
            to: email,
            subject: 'CitySync Security Verification Code',
            html: `<div style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
                    <h2>Welcome to CitySync!</h2>
                    <p>Your one-time password (OTP) verification code is:</p>
                    <h1 style="color: #4F46E5; letter-spacing: 5px; font-size: 32px; background: #f3f4f6; display: inline-block; padding: 10px 20px; border-radius: 8px;">${otpCode}</h1>
                    <p>This code will automatically expire in 5 minutes. Do not share it with anyone.</p>
                   </div>`
        };
        await transporter.sendMail(mailOptions);
        console.log(`✉️ OTP Email successfully sent securely to ${email}`);
    } catch (error) {
        console.error('❌ Error sending OTP email:', error);
        throw new Error('Could not send email. Please check your credentials.');
    }
};
