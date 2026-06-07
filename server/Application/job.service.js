import * as jobRepository from "../DataAccess/Repositories/job.repository.js"
import * as applicationRepository from "../DataAccess/Repositories/application.repository.js"
import mongoose from 'mongoose'
import dotenv from 'dotenv'
dotenv.config()
export async function createJob(body) {
    const job = await jobRepository.create(body)

    const payload = {
        job_id: job._id, // Ensure ID is a string
        title: job.jobTitle,
        description: job.jobDescription,
        skills: job.skills,
        requirements: job.jobRequirements
    }

    try {
        await sendJobToAi(payload);
    } catch (error) {
        console.log("⚠️ AI Sync Failed (Create Job):", error.message);
    }

    return job
}

export async function getJobs() {
    return await jobRepository.getJobs()
}

export async function getJobById(jobId) {
    const job = await jobRepository.getJobById(jobId)
    if (!job) throw new Error("Job Doesnt Exist")
    return job
}

export async function changeJobStatus(userId, jobId, newStatus) {
    console.log(userId)
    const job = await jobRepository.getJobById(jobId)
    if (!job) throw new Error("Job Doesnt Exist")
    console.log("USER: ", job.user)
    if (userId.toString() !== (job.user).toString()) throw new Error("Unauthorized access")
    await jobRepository.changeJobStatus(jobId, newStatus)

    if(newStatus === "cancelled" || newStatus === "completed"){
        try {
        await deleteJobFromAi(jobId);
    } catch (error) {
        // Log error but do not fail the request. The job is already gone from DB.
        console.error("⚠️ AI Sync Failed (Delete Job):", error.message);
    }
    }

    else if(newStatus === "active"){
        const payload = {
        job_id: job._id, // Ensure ID is a string
        title: job.jobTitle,
        description: job.jobDescription,
        skills: job.skills,
        requirements: job.jobRequirements
    }
        try {
        await sendJobToAi(payload);
    } catch (error) {
        console.log("⚠️ AI Sync Failed (add Job):", error.message);
    }
    }
    return
}

export async function getUserJobs(userId) {
    const jobs = await jobRepository.getUserJobs(userId)
    return jobs
}

export async function deleteJob(userId, jobId) {
    console.log("HERE")
    const session = await mongoose.startSession();
    try{
        console.log("a")
        session.startTransaction();
        const job = await jobRepository.getJobById(jobId)
    if (!job) throw new Error("Job Doesnt Exist")
    if (userId.toString() !== (job.user).toString()) throw new Error("Unauthorized access")
    await jobRepository.deleteJob(jobId, session)
    await applicationRepository.deleteApplicationsByJobId(jobId, session);
    await session.commitTransaction();
    }catch (error) {
        await session.abortTransaction();
        throw error; 
    } finally {
        session.endSession();
    }
    

    try {
        await deleteJobFromAi(jobId);
    } catch (error) {
        // Log error but do not fail the request. The job is already gone from DB.
        console.error("⚠️ AI Sync Failed (Delete Job):", error.message);
    }
    return
}


export async function getRecommendedJobs(user) {
    const populatedUser = await user.populate("resume", ("parsedResume"))
    console.log(populatedUser.resume)
    if (populatedUser.resume === null) throw new Error("User does not have a resume")
    const payload = {
        user_id: populatedUser._id,
        top_k: 10,
        cv_data: populatedUser.resume
    };
    try {
        // const response = await fetch(`${process.env.RECOMMENDATION_URL}/recommend`, {
        //   method: 'POST',
        //   headers: {
        //     'Content-Type': 'application/json'
        //   },
        //   body: JSON.stringify(payload)
        // });

        // // 4. IMPORTANT: Manually check if the request failed
        // if (!response.ok) {
        //   const errorText = await response.text(); // Get error details from Python
        //   throw new Error(`AI Service failed: ${response.status} ${errorText}`);
        // }

        const data = await fetchAiRecommendations(payload)
        console.log(data)
        const jobIds = data.recommendations.map(item => item.job_id)

        // 5. Fetch Unordered Jobs from Repo
        const jobs = await jobRepository.getJobsByIds(jobIds)
        return jobIds.map(id => jobs.find(job => job._id.toString() === id.toString()))

    } catch (error) {
        console.log("Recommendation Error:", error.message)
        throw new Error("Failed to generate recommendations");
    }
}


export async function recordInteraction(userId, jobId) {
    const job = await jobRepository.getJobById(jobId);
    if (!job) throw new Error("Job not found");

    try {
        await sendInteractionToAi({ 
            user_id: userId, 
            job_id: jobId
        })
    } catch (error) {
  
        console.log("⚠️ AI Interaction Tracking Failed:", error.message);
    }

    return
}




export async function manualQuizQuestions(jobId, data){
    const updatedJob = await jobRepository.saveQuizQuestions(jobId,data)
    if(!updatedJob) throw new Error('Job Doesnt Exist')
    return
}

export async function manualInterviewQuestions(jobId, data){
    const updatedJob = await jobRepository.saveInterviewQuestions(jobId,data)
    if(!updatedJob) throw new Error('Job Doesnt Exist')
    return
}

export async function getJobManualQuestions(jobId){
    const Data = jobRepository.getJobManualQuestions(jobId)
    if(!Data) throw new Error('Job Doesnt Exist')
    return Data
}





export async function verifyJobOwnership(jobId, userId) {
    const job = await jobRepository.getJobOwnerId(jobId);

    if (!job) {
        throw new Error("JOB_NOT_FOUND");
    }

    if (job.user.toString() !== userId.toString()) {
        throw new Error("FORBIDDEN_ACCESS");
    }

    return
}





















// this is used in the getRecommendedJobs service, to get the top recommended jobs from the fast api
async function fetchAiRecommendations(payload) {
    const response = await fetch(`${process.env.RECOMMENDATION_URL}/recommend`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorText = await response.text();
        // This error will be caught by the catch block above
        throw new Error(`AI Service failed: ${response.status} ${errorText}`);
    }

    return await response.json();
}


// this is used for bulk job send to fast api, in the index.js
export async function syncJobsToAI() {
    console.log("🔄 Starting Bulk Job Sync with AI...");

    // 1. Fetch all jobs from MongoDB
    const allJobs = await jobRepository.getJobs()

    // 2. Prepare payload (Clean data if necessary)
    const payload = allJobs.map(job => ({
        job_id: job._id,
        title: job.jobTitle,
        description: job.jobDescription,
        skills: job.skills,
        requirements: job.jobRequirements
    }))


    try {
        // 3. Send to FastAPI
        // Assuming you have an endpoint like '/bulk-ingest' or '/sync'
        const response = await fetch(`${process.env.RECOMMENDATION_URL}/jobs/bulk`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`AI Status: ${response.status}`);
        }

        console.log(`✅ Successfully synced ${allJobs.length} jobs with AI.`);

    } catch (error) {
        console.error("❌ Failed to sync jobs with AI:", error.message);
        // We catch the error so it doesn't crash the Node server
    }
};



// This is used when creating a new job
async function sendJobToAi(payload) {
    console.log(payload.job_id)
    const response = await fetch(`${process.env.RECOMMENDATION_URL}/sync/job/${payload.job_id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Status ${response.status}: ${errorText}`);
    }
}


async function deleteJobFromAi(jobId) {
    // Assuming your Python endpoint is DELETE /delete-job/{id}
    const response = await fetch(`${process.env.RECOMMENDATION_URL}/jobs/${jobId}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Status ${response.status}: ${errorText}`);
    }
}



async function sendInteractionToAi(payload) {
    // Assuming endpoint is POST /interact
    const response = await fetch(`${process.env.RECOMMENDATION_URL}/interact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    console.log(response)
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Status ${response.status}: ${errorText}`);
    }
}