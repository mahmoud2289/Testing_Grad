export const CreateContract = async (contractData, applicationId, token) => {
    console.log("Creating contract for applicationId: ", applicationId);
        console.log("Contract Data: ", contractData);
    // Check if it's FormData (for file uploads) or regular object
    const isFormData = contractData instanceof FormData;
    
    const headers = {
        authorization: `${token}`,
    };
    
    // Only set Content-Type for JSON, let browser set it for FormData
    if (!isFormData) {
        headers['Content-Type'] = 'application/json';
    }
    
    const response = await fetch(`http://localhost:3000/contract/${applicationId}`, {
        method: 'POST',
        headers,
        body: isFormData ? contractData : JSON.stringify(contractData)
    });
    return response.json();
}

// Get contract by application ID (for candidates to view their contract)
export const getContractByApplication = async (applicationId, token) => {
    try {
        const response = await fetch(`http://localhost:3000/contract/${applicationId}`, {
            method: 'GET',
            headers: {
                'Authorization': `${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.json();
    } catch (error) {
        console.error("Error fetching contract:", error);
        throw error;
    }
}

// Sign contract (for candidates)
export const signContract = async (contractId, token) => {
    try {
        const response = await fetch(`http://localhost:3000/contract/sign/${contractId}`, {
            method: 'POST',
            headers: {
                'Authorization': `${token}`,
                'Content-Type': 'application/json'
            },
        });
        return response.json();
    } catch (error) {
        console.error("Error signing contract:", error);
        throw error;
    }
}