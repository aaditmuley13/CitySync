import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret_fallback', { expiresIn: '30d' });
};

export const signup = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        
        if (!name || !email || !password) {
             return res.status(400).json({ success: false, message: 'Please provide all required fields' });
        }
        
        const userExists = await User.findOne({ $or: [{ email }, { phone: phone || '' }] });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User with this email or phone already exists.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({ name, email, phone, password: hashedPassword });

        res.status(201).json({
            success: true,
            data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { identifier, password } = req.body; 
        
        if (!identifier || !password) {
            return res.status(400).json({ success: false, message: 'Please provide identifier and password' });
        }
        
        const user = await User.findOne({ 
            $or: [{ email: identifier }, { phone: identifier }] 
        });

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        res.status(200).json({
            success: true,
            data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
