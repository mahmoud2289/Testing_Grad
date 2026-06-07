import { resumeCollection } from "../Model/resume.model.js"



export async function saveResume(userId,url,publicId,parsedData){
    return await resumeCollection.findOneAndUpdate({user:userId},{url:url,publicId:publicId, parsedResume:parsedData},{new:true,upsert: true, setDefaultsOnInsert: true})
}