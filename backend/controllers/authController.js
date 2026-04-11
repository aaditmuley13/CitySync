import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

export const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists', data: null });
        }

        const user = await User.create({ name, email, password });
        res.status(201).json({
            success: true,
            message: 'User created securely',
            data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            res.status(200).json({
                success: true,
                message: 'Login successful',
                data: { _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) }
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid email or password', data: null });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};
