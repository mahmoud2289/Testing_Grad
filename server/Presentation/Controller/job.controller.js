import * as jobService from "../../Application/job.service.js";


export async function createJob(req, res) {
    try {
        const userId = req.user._id
        const {companyName, benefits, employmentType, jobDescription, jobRequirements, jobTitle, location, salaryRange,experience, skills } = req.body
        if (!companyName || !benefits || !employmentType || !jobDescription || !jobRequirements || !jobTitle || !location || !salaryRange || !skills || skills.length === 0) return res.status(400).json({ error: "Missing required information" })
        await jobService.createJob({ user: userId, companyName,benefits, employmentType, jobDescription, jobRequirements, jobTitle, location, salaryRange,experience, skills })
        return res.json({ message: "Success" })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Something went wrong" })
    }

}

export async function getJobs(req, res) {
    try {
        const jobs = await jobService.getJobs()
        return res.json({ message: "Success", jobs })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Something went wrong" })
    }
}

export async function getJobById(req, res) {
    try {
        const jobId = req.params.jobId
        if (!jobId) return res.status(400).json({ error: "Missing required information" })
        const job = await jobService.getJobById(jobId)
        return res.json({ message: "Success", job })
    } catch (error) {
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(400).json({ error: "Incorrect Job ID" });
        }

        return res.status(500).json({ error: "Something went wrong" })
    }
}

export async function changeJobStatus(req, res) {
    try {
        const userId = req.user._id
        const jobId = req.params.jobId
        const newStatus = req.body.status
        if (!userId || !jobId || !newStatus) return res.status(400).json({ error: "Missing required information" })
        await jobService.changeJobStatus(userId, jobId, newStatus)
        return res.json({ message: "Success" })
    } catch (error) {
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(400).json({ error: "Incorrect Job ID" });
        }
        if (error.message === "Unauthorized access") {
            return res.status(400).json({ error: "You do not have access over this job" });
        }

        return res.status(500).json({ error: "Something went wrong" })
    }
}

// when employer wants to get all his job postings
export async function getUserJobs(req, res) {
    try {
        const userId = req.user._id
        const jobs = await jobService.getUserJobs(userId)
        return res.json({ message: "Success", jobs })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Something went wrong" })
    }

}


export async function deleteJob(req,res){
    try{
        const userId = req.user._id
    const jobId = req.params.jobId
    if(!userId || !jobId) return res.status(400).json({error:"Missing required information"})
    await jobService.deleteJob(userId,jobId)
    return res.json({message:"Success"})
    }catch(error){
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(400).json({ error: "Incorrect Job ID" });
        }
        if (error.message === "Unauthorized access") {
            return res.status(400).json({ error: "You do not have access over this job" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
    
}



export async function getRecommendedJobs(req,res){
  try {
    const user = req.user
    const jobs = await jobService.getRecommendedJobs(user);
    res.json({message:"Success",jobs});
  } catch (error) {
    console.log(error)
    if (error.message === "User does not have a resume") {
            return res.status(400).json({ 
                error: "You must create a resume before viewing recommendations." 
            });
        }
        if (error.message === "Failed to generate recommendations") {
            return res.status(500).json({ 
                error: "Unable to generate recommendations at this time. Please try again later." 
            });
        }
    return res.status(500).json({error:"Something went wrong"})
  }
}




export async function recordInteraction(req,res){

    const jobId = req.params.jobId 
    const userId = req.user._id
    if (!jobId) return res.status(400).json({ error: "Job ID required" });

    jobService.recordInteraction(userId, jobId).catch(err => console.error("⚠️ Background Interaction Error:", err.message));
    return res.json({message:"Success"})
}   



export async function manualQuizQuestions(req,res){
    try{ 
    const jobId = req.params.jobId
    const data = req.body.data
    if(!data.mcq && !data.open && data.mcq <= 0 && data.open <= 0 ) return res.status(400).json({error:"missing required information (quiz questions)"})
    await jobService.manualQuizQuestions(jobId,data)

    return res.json({success:true})

    }catch(error){
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(404).json({ error: "This ID does not exist for any job" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }   
}

export async function manualInterviewQuestions(req,res){
    try{
    const jobId = req.params.jobId
    const data = req.body.data

    if(!data.open && data.open <= 0 ) return res.status(400).json({error:"missing required information (interview questions)"})
    await jobService.manualInterviewQuestions(jobId,data)
    return res.json({success:true})
    }catch(error){
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(404).json({ error: "This ID does not exist for any job" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }   
}


export async function getJobManualQuestions(req,res){
    try{
        const {jobId} = req.params
        const Data = await jobService.getJobManualQuestions(jobId)
        return res.json({success:true,Data:Data})
    }catch(error){
        console.log(error)
        if (error.message === "Job Doesnt Exist") {
            return res.status(404).json({ success:true,message: "This ID does not exist for any job" });
        }
        return res.status(500).json({success:false,message:"Something went wrong"})
    }
}