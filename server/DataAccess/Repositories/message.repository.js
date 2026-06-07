import { messageBucketCollection } from "../Model/messageBucket.model.js"


export async function findLatestBucket(conversationId){
    return await messageBucketCollection.findOne({conversationId:conversationId}).sort({buckedId:-1}).lean()
}

export async function findBucketByIndex(conversationId, bucketIndex){
    return await messageBucketCollection.findOne({conversationId:conversationId, bucketId:bucketIndex}).lean()
}

export async function newBucket(conversationId,userId,content, bucketId){
    return await messageBucketCollection.create({conversationId:conversationId,messages:{senderId:userId,content:content}, count:1, bucketId:bucketId})
}


export async function insertMessage(conversationId,userId,content){
    return await messageBucketCollection.findOneAndUpdate({conversationId:conversationId},{$inc:{count:1}, $push:{messages:{senderId:userId,content:content}}})
}