export const DEPARTMENT_MAP = {
    'Water': 'Water Supply & Sewerage Board',
    'Sanitation': 'Solid Waste Management & Sanitation Department',
    'Infrastructure': 'Roads & Public Infrastructure Department',
    'Power': 'Electricity & Street Lighting Department',
    'Traffic': 'Traffic Management & Urban Mobility Department',
    'Safety': 'Public Safety & Emergency Services Department',
    'Pollution': 'Environmental Protection & Pollution Control Board',
    'General': 'No Department Recognised',
    'No Department Recognised': 'No Department Recognised'
};
import Complaint from '../models/Complaint.js';
import { resolveWardForLocation } from '../utils/wardResolver.js';
import {
    analyzeComplaint,
    mapStatusToEngine,
    mapEngineTierToPriority
} from '../utils/priorityEngineClient.js';
import exifr from 'exifr';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const createComplaint = async (req, res) => {
    try {
        const {
            title = '',
            description,
            address = '',
            city = '',
            state = '',
            pincode = '',
            language = 'en'
        } = req.body;

        // Parse location from body (supports both JSON and FormData)
        let lat, lng;
        if (req.body.location && typeof req.body.location === 'object') {
            lat = parseFloat(req.body.location.latitude);
            lng = parseFloat(req.body.location.longitude);
        } else if (req.body.location && typeof req.body.location === 'string') {
            try {
                const loc = JSON.parse(req.body.location);
                lat = parseFloat(loc.latitude);
                lng = parseFloat(loc.longitude);
            } catch {
                lat = null; lng = null;
            }
        } else {
            lat = parseFloat(req.body.latitude);
            lng = parseFloat(req.body.longitude);
        }

        // ─── IMAGE UPLOAD + EXIF EXTRACTION ─────────────────────────
        let imagePath = null;
        let metadata = {};

        if (req.file) {
            const fileName = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
            const targetPath = path.join(__dirname, '../uploads', fileName);
            await fs.writeFile(targetPath, req.file.buffer);
            imagePath = `/uploads/${fileName}`;

            try {
                const exifData = await exifr.parse(req.file.buffer, { gps: true, translateKeys: true, translateValues: true });
                if (exifData) metadata = exifData;
                
                // If no location was provided by the user, try to extract from EXIF
                if ((lat == null || isNaN(lat)) && exifData?.latitude) {
                    lat = exifData.latitude;
                    lng = exifData.longitude;
                }
            } catch (exifErr) {
                console.log('No EXIF metadata in this image');
            }
        }

        if (!description || lat == null || lng == null || isNaN(lat) || isNaN(lng)) {
            return res.status(400).json({
                success: false,
                message: 'description and location (latitude & longitude) are required',
                data: null
            });
        }

        // ─── WARD RESOLUTION ────────────────────────────────────────
        const ward = resolveWardForLocation(lat, lng, `${address || ''} ${title || ''} ${description || ''}`, city || 'Nagpur');

        const openStatuses = ['Pending', 'In Progress'];
        const wardContextCount = await Complaint.countDocuments({
            ward,
            status: { $in: openStatuses }
        });

        // ─── AI ENGINE ──────────────────────────────────────────────
        const enginePayload = {
            title: title || '',
            description,
            status: mapStatusToEngine('Pending'),
            comment_count: 0,
            language,
            ward_context_count: wardContextCount
        };

        const engineResult = await analyzeComplaint(enginePayload);

        let category = 'No Department Recognised';
        let department = 'No Department Recognised';
        let priority = 'Medium';
        let aiClassification = { confidence: 0, modelUsed: 'CitySync AI Engine' };
        let aiPriority = {};

        const rawDept = String(engineResult?.classification?.department || '').trim();
        const conf = Number(engineResult?.classification?.confidence ?? 0);

        if (rawDept && rawDept !== 'No Department Recognised' && rawDept !== 'General' && rawDept !== 'Unclassified' && conf >= 0.4) {
            category = rawDept;
            department = DEPARTMENT_MAP[rawDept] || `${rawDept} Department`;
            aiClassification = {
                confidence: conf,
                modelUsed: engineResult?.classification?.model_used || 'CitySync AI Engine'
            };
        } else {
            category = 'No Department Recognised';
            department = 'No Department Recognised';
            aiClassification = {
                confidence: 0,
                modelUsed: engineResult?.classification?.model_used || 'CitySync AI Engine'
            };
        }

        if (engineResult?.prioritization) {
            const { base_tier, final_tier, escalation_applied, reason } = engineResult.prioritization;
            priority = mapEngineTierToPriority(final_tier);
            aiPriority = {
                baseTier: base_tier,
                escalationApplied: Boolean(escalation_applied),
                escalationReason: reason || null
            };
        }

        // ─── SECOND STAGE: Problem-Specific Ward Density ───────────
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

        // ─── SAVE ───────────────────────────────────────────────────
        const complaint = await Complaint.create({
            title,
            description,
            category,
            priority,
            department,
            image: imagePath,
            metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
            address,
            city,
            state,
            pincode,
            ward,
            location: {
                latitude: lat,
                longitude: lng
            },
            aiClassification,
            aiPriority,
            createdBy: req.user._id
        });

        const successMessage = department === 'No Department Recognised'
            ? 'No department recognised for this issue. It will be reviewed manually by civic administrators.'
            : `Your complaint has been successfully reported to the ${department}!`;

        res.status(201).json({
            success: true,
            message: successMessage,
            data: complaint,
            department: department,
            category: category,
            priority: priority,
            aiClassification,
            aiPriority,
            engine: engineResult
                ? {
                      classification: engineResult.classification,
                      prioritization: engineResult.prioritization
                  }
                : null,
            engineUnavailable: !engineResult
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

export const getComplaints = async (req, res) => {
    try {
        // --- AUTO-CLOSE LOGIC ---
        // Automatically close complaints that have been 'Resolved' for more than 7 days
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        await Complaint.updateMany(
            { status: 'Resolved', resolvedAt: { $lte: sevenDaysAgo } },
            { status: 'Closed' }
        );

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

        // Handle Admin Resolution Proof
        if (status === 'Resolved') {
            complaint.resolvedAt = Date.now();
            
            if (req.file) {
                const fileName = `resolution-${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
                const targetPath = path.join(__dirname, '../uploads', fileName);
                await fs.writeFile(targetPath, req.file.buffer);
                complaint.resolutionImage = `/uploads/${fileName}`;
            }
        }

        complaint.status = status;
        await complaint.save();

        res.status(200).json({ success: true, message: `Complaint marked as ${status}`, data: complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

export const verifyResolution = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

        // Ensure only the creator can verify
        if (complaint.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the reporter can verify the resolution' });
        }

        complaint.status = 'Closed';
        complaint.userVerified = true;
        await complaint.save();

        res.status(200).json({ success: true, message: 'Complaint verified and closed', data: complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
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

// ─── AI REAL-TIME PREVIEW ───────────────────────────────────────
export const previewAiAnalysis = async (req, res) => {
    try {
        const { title = '', description = '', ward = 'Unknown' } = req.body;
        const openStatuses = ['Pending', 'In Progress'];
        const wardContextCount = (ward && ward !== 'Unknown') ? await Complaint.countDocuments({
            ward,
            status: { $in: openStatuses }
        }) : 0;

        const enginePayload = {
            title: title || '',
            description: description || '',
            status: 'Open',
            comment_count: 0,
            language: 'en',
            ward_context_count: wardContextCount
        };

        const engineResult = await analyzeComplaint(enginePayload);

        const rawCat = String(engineResult?.classification?.department || '').trim();
        const conf = Number(engineResult?.classification?.confidence ?? 0);
        let department = 'No Department Recognised';
        let category = 'No Department Recognised';
        let priority = 'Low';
        let finalConfidence = 0;

        if (rawCat && rawCat !== 'No Department Recognised' && rawCat !== 'General' && rawCat !== 'Unclassified' && conf >= 0.4) {
            category = rawCat;
            department = DEPARTMENT_MAP[rawCat] || `${rawCat} Department`;
            finalConfidence = conf;
        }

        if (engineResult?.prioritization?.final_tier) {
            priority = mapEngineTierToPriority(engineResult.prioritization.final_tier);
        }

        res.json({
            success: true,
            data: {
                category,
                department,
                priority,
                confidence: finalConfidence,
                escalationReason: engineResult?.prioritization?.reason || null,
                modelUsed: engineResult?.classification?.model_used || 'CitySync AI Engine'
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getNagpurZones = async (req, res) => {
    try {
        const geojsonPath = path.join(__dirname, '../data/nagpur_zones.geojson');
        const content = await fs.readFile(geojsonPath, 'utf8');
        res.json({ success: true, data: JSON.parse(content) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
