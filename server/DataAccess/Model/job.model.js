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
    skill:{type:String}
})

const openSchema = new mongoose.Schema({
    question:{type:String},
    skill:{type:String}
})

const jobSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref: "userCollection",
        required:true
    },
    benefits:{
        gymMembership:{type:Boolean,required:true},
        healthInsurance:{type:Boolean,required:true},
        paidTimeOff:{type:Boolean,required:true},
        remoteWork:{type:Boolean,required:true},
        retirement401k:{type:Boolean,required:true},
        stockOptions:{type:Boolean,required:true}
    },
    companyName:{type:String,required:true},
    employmentType:{type:String,enum:['partTime','fullTime','contractor','intern'],required:true},
    jobDescription:{type:String,required:true},
    jobRequirements:{type:String,required:true},
    jobTitle:{type:String,required:true},
    location:{type:String},
    salaryRange:{type:String,required:true},
    experience:{type:String,required:true},
    skills:{
        type:[String],
        required:true
    },
    isManualQuiz:{type:Boolean, default:false},
    isManualInterview:{type:Boolean, default:false},
    quiz:{
        mcq:[mcqSchema],
        open:[openSchema]
    },
    interview:{
        open:[openSchema]
    },
    jobStatus:{type:String,enum:['completed','active','cancelled'],default:'active'}
},{timestamps:true})


export const jobCollection = mongoose.model('jobCollection',jobSchema)