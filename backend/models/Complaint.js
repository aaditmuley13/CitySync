import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
    title: { type: String, default: '' },
    description: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, default: 'Medium', enum: ['Low', 'Medium', 'High', 'Urgent'] },
    status: { type: String, default: 'Pending', enum: ['Pending', 'In Progress', 'Resolved', 'Closed'] },
    department: { type: String, required: true },
    image: { type: String },           // Original proof from user
    resolutionImage: { type: String }, // Proof of completion from admin
    userVerified: { type: Boolean, default: false },
    resolvedAt: { type: Date },        // When admin marked it as Resolved
    metadata: { type: Object },        // Full EXIF metadata from uploaded image
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' },
    ward: { type: String, default: 'Unknown' },
    location: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true }
    },
    aiClassification: {
        confidence: { type: Number },
        modelUsed: { type: String }
    },
    aiPriority: {
        baseTier: { type: String },
        escalationApplied: { type: Boolean, default: false },
        escalationReason: { type: String, default: null }
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
