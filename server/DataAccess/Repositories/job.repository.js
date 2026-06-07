import { jobCollection } from "../Model/job.model.js";


export async function create(body){
    return await jobCollection.create(body)
}

export async function getJobById(jobId){
    return await jobCollection.findById(jobId)
}
export async function getJobs(){
    return await jobCollection.find({jobStatus:"active"})
}

export async function changeJobStatus(jobId, newStatus){
    return await jobCollection.findByIdAndUpdate(jobId,{jobStatus:newStatus},{runValidators:true})
}

export async function getUserJobs(userId){
    return await jobCollection.find({user:userId})
}

export async function deleteJob(jobId, session){
    return await jobCollection.deleteOne({_id:jobId}, { session })
}

export async function getUserJobsIds(userId){
    return await jobCollection.distinct('_id',{user:userId, jobStatus:"active"})
}


export async function getJobsByIds(jobIds){
    return await jobCollection.find({ _id: { $in: jobIds } });
}


export async function saveQuizQuestions(jobId,data){
    return await jobCollection.findByIdAndUpdate(jobId,{isManualQuiz:true,quiz:data},{new:true,runValidators:true})
}

export async function saveInterviewQuestions(jobId,data){
    return await jobCollection.findByIdAndUpdate(jobId,{isManualInterview:true,interview:data},{new:true,runValidators:true})
}

export async function getJobOwnerId(jobId){
    return await jobCollection.findById(jobId).select('user').lean()
}

export async function getJobManualQuestions(jobId){
    return await jobCollection.findById(jobId).select('quiz interview')
}