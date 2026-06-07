import mongoose from 'mongoose'

const messageBucketSchema = mongoose.Schema({
    conversationId:{
        type: mongoose.Schema.Types.ObjectId, 
        ref: "conversationCollection", 
        required: true
    },
    bucketId:{type:Number,default:1},
    messages:[{
        senderId:{
            type: mongoose.Schema.Types.ObjectId, 
            ref: "userCollection", 
            required: true
        },
        content:{type:String,required:true},
        timestamp:{type:Date,default:Date.now}
    }],
    count:{type:Number, default:0}
},{timestamps:true})

messageBucketSchema.index({ conversationId: 1, bucketId: -1 })

export const messageBucketCollection = mongoose.model("messageBucketCollection",messageBucketSchema)