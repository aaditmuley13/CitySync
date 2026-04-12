import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, unique: true, sparse: true }, // Make it unique but optional for existing users
    password: { type: String, required: true }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
