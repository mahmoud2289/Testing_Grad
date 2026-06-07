import axios from "axios";
export const createApplicantFetch = async (jobId, token) => { 
    try 
    {
        const response = await fetch(`http://localhost:3000/application/${jobId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `${token}`
            },
        });
        const data = await response.json();
        return data;
    }catch (error) {
        console.error("Error creating applicant:", error);
        throw error;
    }
}
export const createApplicantAxios = async (jobId, token) => { 
    const response = await axios.post(`http://localhost:3000/application/${jobId}`, {}, {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `${token}`
        }
    });
    return response.data;
}
// Get all applications for the authenticated user 
export const getApplications = async (token) => {
    const response = await fetch(`http://localhost:3000/application/`, {
        method: 'GET',
        headers: {
            Authorization: `${token}`
        },
    });
    const data = await response.json();
    return data;
}
export const withdrawApplication = async (applicationId, token) => {
    axios.delete(`http://localhost:3000/application/${applicationId}`, {
        headers: {
            'Authorization': `${token}`
        }
    });
}