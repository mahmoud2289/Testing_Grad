const buildQuizPayload = (data = {}) => ({
    data: {
        mcq: Array.isArray(data?.mcq) ? data.mcq : [],
        open: Array.isArray(data?.open) ? data.open : []
    }
});

const buildInterviewPayload = (data = {}) => ({
    data: {
        open: Array.isArray(data?.open) ? data.open : []
    }
});

export const addQuizQuestions = async (token, jobId, data) => {
    const response = await fetch(`http://localhost:3000/job/${jobId}/manual-quiz`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `${token}`
        },
        body: JSON.stringify(buildQuizPayload(data))
    });
    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.error || 'Failed to save exam questions');
    }

    return responseData;
};

export const addInterviewQuestions = async (token, jobId, data) => {
    const response = await fetch(`http://localhost:3000/job/${jobId}/manual-interview`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `${token}`
        },
        body: JSON.stringify(buildInterviewPayload(data))
    });
    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData?.error || 'Failed to save interview questions');
    }

    return responseData;
};