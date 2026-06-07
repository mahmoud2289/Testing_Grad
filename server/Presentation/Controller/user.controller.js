import { userCollection } from "../../DataAccess/Model/user.model.js";
import * as userService from '../../Application/user.service.js'

export async function getUserInformation(req,res){
    try{
        const userId = req.user._id
        const user = await userService.getUserInformation(userId)
        console.log(user)
        return res.json({message:"Success", user})
    }catch(error){
        console.log(error)
        return res.status(500).json({error:"Something went wrong"})
    }
}

export async function getCandidateProfile(req,res){
    try{
        const candidateId = req.params.candidateId
        const candidateInfo = await userService.getCandidateProfile(candidateId)
        return res.json({message:"Success",candidateInfo})
    }catch(error){
        console.log(error)
        return res.status(500).json({error:"Something went wrong"})
    }
}