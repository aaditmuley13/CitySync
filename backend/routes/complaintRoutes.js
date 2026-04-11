import express from 'express';
import { 
    createComplaint, 
    getComplaints, 
    getComplaintById, 
    updateComplaintStatus, 
    deleteComplaint 
} from '../controllers/complaintController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, createComplaint)
    .get(getComplaints);

router.route('/:id')
    .get(getComplaintById)
    .put(protect, updateComplaintStatus)
    .delete(protect, deleteComplaint);

export default router;
