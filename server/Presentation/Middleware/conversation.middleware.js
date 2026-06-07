import * as conversationService from '../../Application/conversation.service.js'


export async function verifyParticipant(req,res,next){
    try{
    const userId = req.user._id
    const {conversationId} = req.params
    const conversation = await conversationService.verifyParticipant(conversationId,userId)

    req.conversation = conversation

    next()
    }catch(error){
        let status = 500
        let message = "Something went wrong"

        if (error.message === "CONVERSATION_NOT_FOUND") {
            status = 404
            message = "Conversation not found"
        }
        
        if (error.message === "NOT_A_PARTICIPANT") {
            status = 403
            message = "you do not have permission to access this chat"
        }

        return res.status(status).json({success:false , message})
    }
}


