import { contractCollection } from "../Model/contract.model.js";


export async function createContract(data){
    return await contractCollection.create(data)
}

export async function getContract(applicationId){
    return await contractCollection.findOne({applicationId:applicationId})
}

export async function signContract(contractId,candidateId,candidateName){
    return await contractCollection.findOneAndUpdate({_id:contractId,contractStatus:'pending',candidateId:candidateId},{$set:{candidateSignature:candidateName,contractStatus:'signed'}})
}