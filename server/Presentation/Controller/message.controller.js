import * as messageService from '../../Application/message.service.js'


export async function getConversationMessages(req, res) {
    try {
        const { conversationId } = req.params
        const bucketId = req.query.bucketId ? parseInt(req.query.bucketId) : null

        const data = await messageService.getConversationMessages(conversationId, bucketId)
        return res.json({ success: true, data: data })
    } catch (error) {
        let status = 500
        let message = "Something went wrong"
        console.error(`Error in the getConversationMessages: ${error}`)
        return res.status(status).json({success: false, message})
    }

}


export async function sendMessage(req,res){
    const userId = req.user._id
    const {conversationId, content} = req.params

    const message = await messageService.processNewMessage(conversationId,userId,content)
}