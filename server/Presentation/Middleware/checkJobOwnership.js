import * as jobService from '../../Application/job.service.js'

export async function checkJobOwnership(req,res,next){
    try {
        const { jobId } = req.params;
        const userId = req.user._id; // Assumes verifyToken middleware ran first

        // Delegate the business logic to the Service Layer!
        await jobService.verifyJobOwnership(jobId, userId);

        // If no errors were thrown, they own it. Move to the controller.
        next();

    } catch (error) {
        // Translate Service errors to HTTP Responses
        if (error.message === "JOB_NOT_FOUND") {
            return res.status(404).json({ 
                success: false, 
                message: "Job not found." 
            });
        }
        
        if (error.message === "FORBIDDEN_ACCESS") {
            return res.status(403).json({ 
                success: false, 
                message: "Forbidden: You are not authorized to modify this job." 
            });
        }
        console.error("Authorization Error in checkJobOwnership:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error during authorization." 
        });
    }
};