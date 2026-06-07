import * as resumeService from '../../Application/resume.service.js'

export async function uploadResume(req,res){
    try{
        const userId = req.user._id
    if(!req.file) return res.status(400).json({error:"Resume file is not being sent"})
       const resume =  await resumeService.uploadResume(userId,req.file)
    return res.json({message:"Success", resume})
    }catch(error){

        console.log(error)

        return res.status(500).json({error:"Something went wrong"})
    }
    

}