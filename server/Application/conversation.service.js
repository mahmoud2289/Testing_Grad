import * as conversationRepository from "../DataAccess/Repositories/conversation.repository.js"

import * as applicationRepository from "../DataAccess/Repositories/application.repository.js"



export async function getConversationContext(applicationId, userId) {
    const conversation = await conversationRepository.findByApplicationId(applicationId)

    if (conversation) {
        const isParticipant = conversation.participants.some(p => p.equals(userId));
        if (!isParticipant) throw new Error("ACCESS_FORBIDDEN")

        return conversation
    }
    const application = await applicationRepository.getMinimalApplication(applicationId)
    if (!application) throw new Error("APPLICATION_NOT_FOUND")

    const isCandidate = application.user.equals(userId);
    const isEmployer = application.job.user.equals(userId);

    if (!isCandidate && !isEmployer) {
        throw new Error("ACCESS_FORBIDDEN");
    }

    const data = {
        applicationId: applicationId,
        participants: [application.user, application.job.user],
        title: `${application.job.jobTitle} at ${application.job.companyName}`
    }

    return await conversationRepository.create(data)

}




export async function verifyParticipant(conversationId,userId){
    const conversation = conversationRepository.findById(conversationId)

    if(!conversation) throw new Error("CONVERSATION_NOT_FOUND")
    const isUserParticipant = conversation.participants.some((pId) => pId.equals(userId))

    if (!isUserParticipant) {
        throw new Error("NOT_A_PARTICIPANT");
    }

    return conversation
}