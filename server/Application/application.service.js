import { questionsQueue,openendedGradingQueue,videoQueue,audioQueue,generateAudio } from '../Config/queue.js'
import * as applicationRepository from '../DataAccess/Repositories/application.repository.js'
import * as jobRepository from '../DataAccess/Repositories/job.repository.js'
import { uploadAudioFile } from './upload.service.js'


export async function createApplication(userId,jobId){
    const job = await jobRepository.getJobById(jobId)
    if(!job) throw new Error("Job Doesnt Exist")
    if(job.jobStatus !== "active") throw new Error("Job Not Active")
    const isApplicationExist = await applicationRepository.findByUserAndJob(userId,jobId)
    if(isApplicationExist) throw new Error("User has applied on this job before")
    const application = await applicationRepository.createApplication(userId,jobId)

    if(job.isManualQuiz === true){
        await saveQuizQuestions(
            application._id,
            job.quiz.mcq,
            job.quiz.open
        )
    }
    else{
    console.log("1. Attempting to add job to Redis...");
    const queueJob = await questionsQueue.add('questionGeneration',{
        applicationId:application._id,
        skills:job.skills,
        context:'quiz'
    })
    console.log(`2. Job successfully added! Job ID: ${queueJob.id}`);
    }
    return
}

export async function getUserApplications(userId){
    console.log(userId)
    return await applicationRepository.getUserApplications(userId)
      
}

export async function getApplicantsByEmployer(employerId){
    const jobIds = await jobRepository.getUserJobsIds(employerId)
    console.log(jobIds)
    return await applicationRepository.getApplicantsByEmployer(jobIds)
}

export async function getJobApplications(jobId,userId){
    const job = await jobRepository.getJobById(jobId)
    if(!job ) throw new Error("Job Doesnt Exist")
    if(userId.toString() !== (job.user).toString()) throw new Error("Unauthorized access")
    const applicants = await applicationRepository.getJobApplications(jobId)
    return applicants
}


export async function saveQuizQuestions(applicationId,mcqQuestions,quizOpenQuestions){
    const application = await applicationRepository.saveQuizQuestions(applicationId,mcqQuestions,quizOpenQuestions)

    return application
}

export async function saveInterviewQuestions(applicationId,interviewOpenQuestions){
    const application = await applicationRepository.saveInterviewQuestions(applicationId,interviewOpenQuestions)

    return application
}








// THIS IS FOR THE GARBAGE AVATAR, IT IS PROBABLY NOT USED THO
function extractAudioBase64(ttsResponse) {
    if (!ttsResponse) return null;

    if (typeof ttsResponse === 'string') {
        return ttsResponse;
    }

    if (Array.isArray(ttsResponse)) {
        const firstItem = ttsResponse[0];
        if (!firstItem) return null;
        return firstItem.audio_base64 || firstItem.audio || firstItem.base64 || firstItem.data || null;
    }

    return ttsResponse.audio_base64 || ttsResponse.audio || ttsResponse.base64 || ttsResponse.data || null;
}
// THIS IS FOR THE GARBAGE AVATAR, IT IS PROBABLY NOT USED THO

function buildInterviewAudioFileName(text, applicationId) {
    const safeSnippet = text
        .trim()
        .slice(0, 24)
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-_]/g, '')
        .toLowerCase();

    return `${Date.now()}-${applicationId || 'prompt'}-${safeSnippet || 'audio'}.mp3`;
}
// THIS IS FOR THE GARBAGE AVATAR, IT IS PROBABLY NOT USED THO

export async function generateInterviewPromptAudio(text, applicationId = null) {
    if (!text || !text.trim()) {
        throw new Error('Missing required information');
    }

    const ttsResponse = await fetch(process.env.TTS_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Hirey/1.0 Interview Audio Client',
        },
        body: JSON.stringify([
            {
                id: applicationId || 'prompt',
                text: text.trim(),
            },
        ]),
    });

    if (!ttsResponse.ok) {
        throw new Error(`TTS Service Failed: ${ttsResponse.statusText}`);
    }

    const responseData = await ttsResponse.json();
    const audioBase64 = extractAudioBase64(responseData);

    if (!audioBase64) {
        throw new Error('No audio returned');
    }

    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const fileName = buildInterviewAudioFileName(text, applicationId);

    return await uploadAudioFile(audioBuffer, fileName, 'audio/wav');
}
// export async function saveQuestions(applicationId,mcqQuestions,quizOpenQuestions,interviewOpenQuestions){
//     console.log(mcqQuestions,quizOpenQuestions,interviewOpenQuestions)
//     const application = await applicationRepository.saveQuestions(applicationId,mcqQuestions,quizOpenQuestions,interviewOpenQuestions)

//     return application
// }










export async function getQuizQuestions(applicationId,userId){
    const application = await applicationRepository.getApplicationById(applicationId)
    console.log(application)
    if(!application) throw new Error("Application doesn't exist")
    if(application.user.toString() !== userId.toString()) throw new Error("Not Authorized to access this application")
    if(application.questionsStatus === "pending") return false
    const mcqQuestions = application.quiz.mcq
    const openQuestions = application.quiz.open

    return {mcqQuestions,openQuestions}
}


export async function evaluateQuiz(applicationId,userMcq,openQuestions,userId,file){
    const application = await applicationRepository.getApplicationById(applicationId)
    if(!application) throw new Error("Application doesn't exist")
    if(application.user.toString() !== userId.toString()) throw new Error("Not Authorized to access this application")
    const mcq = application.quiz.mcq
    const open = application.quiz.open 
    let totalScore = 0
    // console.log(mcq)
    const mcqMap = new Map(
        mcq.map(q => [q._id.toString(), q])
    )
    const openMap = new Map(
        open.map(q => [q._id.toString(), q])
    )
    // console.log(open)
    console.log(mcqMap.size)
    console.log(userMcq.length)
    if(userMcq.length !== mcqMap.size) throw new Error("MCQ length mismatch")
    if(openQuestions.length !== openMap.size) throw new Error("OpenEnded length mismatch")
    
    for (let index = 0; index < userMcq.length; index++) {
        
        const dbMcq = mcqMap.get(userMcq[index]._id)
        if(!dbMcq) throw new Error("Invalid Question ID")
        if(dbMcq.answer === userMcq[index].answer) {
            
            totalScore += 1
        }
        dbMcq.userAnswer = userMcq[index].answer
    }
    for (let i = 0; i < openQuestions.length; i++) {
        const dbOpenQuestion = openMap.get(openQuestions[i]._id)
        if(!dbOpenQuestion) throw new Error("Invalid Question ID")
        dbOpenQuestion.userAnswer =  openQuestions[i].answer   
        
    }
    totalScore = (totalScore/mcq.length)*100
    application.quiz.totalMcqScore = totalScore
    application.quiz.evaluationStatus = 'pending'
    await applicationRepository.save(application)

    const openWorkerPayload = application.quiz.open.map(q => ({
    _id: q._id,
    question: q.question,
    skill: q.skill,
    answer: q.userAnswer // <--- HERE IS THE MAGIC RENAME
}));
    
    const queueOpenendedJob = await openendedGradingQueue.add('openGrading',{
        applicationId:application._id,
        questions:openWorkerPayload,
        context: 'quiz'
    })

    const queueVideoUpload = await videoQueue.add('uploadVideo', {
        applicationId: application._id,
        file: file,           
        context: 'quiz'           
    });
    console.log(`Job successfully added! Job ID: ${queueOpenendedJob.id}`);
    console.log(`Job successfully added! Job ID: ${queueVideoUpload.id}`);
    return 
}


export async function saveOpenScores(applicationId,inputOpenQuestions, context){
    console.log(`[Service] Saving scores for context: ${context}`);

    if (context === 'quiz') {
        return await saveQuizOpenScores(applicationId, inputOpenQuestions);
    } 
    else if (context === 'interview') {
        return await saveInterviewGrading(applicationId, inputOpenQuestions);
    } 
}


// this service is used to save the open ended scores of the quiz
export async function saveQuizOpenScores(applicationId,inputOpenQuestions){
    const application = await applicationRepository.getApplicationById(applicationId)
    let totalOpenScore = 0
    const operations = []
    for (let index = 0; index < inputOpenQuestions.length; index++) {
        totalOpenScore += inputOpenQuestions[index].score

        operations.push({
            updateOne: {
                filter: { 
                    _id: applicationId, 
                    "quiz.open._id": inputOpenQuestions[index] 
                },
                update: { 
                    $set: { "quiz.open.$.score": inputOpenQuestions[index].score } 
                }
            }
        });
    }
    const length = inputOpenQuestions.length
    totalOpenScore = (totalOpenScore/(length*5))*100
    const totalQuizScore = (totalOpenScore + application.quiz.totalMcqScore)/2
    operations.push({
        updateOne: {
            filter: { _id: applicationId },
            update: {
                $set: {
                    "quiz.totalOpenScore": totalOpenScore,
                    "quiz.totalQuizScore": totalQuizScore
                }
            }
        }
    });
    await applicationRepository.bulkWrite(operations)
    await finalizeQuizEvaluation(applicationId)
    return
}

// This service is used to save the scores of the interview questions
export async function saveInterviewGrading(applicationId,inputOpenQuestions){
    const application = await applicationRepository.getApplicationById(applicationId)
    let totalOpenScore = 0
    const operations = []
    for (let index = 0; index < inputOpenQuestions.length; index++) {
        totalOpenScore += inputOpenQuestions[index].score

        operations.push({
            updateOne: {
                filter: { 
                    _id: applicationId, 
                    "interview.questions._id": inputOpenQuestions[index] 
                },
                update: { 
                    $set: { "interview.questions.$.score": inputOpenQuestions[index].score } 
                }
            }
        });
    }
    const length = inputOpenQuestions.length
    totalOpenScore = (totalOpenScore/(length*5))*100
    operations.push({
        updateOne: {
            filter: { _id: applicationId },
            update: {
                $set: {
                    "interview.totalScore": totalOpenScore
                }
            }
        }
    });
    await applicationRepository.bulkWrite(operations)
    await finalizeInterviewEvaluation(applicationId)
    return
}



export async function saveCheatingResult(applicationId,cheatingPercentage,context){
    if(context === 'quiz'){
    await applicationRepository.saveQuizCheatingResult(applicationId,cheatingPercentage)
    await finalizeQuizEvaluation(applicationId)
    return
    }
    else if(context === 'interview'){
        await applicationRepository.saveInterviewCheatingResult(applicationId,cheatingPercentage)
        await finalizeInterviewEvaluation(applicationId)
        return
    }
    
}

// this is to check if the cheating and open scoring are done, and then see if they failed the quiz or not
export async function finalizeQuizEvaluation(applicationId){
    const application = await applicationRepository.getApplicationById(applicationId)
    if(!application) throw new Error("Application doesn't exist")
    if(application.quiz.totalQuizScore === undefined || application.quiz.cheatingScore === undefined) return
    if(application.quiz.cheatingScore > 25){
        application.applicationStatus = 'rejected';
        application.rejectionReason = 'Cheating Detected';
    }
    else if(application.quiz.totalQuizScore <70){
        console.log("Hello")
        application.applicationStatus = 'rejected';
        application.rejectionReason = 'Low Quiz Score';
    }
    else{
        const job = await jobRepository.getJobById(application.job)
        application.applicationStatus = 'interview'
        if(job.isManualInterview === true){
            await saveInterviewQuestions(
                application._id,
                job.interview.open
            );
            await generateAudio.add('generateAudio', {
            applicationId: application._id,
            questions: job.interview.open
        });
        }
        else{     
        await questionsQueue.add('questionGeneration',{
        applicationId:application._id,
        skills:job.skills,
        context:'interview'
        })
        }
    }
    application.quiz.evaluationStatus = 'ready'
    console.log(application.quiz.evaluationStatus)
    await applicationRepository.save(application)
    return
}
// In the interview evaluation, this is the final destination after everything gets evaluated that determines whether the candidate passes or fails
export async function finalizeInterviewEvaluation(applicationId){
    const application = await applicationRepository.getApplicationById(applicationId)
    if(!application) throw new Error("Application doesn't exist")
    if(application.interview.totalScore === undefined || application.interview.cheatingScore === undefined) return

    if(application.interview.cheatingScore > 25){
        application.applicationStatus = 'rejected';
        application.rejectionReason = 'Cheating Detected';
    }
    else if(application.interview.totalScore <60){
        application.applicationStatus = 'rejected';
        application.rejectionReason = 'Low Score';
    }
    else{
        application.applicationStatus = 'accepted'
    }
    application.interview.evaluationStatus = 'ready'
    await applicationRepository.save(application)
    return
}


export async function getQuizResult(applicationId,userId){
    const application = await applicationRepository.getQuizResult(applicationId,userId)
    if(!application) throw new Error("Application doesn't exist")
    if(application.quiz.evaluationStatus !== "ready") throw new Error("Quiz Results are not available yet")
    return application
}



// This saves the audio for the questions themselves in the db, after question generation
export async function saveInterviewAudioQuestions(applicationId,audioUpdates){
    const application = await applicationRepository.getApplicationById(applicationId)
    const questions = new Map(
        application.interview.questions.map(q => [q._id.toString(), q])
    )
    const operations = []
    for (const item of audioUpdates) {
        const question = questions.get(item._id)
        if(!question) throw new Error("Invalid Question ID")
        operations.push({
            updateOne: {
                filter: { 
                    _id: applicationId, 
                    "interview.questions._id": item._id 
                },
                update: {
                    $set: { "interview.questions.$.audioUrl": item.audioUrl }
                }
            }
        });
    }
    operations.push({
            updateOne: {
                filter: { 
                    _id: applicationId
                },
                update: {
                    $set: { "interview.audioQuestionsStatus": 'ready' }
                }
            }
        });
    await applicationRepository.bulkWrite(operations)
    return
}




export async function getInterviewQuestions(applicationId,userId){
    const application = await applicationRepository.getInterviewQuestions(applicationId,userId)
    if(!application) throw new Error("Application doesn't exist")
    if(application.interview.audioQuestionsStatus !== 'ready') throw new Error('Audio questions not ready')
    return application.interview
}



// This is the main service that gets called by the evaluate interview API ( Interview submission)
export async function processInterviewSubmission(applicationId,userId, videoFile, audioFiles, map) {
    const application = await applicationRepository.getApplicationById(applicationId)
    if(!application) throw new Error("Application doesn't exist")
    if(application.user.toString() !== userId.toString()) throw new Error("Application doesn't exist")
    if((application.interview.questions).length !== audioFiles.length) throw new Error("Audio files mismatch to questions")

    console.log(`[Service] Starting interview processing for User: ${userId}`);
        application.interview.evaluationStatus = 'pending'
        await applicationRepository.save(application)
        await videoQueue.add('uploadVideo', {
            applicationId: application._id,
            file: videoFile[0], // Pass the Multer file object
            context: 'interview' // Explicit Context for the Worker
        });
        console.log("Before upload queue")
        await audioQueue.add('uploadAudio', {
            applicationId: application._id,
            files: audioFiles,   // Pass array of Multer objects
            map: map,             // Pass the ID mapping
            context: 'interview'
        });
        return
    }



// this is a service that saves the url of the uploaded videos
export async function saveVideoUrl(applicationId,awsVideoUrl,context){
    if(context === 'quiz'){
        return await applicationRepository.saveQuizVideoUrl(applicationId,awsVideoUrl)
    }
    else if(context === 'interview'){
        return await applicationRepository.saveInterviewVideoUrl(applicationId,awsVideoUrl)
    }
}

// Here we save the user audio answers after uploading it to AWS, we save the url
export async function saveInterviewAudioAnswers(applicationId, answers){
    const application = await applicationRepository.getApplicationById(applicationId)
    const interviewQuestionsMap = new Map(
        application.interview.questions.map(q => [q._id.toString(), q])
    )
    const operations = [] 
    for (const item of answers) {
        const question = interviewQuestionsMap.get(item.id)
        if(!question) throw new Error("Invalid ID")
        operations.push({
            updateOne: {
                filter: { 
                    _id: applicationId, 
                    "interview.questions._id": item.id 
                },
                update: {
                    $set: { "interview.questions.$.userAnswerAudio": item.url }
                }
            }
        });
    }
    await applicationRepository.bulkWrite(operations)
}


// After the STT Model works its magic, we save the user answers ( in text form)
export async function saveInterviewTranscripts(applicationId, answers) {
    const operations = answers.map(item => ({
        updateOne: {
            filter: { 
                _id: applicationId, 
                "interview.questions._id": item.id 
            },
            update: {
                // We add the 'transcript' field to the specific question
                $set: { "interview.questions.$.userAnswer": item.transcript }
            }
        }
    }));

        await applicationRepository.bulkWrite(operations);
    
}

//Used in the STT Worker to get the required payload to pass to the grading worker
export async function prepareInterviewGradingPayload(applicationId, transcribedAnswers) {
    // 1. Fetch the necessary question details from DB
    // We only need the interview questions array
    const application = await applicationRepository.getApplicationById(applicationId)

    if (!application) throw new Error("Application not found");

    // 2. Create a Map for fast lookup of DB questions
    // Map Key: Question ID (String) -> Value: Question Object
    const dbQuestionsMap = new Map(
        application.interview.questions.map(q => [q._id.toString(), q])
    );

    // 3. Build the Payload
    // Loop through the results from STT and merge with DB data
    const payload = transcribedAnswers.map(item => {
        const dbQuestion = dbQuestionsMap.get(item.id);

        if (!dbQuestion) {
            throw new Error(`Question ID ${item._id} not found in DB`);
        }

        // Return the EXACT structure your Grading Worker expects
        return {
            _id: item.id,           // The ID
            question: dbQuestion.question, // From DB
            skill: dbQuestion.skill,       // From DB
            answer: item.transcript        // From STT (The "Magic Rename")
        };
    });

    return payload;
}



export async function getInterviewResults(applicationId,userId){
    const results = await applicationRepository.getInterviewResults(applicationId,userId)
        console.log(results)

    if(!results) throw new Error("Application doesn't exist")
    if(results.interview.evaluationStatus !== 'ready') throw new Error("Not ready yet")
    return results
}


export async function withdrawApplication(applicationId,userId){
    const application = await applicationRepository.deleteApplication(applicationId,userId)
    console.log(application)
    if(!application) throw new Error("Application doesn't exist")
    return 
}







export async function questionGenerator(applicationId,skills,context){
    if(context === 'quiz'){
        console.log(` Fetching MCQs...`);
        const mcqQuestions = await fetchQuestions(skills, 2, 'mcq');

        // 2. Then Fetch Quiz Open Ended
        console.log(`Fetching Quiz Open-Ended...`);
        const quizOpenQuestions = await fetchQuestions(skills, 1, 'open');


        console.log(` Saving to database...`);
        const application = await saveQuizQuestions(
            applicationId,
            mcqQuestions.data,
            quizOpenQuestions.data
        )
    }

    else if(context === 'interview'){
        console.log(`Fetching Interview Questions...`);
        const interviewOpenQuestions = await fetchQuestions(skills, 1, 'open');

        console.log(` Saving to database...`);
        const application = await saveInterviewQuestions(
            applicationId,
            interviewOpenQuestions.data
        );
        const interviewQuestions = application.interview.questions
        // at the end of the question generation, we pass the generated interview questions to the TTS Queue
        await generateAudio.add('generateAudio', {
            applicationId: applicationId,
            questions: interviewQuestions
        });
    }
}

// this is the fetch function for generating questions
async function fetchQuestions(skills, num, mode) {
    const response = await fetch(process.env.QG_URL, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.QG_SECRET_KEY}`
        },
        body: JSON.stringify({
            skills: skills,
            num_questions: num,
            mode: mode
        })
    });

    if (!response.ok) {
        throw new Error(`FastAPI Error [${mode}]: ${response.statusText}`);
    }
    return response.json();
}