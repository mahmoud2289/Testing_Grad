import mongoose from 'mongoose'


const conversationSchema = mongoose.Schema({
    applicationId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "applicationCollection",
        required: true,
        unique:true
    },
    participants:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: "userCollection",
        required: true
    }],

    title:{type:String,required:true}

},{timestamps:true})

conversationSchema.index({ participants: 1 })


export const conversationCollection = mongoose.model('conversationCollection',conversationSchema)