import * as messageRepository from '../DataAccess/Repositories/message.repository.js'

export async function getConversationMessages(conversationId , bucketId){
    const bucket = (bucketId !== undefined && bucketId !== null)? await messageRepository.findBucketByIndex(conversationId,bucketId):await messageRepository.findLatestBucket(conversationId)

    if(!bucket) return {messages:[], currentBucketId: null,nextBucketId:null}

    const nextBucketId = (bucket.bucketId > 1)?bucket.bucketId - 1: null
    return {messages:bucket.messages , currentBucketId: bucket.bucketId, nextBucketId:nextBucketId}

}


// export async function processNewMessage(conversationId,userId,content){
//     const latestBucket = await messageRepository.findLatestBucket(conversationId)

//     if(!latestBucket)
// }