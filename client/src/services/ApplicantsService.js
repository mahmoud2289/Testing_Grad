export const getAllApplicants = async (token) => {
    const response = await fetch(`http://localhost:3000/application/employerApplicants`, {
        method: 'GET',
        headers: {
            'Authorization': `${token}`
        },
    });
    const data = await response.json();
    return data.applicants;
};

export const getApplicantsPerJob = async (jobId, token) => { 
    const response = await fetch(`http://localhost:3000/application/byJob/${jobId}`, {
        method: 'GET',
        headers: {
            'Authorization': `${token}`
        },
    });
    const data = await response.json();
    return data.applicants;
};