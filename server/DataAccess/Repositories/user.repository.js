
import { userCollection } from "../Model/user.model.js";


export async function createUser(body){
    return await userCollection.create(body)
}

export async function returnUserByEmail(email){
    return await userCollection.findOne({email:email})   
}

export async function getUserById(id){
    return await userCollection.findById(id)
}

export async function updateRefreshToken(id,refreshToken){
    return await userCollection.findByIdAndUpdate(id,{refreshToken:refreshToken})
}

export async function removeRefreshToken(id){
    return await userCollection.updateOne({_id:id},{$unset:{refreshToken:""}})
}

export async function updateEmailStatus(email){
    return await userCollection.updateOne({email:email},{$set: { emailStatus: "verified"},$unset:{unverifiedEmailExpiresAt:""}})
}

export async function updateResumeReference(userId, resumeId){
    return await userCollection.findOneAndUpdate({_id:userId},{resume:resumeId})
}

