import mongoose from 'mongoose';

const otpTokenSchema = new mongoose.Schema({
    email: { type: String, required: true },
    otpCode: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: 1800 } // 30 minutes
});

export default mongoose.model('OtpToken', otpTokenSchema);
