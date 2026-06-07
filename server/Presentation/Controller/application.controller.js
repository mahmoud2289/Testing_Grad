import { application } from 'express'
import * as applicationService from '../../Application/application.service.js'

export async function createApplication(req, res) {
    try {
        const userId = req.user._id
        const jobId = req.params.jobId

        if (!userId || !jobId) return res.status(400).json({ error: "Missing required information" })
        await applicationService.createApplication(userId, jobId)
        return res.json({ message: "Success" })
    } catch (error) {
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(400).json({ error: "Incorrect Job ID" });
        }
        if (error.message === "Job Not Active") {
            return res.status(400).json({ error: "Job is not Active" });
        }
        if (error.message === "User has applied on this job before") {
            return res.status(400).json({ error: "An application already exists" });
        }

        return res.status(500).json({ error: "Something went wrong" })
    }
}

export async function getUserApplications(req, res) {
    try {
        const userId = req.user._id
        if (!userId) return res.status(400).json({ error: "Missing required information" })
        const userApplications = await applicationService.getUserApplications(userId)
        return res.json({ message: "Success", userApplications })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Something went wrong" })
    }
}


export async function getApplicantsByEmployer(req, res) {
    try {
        const employerId = req.user._id
        if (!employerId) return res.status(400).json({ error: "Missing required information" })
        const applicants = await applicationService.getApplicantsByEmployer(employerId)
        return res.json({ message: "Success", applicants })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Something went wrong" })
    }
}


export async function getJobApplications(req, res) {
    try {
        const jobId = req.params.jobId
        const userId = req.user._id
        if (!jobId) return res.status(400).json({ error: "Missing required information" })

        const applicants = await applicationService.getJobApplications(jobId,userId)
        return res.json({ message: "Success", applicants })
    } catch (error) {
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(400).json({ error: "Incorrect Job ID" });
        }
        if (error.message === "Unauthorized access") {
            return res.status(400).json({ error: "Unauthorized access" });
        }
        return res.status(500).json({ error: "Something went wrong" })
    }
}


export async function getQuizQuestions(req,res){
    try{
        const userId = req.user._id
        const applicationId = req.params.applicationId
    const questions = await applicationService.getQuizQuestions(applicationId,userId)
    if(!questions) return res.json({isReady:false})
    return res.json({message:"Success",isReady:true,questions})
    }catch(error){
        console.log(error)
        if (error.message === "Applicant doesn't exist") {
            return res.status(404).json({ error: "Application doesn't exist" });
        }
        if (error.message === "Not Authorized to access this application") {
            return res.status(403).json({ error: "Not Authorized to access this application" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
    
}


export async function evaluateQuiz(req,res){
    try{
        const userId = req.user._id
    const applicationId = req.params.applicationId
    const openQuestions = JSON.parse(req.body.open)
    const mcq = JSON.parse(req.body.mcq)
    // console.log(mcq)
    if(!req.file) return res.status(400).json({error:"Video file is not being sent"})
    if(!openQuestions || !mcq) return res.status(400).json({error:"Missing required information"})
    if(openQuestions.length === 0 || mcq.length === 0) return res.status(400).json({error:"Questions array is empty"})
    await applicationService.evaluateQuiz(applicationId,mcq , openQuestions, userId, req.file)
    return res.json({message:"Success"})
    }catch(error){
        console.log(error)
        if (error.message === "Application doesn't exist") {
            return res.status(404).json({ error: "Application doesn't exist" });
        }
        if (error.message === "Not Authorized to access this application") {
            return res.status(403).json({ error: "Not Authorized to access this application" });
        }
        if (error.message === "MCQ length mismatch") {
            return res.status(400).json({ error: "MCQ length mismatch" });
        }

        if (error.message === "Invalid Question ID") {
            return res.status(400).json({ error: "Invalid Question ID" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
    
    
}


export async function getQuizResult(req,res){
    try{
        const applicationId = req.params.applicationId
        const userId = req.user._id
    if(!applicationId) return res.status(400).json({error:"Missing required information"})
    const application = await applicationService.getQuizResult(applicationId,userId)
return res.json({message:"Success",application})
    }catch(error){
        console.log(error)
        if (error.message === "Application doesn't exist") {
            return res.status(404).json({ error: "Application doesn't exist" });
        }
        if (error.message === "Quiz Results are not available yet") {
            return res.status(404).json({ error: "Quiz Results are not available yet" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
    
    
}


export async function getInterviewQuestions(req,res){
    try{
        const userId = req.user._id
    const applicationId = req.params.applicationId
        const interviewQuestions = await applicationService.getInterviewQuestions(applicationId,userId)
    return res.json({message:"Success", interviewQuestions})
    }catch(error){
        console.log(error)

        if (error.message === "Application doesn't exist") {
            return res.status(404).json({ error: "Application doesn't exist" });
        }
        if (error.message === "Audio questions not ready") {
            return res.status(404).json({ error: "Not Available Yet" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
    

}



export async function evaluateInterview(req,res){
    try {
        const userId = req.user._id
        const videoFile = req.files['video']
        const audioFiles = req.files['audioFiles']
        const applicationId = req.params.applicationId

        let map = [];
        try {
            map = JSON.parse(req.body.map);
        } catch (e) {
            return res.status(400).json({ error: "Invalid map format" });
        }

        if(videoFile.length===0 || audioFiles.length===0) return res.status(400).json({error:"Missing required information"})
        if (audioFiles.length !== map.length) {
            // cleanupFiles([...videoFiles, ...audioFiles]); // Helper to delete temp files
            return res.status(400).json({ error: "Mismatch between Audio files and IDs" });
        }
        await applicationService.processInterviewSubmission(applicationId,userId, videoFile, audioFiles, map);
    
        res.json({message:"Success"})

    } catch (error) {
        console.error("Submission Error:", error);
        res.status(500).json({ error: "Something went wrong" });
    }
}



export async function getInterviewResults(req,res){
    
    try{
        const applicationId = req.params.applicationId
        const userId = req.user._id
        const results = await applicationService.getInterviewResults(applicationId,userId)

        return res.json({message:"Success", results})
    }catch(error){
        console.log(error)
        if (error.message === "Application doesn't exist") {
            return res.status(404).json({ error: "Application doesn't exist" });
        }
        if (error.message === "Not ready yet") {
            return res.status(403).json({ error: "Not ready yet" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
    



}





export async function withdrawApplication(req,res){
    try{
         const userId = req.user._id
    const applicationId = req.params.applicationId

    if(!applicationId) return res.status(400).json({error:"Missing required information"})
    await applicationService.withdrawApplication(applicationId,userId)
    return res.json({message:"Success"})
    }catch(error){

        console.log(error)
        if (error.message === "Application doesn't exist") {
            return res.status(404).json({ error: "Application doesn't exist" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
   

}












// THIS IS FOR THE GARBAGE AVATAR, IT IS PROBABLY NOT USED THO

export async function generateInterviewPromptAudio(req, res) {
    try {
        const applicationId = req.body?.applicationId || null;
        const text = req.body?.text;

        if (!text || !text.trim()) {
            return res.status(400).json({ error: 'Missing required information' });
        }

        const audioUrl = await applicationService.generateInterviewPromptAudio(text, applicationId);
        return res.json({ message: 'Success', audioUrl });
    } catch (error) {
        console.error('Generate interview prompt audio error:', error);
        if (error.message === 'Missing required information') {
            return res.status(400).json({ error: 'Missing required information' });
        }
        if (error.message === 'No audio returned') {
            return res.status(502).json({ error: 'No audio returned' });
        }
        return res.status(500).json({ error: 'Something went wrong' });
    }
}