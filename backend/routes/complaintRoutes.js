import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { 
    createComplaint, 
    getComplaints, 
    getComplaintById, 
    updateComplaintStatus, 
    deleteComplaint,
    verifyResolution,
    previewAiAnalysis,
    getNagpurZones
} from '../controllers/complaintController.js';

const router = express.Router();

router.post('/preview', previewAiAnalysis);
router.get('/zones', getNagpurZones);

router.route('/')
    .post(protect, upload.single('image'), createComplaint)
    .get(getComplaints);

router.route('/:id')
    .get(getComplaintById)
    .put(protect, upload.single('image'), updateComplaintStatus)
    .delete(protect, deleteComplaint);

router.post('/verify/:id', protect, verifyResolution);

export default router;
