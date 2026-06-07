import * as userRepository from '../DataAccess/Repositories/user.repository.js'


export async function getUserInformation(userId){
    const user = await userRepository.getUserById(userId)
    const populatedUser = await user.populate("resume")
    console.log(populatedUser)
    return populatedUser
}


export async function getCandidateProfile(candidateId){
    // I could add a condition that checks that this candidate has an application to one of the employer jobs
    // And i could also validate that the returned user is a candidate
    const candidate = await userRepository.getUserById(candidateId)
    const populatedUser = await candidate.populate("resume")
    return populatedUser
}