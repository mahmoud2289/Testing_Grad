import { otpCollection } from "../Model/otp.model.js";

export async function create(body){
    return await otpCollection.create(body)
}

export async function deleteOccurence(email){
    return await otpCollection.deleteMany({email:email})
}

export async function getOtpByEmail(email){
    return await otpCollection.findOne({email:email})
}