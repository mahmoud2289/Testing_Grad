export const getRecommendationsForCandidate = async (token) =>
{
    const response = await fetch(`http://localhost:3000/job/recommend` , {
        method : "POST" ,
        headers : {
            'Content-Type' : 'application/json',
            'Authorization' : ` ${token}`
        }
    });
    const data = await response.json();
    return data;
}

export const Interact = async(token , jobId) => {
    const response = await fetch(`http://localhost:3000/job/interact/${jobId}` , {
        method : "POST" ,
        headers : {
            'Content-Type' : 'application/json',
            'Authorization' : ` ${token}`
        }
    });
    const date = await response.json();
    return date;
}