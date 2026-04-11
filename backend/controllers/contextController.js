const axios = require('axios');

// Assuming you have a Mongoose model named 'Complaint'
// const Complaint = require('../models/Complaint');

/**
 * Express Controller Function to receive a new complaint and route it
 */
async function processNewComplaint(req, res) {
    // 1. Data coming from User App / Frontend Widget
    const { title, description, department, lat, lng } = req.body;
    
    // 2. Determine Ward (using the Turf.js logic we wrote in findWard.js)
    // For demonstration, let's pretend turf returned 'Chargaon'
    const wardName = 'Chargaon'; 

    try {
        // ============================================
        // STEP A: GATHER WARD CONTEXT (MONGODB QUERY)
        // ============================================
        
        // Let's count how many complaints currently exist for this exact issue in this exact ward.
        // E.g., How many Open Water Supply complaints exist in Chargaon?
        /*
        const contextCount = await Complaint.countDocuments({
            ward: wardName,
            department: department,
            status: 'Open'
        });
        */
        
        // Mocking the DB count result for now. Let's say there are 4 open issues.
        const contextCount = 4;
        
        // ============================================
        // STEP B: GET PRIORITY SCORE FROM PYTHON API
        // ============================================
        
        // Call the FastAPI service we just wrote in priority_service.py
        const pythonApiUrl = 'http://localhost:8000/predict-priority';
        
        const response = await axios.post(pythonApiUrl, {
            title: title,
            description: description,
            status: "Open",
            comment_count: 0,
            language: "en",
            ward_context_count: contextCount // We pass the MongoDB context check here!
        });

        // The python API evaluates the RF prediction AND the context escalation rule
        const priorityResult = response.data;
        const finalPriority = priorityResult.final_priority_tier; // 'HIGH', 'MEDIUM', 'LOW'

        // Log if an escalation happened due to our Context Logic
        if (priorityResult.escalation_applied) {
            console.log(`[ALERT] Ticket Escalated -> Reason: ${priorityResult.escalation_message}`);
        }

        // ============================================
        // STEP C: SAVE COMPLAINT TO MONGODB
        // ============================================
        
        /*
        const newComplaint = new Complaint({
            title,
            description,
            department,
            ward: wardName,
            priority: finalPriority,
            location: {
                type: 'Point',
                coordinates: [lng, lat]
            }
        });
        await newComplaint.save();
        */

        return res.status(201).json({
            success: true,
            message: "Complaint registered and prioritized successfully.",
            ward: wardName,
            priorityAssigned: finalPriority,
            priorityDetails: priorityResult
        });
        
    } catch (error) {
        console.error("Error creating complaint or contacting Engine:", error.message);
        return res.status(500).json({ error: "Failed to process complaint." });
    }
}

module.exports = {
    processNewComplaint
};
