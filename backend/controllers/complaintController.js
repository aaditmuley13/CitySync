import Complaint from '../models/Complaint.js';
import { resolveWardForLocation } from '../utils/wardResolver.js';
import {
    analyzeComplaint,
    mapStatusToEngine,
    mapEngineTierToPriority
} from '../utils/priorityEngineClient.js';

export const createComplaint = async (req, res) => {
    try {
        const {
            title = '',
            description,
            address = '',
            city = '',
            state = '',
            pincode = '',
            location,
            language = 'en'
        } = req.body;

        if (!description || !location?.latitude || !location?.longitude) {
            return res.status(400).json({
                success: false,
                message: 'description and location (latitude & longitude) are required',
                data: null
            });
        }

        const ward = resolveWardForLocation(location.latitude, location.longitude);

        const openStatuses = ['Pending', 'In Progress'];
        const wardContextCount = await Complaint.countDocuments({
            ward,
            status: { $in: openStatuses }
        });

        const enginePayload = {
            title: title || '',
            description,
            status: mapStatusToEngine('Pending'),
            comment_count: 0,
            language,
            ward_context_count: wardContextCount
        };

        const engineResult = await analyzeComplaint(enginePayload);

        let department = 'Unclassified';
        let priority = 'Medium';
        let aiClassification = {};
        let aiPriority = {};

        if (engineResult?.classification) {
            const dept = engineResult.classification.department;
            if (dept && String(dept).trim()) {
                department = String(dept).trim();
            }
            aiClassification = {
                confidence: engineResult.classification.confidence,
                modelUsed: engineResult.classification.model_used
            };
        }

        const category = department;

        if (engineResult?.prioritization) {
            const { base_tier, final_tier, escalation_applied, reason } = engineResult.prioritization;
            priority = mapEngineTierToPriority(final_tier);
            aiPriority = {
                baseTier: base_tier,
                escalationApplied: Boolean(escalation_applied),
                escalationReason: reason || null
            };
        }

        // --- SECOND STAGE REASONING: Problem-Specific Ward Density ---
        // Find all active problem statements with the EXACT SAME classification inside the same nearest ward
        const identicalIssuesInWard = await Complaint.countDocuments({
            ward,
            category: category,
            status: { $in: openStatuses }
        });

        if (identicalIssuesInWard >= 2 && priority !== 'Urgent') {
            priority = priority === 'Low' ? 'Medium' : priority === 'Medium' ? 'High' : 'Urgent';
            aiPriority.escalationApplied = true;
            aiPriority.escalationReason = `Smart Escalation: Found ${identicalIssuesInWard} other active "${category}" issues mapped to ${ward}, suggesting a larger localized infrastructure failure.`;
        }

        const complaint = await Complaint.create({
            title,
            description,
            category,
            priority,
            department,
            address,
            city,
            state,
            pincode,
            ward,
            location,
            aiClassification,
            aiPriority,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Complaint filed successfully',
            data: complaint,
            engine: engineResult
                ? {
                      classification: engineResult.classification,
                      prioritization: engineResult.prioritization
                  }
                : null,
            engineUnavailable: !engineResult
        });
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
