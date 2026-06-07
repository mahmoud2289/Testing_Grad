import mongoose from 'mongoose'


const resumeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userCollection",
        required: true,
        unique: true
    },
    
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    
    parsedResume: {
        summary: { type: String },
        experience: [{
            title: { type: String },
            responsibilities: { type: [String] }
        }],
        projects: [{
            name: { type: String },
            description: { type: String }
        }],
        skills: {
            technicalSkills: { type: [String] },
            softSkills: { type: [String] }
        },
        education: [{
            degree: { type: String },
            field: { type: String },
            institution: { type: String },
            gpa: { type: String }
        }]
    }

})


export const resumeCollection = mongoose.model('resumeCollection', resumeSchema)  