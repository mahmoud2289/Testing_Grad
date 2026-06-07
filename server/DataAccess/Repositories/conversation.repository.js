import { conversationCollection } from "../Model/coversation.model.js"


export async function findByApplicationId(applicationId){
    return await conversationCollection.findOne({applicationId:applicationId})
}

export async function create(data){
    return await conversationCollection.create(data)
}

export async function findById(conversationId){
    return await conversationCollection.findById(conversationId).lean()
}