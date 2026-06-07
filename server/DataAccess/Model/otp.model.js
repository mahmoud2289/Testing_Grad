import mongoose from 'mongoose'

const otpSchema = mongoose.Schema({
    otp:{type:String,required:true},
    email:{type:String,required:true},
    expiresAt:{type:Date,required:true}
},{timestamps:true})

otpSchema.index({expiresAt:1},{expireAfterSeconds:0})
export const otpCollection = mongoose.model('otpCollection',otpSchema)