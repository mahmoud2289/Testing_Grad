import * as contractRepository from '../DataAccess/Repositories/contract.repository.js'
import * as applicationRepository from '../DataAccess/Repositories/application.repository.js'
import { uploadFile } from './upload.service.js'
export async function initiateContract(applicationId,employerId,data,files){
    const application = await applicationRepository.getApplicationStatus(applicationId)
    if(!application) throw new Error("This Application Doesn't Exist")
    if (application.applicationStatus !== 'accepted') {
        throw new Error('Not Allowed: Application not accepted');
    }

    if (application.job.user._id.toString() !== employerId.toString()) {
        throw new Error('Not Allowed to access this application');
    }
    data.attachments = [];    
    if (files && files.length > 0) {
        for (const file of files) {
            const uploadResult = await uploadFile(file);
            
            // Push the result to the attachments array
            data.attachments.push({
                originalName: uploadResult.originalName,
                url: uploadResult.url
            });
        }
    }
    data.employerSignature = application.job.user.fullName
    data.candidateId = application.user
    data.employerId = employerId
    data.applicationId = applicationId
    await contractRepository.createContract(data)
    application.applicationStatus = 'offerSent'
    await applicationRepository.save(application)
    return 
}


export async function viewContract(applicationId,user){

    const contract = await contractRepository.getContract(applicationId)
    if (!contract) {
        throw new Error("Contract not found");
    }
    const isCandidate = user.role === 'candidate' && contract.candidateId.toString() === user._id.toString();
    const isEmployer = user.role === 'employer' && contract.employerId.toString() === user._id.toString();

    if (!isCandidate && !isEmployer) {
        throw new Error("Not Authorized to view this contract");
    }

    return contract
}


export async function signContract(contractId,candidate){
    
    const contract = await contractRepository.signContract(contractId,candidate._id,candidate.fullName)
    if (!contract) {
        throw new Error("Unable to sign: Contract not found, already signed, or unauthorized.");
    }
    await applicationRepository.changeApplicationStatus(contract.applicationId,'hired')
    return
}