import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
    description: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, default: 'Medium', enum: ['Low', 'Medium', 'High', 'Urgent'] },
    status: { type: String, default: 'Pending', enum: ['Pending', 'In Progress', 'Resolved'] },
    department: { type: String, required: true },
    location: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true }
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
