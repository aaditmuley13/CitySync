import Complaint from '../models/Complaint.js';

export const createComplaint = async (req, res) => {
    try {
        const { description, category, priority, department, location } = req.body;

        const complaint = await Complaint.create({
            description,
            category,
            priority,
            department,
            location,
            createdBy: req.user._id
        });

        res.status(201).json({ success: true, message: 'Complaint filed successfully', data: complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

export const getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().populate('createdBy', 'name email').sort({ createdAt: -1 });
        res.status(200).json({ success: true, message: 'Complaints retrieved', data: complaints });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

export const getComplaintById = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id).populate('createdBy', 'name email');
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found', data: null });
        
        res.status(200).json({ success: true, message: 'Complaint retrieved', data: complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

export const updateComplaintStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const complaint = await Complaint.findById(req.params.id);
        
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found', data: null });

        complaint.status = status;
        await complaint.save();

        res.status(200).json({ success: true, message: 'Complaint status updated', data: complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

export const deleteComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findByIdAndDelete(req.params.id);
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found', data: null });

        res.status(200).json({ success: true, message: 'Complaint deleted', data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};
