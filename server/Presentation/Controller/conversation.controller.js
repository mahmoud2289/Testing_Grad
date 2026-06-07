import * as conversationService from '../../Application/conversation.service.js'


export async function findOrCreateConversation(req,res){
    try{
        const {applicationId} = req.body
        const userId = req.user._id
        if(!applicationId) return res.status(400).json({success:false , message:"Application ID Missing"})
        
        const conversation = await conversationService.getConversationContext(applicationId,userId)
        
        return res.json({success:true,data:conversation})
    }catch(error){
        let status = 500;
        let clientMessage = "An internal server error occurred"

        if (error.message === "ACCESS_FORBIDDEN") {
            status = 403;
            clientMessage = "You are not authorized to access this conversation.";
        } else if (error.message === "APPLICATION_NOT_FOUND") {
            status = 404;
            clientMessage = "The referenced application could not be found.";
        }
        console.error(`[Conversation Controller Error]: ${error.message}`)

        return res.status(status).json({success: false,message: clientMessage})
    }
    
}