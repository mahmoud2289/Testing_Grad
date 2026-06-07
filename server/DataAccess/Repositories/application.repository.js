import { applicationCollection } from "../Model/application.model.js";


export async function createApplication(userId,jobId){
    return await applicationCollection.create({user:userId,job:jobId})
}

export async function findByUserAndJob(userId,jobId){
    return await applicationCollection.findOne({user:userId,job:jobId})
}

export async function getUserApplications(userId){
return await applicationCollection.find({user:userId},{"quiz.mcq":0, "quiz.open":0, "interview.questions":0}).populate("job", ("companyName jobTitle location"))}

// This gets an array of job ids ( that belong to the employer) and finds all applicants that applied to any of these jobs
export async function getApplicantsByEmployer(jobIds){
    return await applicationCollection.find({ job: { $in: jobIds }},{"quiz.mcq":0,"quiz.open":0,"quiz.evaluationStatus":0,"interview.questions":0,"interview.audioQuestionsStatus":0,"interview.evaluationStatus":0}).populate('user',("fullName email")).populate('job',("jobTitle location skills"))
}


export async function getJobApplications(jobId){
    return await applicationCollection.find({job:jobId},{"quiz.mcq":0,"quiz.open":0,"quiz.evaluationStatus":0,"interview.questions":0,"interview.audioQuestionsStatus":0,"interview.evaluationStatus":0}).populate('user',("fullName email")).populate('job',("jobTitle location skills"))
}


// export async function saveQuestions(applicationId,mcqQuestions,quizOpenQuestions,interviewOpenQuestions){
    
//     return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{"quiz.mcq":mcqQuestions,"quiz.open":quizOpenQuestions,"interview.questions":interviewOpenQuestions, questionsStatus:'ready'}},{new:true})
// }

export async function saveQuizQuestions(applicationId,mcqQuestions,quizOpenQuestions){
    return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{"quiz.mcq":mcqQuestions,"quiz.open":quizOpenQuestions, questionsStatus:'ready'}},{new:true})
}

export async function saveInterviewQuestions(applicationId,interviewOpenQuestions){
    return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{"interview.questions":interviewOpenQuestions}},{new:true})
}


export async function getApplicationById(applicationId){
    return await applicationCollection.findById(applicationId,{"quiz.mcq.skill":0})
}

export async function save(document){
    return await document.save()
}

export async function deleteApplicationsByJobId(jobId, session) {
    // deleteMany deletes all documents that match the filter
    return await applicationCollection.deleteMany({ job: jobId }, { session });
}

export async function getQuizResult(applicationId,userId){
    return await applicationCollection.findOne({_id:applicationId,user:userId}, {"quiz.mcq":0, "quiz.open":0, interview:0,questionStatus:0,user:0,job:0})
}

export async function saveQuizVideoUrl(applicationId,videoUrl){
    return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{"quiz.videoUrl":videoUrl}})
}


export async function saveInterviewVideoUrl(applicationId,videoUrl){
    return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{"interview.videoUrl":videoUrl}})
}

export async function saveQuizCheatingResult(applicationId,cheatingPercentage){
    return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{"quiz.cheatingScore":cheatingPercentage}})
}

export async function saveInterviewCheatingResult(applicationId,cheatingPercentage){
    return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{"interview.cheatingScore":cheatingPercentage}})
}

export async function getInterviewQuestions(applicationId,userId){
    return await applicationCollection.findOne({_id:applicationId, user:userId},{interview:-1})
}


export async function bulkWrite(operations){
    return await applicationCollection.bulkWrite(operations)
}


export async function getInterviewResults(applicationId,userId){
    return await applicationCollection.findOne({_id:applicationId,user:userId},{quiz:0,questionStatus:0,user:0,job:0,"interview.questions":0})
}


export async function deleteApplication(applicationId,userId){

   return await applicationCollection.findOneAndDelete({_id:applicationId,user:userId})
    
    
}

export async function getApplicationStatus(applicationId){
    return await applicationCollection.findById(applicationId,{applicationStatus:1,job:1,user:1}).populate({
            path: 'job',
            populate: {
                path: 'user',
                select: 'fullName' 
            }
        })
}

// This is only used in some services of the contract services
export async function changeApplicationStatus(applicationId, newStatus){
    return await applicationCollection.findByIdAndUpdate(applicationId,{$set:{applicationStatus:newStatus}})
}


// This is used to get the data used for the Chat Conversation
export async function getMinimalApplication(applicationId){
    return await applicationCollection.findById(applicationId).select('user job applicationStatus').populate("job", "jobTitle companyName")
}