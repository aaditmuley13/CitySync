import mongoose from 'mongoose';

const otpTokenSchema = new mongoose.Schema({
    email: { type: String, required: true },
    otpCode: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: 300 } // Auto-delete after 5 minutes
});

export default mongoose.model('OtpToken', otpTokenSchema);
