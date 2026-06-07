import * as contractService from '../../Application/contract.service.js'


export async function initiateContract(req,res){
    try{
                console.log("HALAW")

        const applicationId = req.params.applicationId
        const employerId = req.user._id
        // 1. Prepare Data: Copy body to avoid direct mutation issues
        let contractData = { ...req.body };

        const jsonFields = ['position', 'contractTerms', 'compensation', 'legalTerms'];

        jsonFields.forEach(field => {
            if (typeof contractData[field] === 'string') {
                try {
                    contractData[field] = JSON.parse(contractData[field]);
                } catch (e) {
                    return res.status(400).json({error:`Invalid JSON format in field: ${field}`})
                }
            }
        });

        // 3. Validation (Check the PARSED data, not req.body)
        if (!contractData.legalTerms || !contractData.compensation || !contractData.contractTerms || !contractData.position) {
            return res.status(400).json({ error: "Missing required contract fields" })
        }
    await contractService.initiateContract(applicationId,employerId,contractData, req.files);

    return res.json({message:"Success"})
    }catch(error){

        console.log(error)
        if (error.message === 'Not Allowed to access this application') {
            return res.status(403).json({ error: "You are not authorized to create a contract for this application." })
        }

        // 2. Handle "Application not accepted" (Business Logic/State issues)
        if (error.message.includes('Not Allowed: Application not accepted')) {
            return res.status(409).json({ error: "Cannot create contract: The application status is not 'accepted'." })
        }

        return res.status(500).json({error:"Something went wrong"})
    }
    

}


export async function viewContract(req,res){
    try{
        const applicationId = req.params.applicationId
        const contract = await contractService.viewContract(applicationId,req.user)

        return res.json({message:"Success",contract})
    }catch(error){
        console.log(error)
        if (error.message === "Contract not found") {
            return res.status(404).json({ error: "No contract exists for this application." });
        }

        if (error.message === "Not Authorized to view this contract") {
            return res.status(403).json({ error: "You do not have permission to view this contract." });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
}

export async function signContract(req,res){
    try{
        const contractId = req.params.contractId
        await contractService.signContract(contractId,req.user)

        res.json({message:"Success"})
    }catch(error){
        console.log(error)

        if (error.message.includes("Unable to sign")) {
            return res.status(409).json({ 
                error: "Action Failed: Contract may already be signed, does not exist, or you are not authorized to sign it." 
            });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
}