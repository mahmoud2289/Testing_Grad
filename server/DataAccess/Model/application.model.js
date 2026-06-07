import mongoose from 'mongoose'

const mcqSchema = new mongoose.Schema({
    question:{type:String},
    options:{
        A:{type:String},
        B:{type:String},
        C:{type:String},
        D:{type:String}
    },
    answer:{type:String},
    skill:{type:String},
    userAnswer:{type:String},
})

const openSchema = new mongoose.Schema({
    question:{type:String},
    userAnswer:{type:String},
    skill:{type:String},
    score:{type:Number},
    audioUrl:{type:String},
    userAnswerAudio:{type:String}
})
const applicationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userCollection",
        required: true
    },
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "jobCollection",
        required: true
    },
    applicationStatus: { type: String, enum: ['quiz', 'interview', 'accepted', 'rejected','offerSent','hired'], default: 'quiz' },
    rejectionReason:{type:String},
    quiz:{
        mcq:[mcqSchema],
        open:[openSchema],
        totalMcqScore:{type:Number},
        totalOpenScore:{type:Number},
        totalQuizScore:{type:Number},
        cheatingScore:{type:Number},
        videoUrl:{type:String},
        evaluationStatus:{type:String,enum:['ready','pending']}
    },

    interview:{
        questions:[openSchema],
        audioQuestionsStatus:{type:String, enum:['pending','ready']},
        videoUrl:{type:String},
        cheatingScore:{type:Number},
        totalScore:{type:Number},
        evaluationStatus:{type:String,enum:['ready', 'pending']}
    },

    questionsStatus:{
        type:String, enum:['ready','pending'],default:'pending'
    }

}, {timestamps:true})


export const applicationCollection = mongoose.model('applicationCollection',applicationSchema) 