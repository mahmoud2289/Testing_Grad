import axios from 'axios';

export const parseResume = (resume , token)=>{
    const response = fetch("http://localhost:3000/resume", {
        method: 'POST',
        headers: {
            'Authorization': `${token}`
        },
        body: {
            file : JSON.stringify(resume)
        }
    })
    const data = response.json();
    return data;
}

export const parseResumeAxios = async (resumeFile, token) => {
    const formData = new FormData();
    formData.append('file', resumeFile);

    try {
        const res = await axios.post("http://localhost:3000/resume", formData, {
            headers: {
                'Authorization': `${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return res.data;
    } catch (error) {
        console.error("Resume parse error:", error);
        throw error;
    }
};
export const getResumeInfo = async (token) => {
    const response = await axios.get("http://localhost:3000/user/", {
        headers: {
            method: 'GET',
            'Authorization': `${token}`
        }
    })
    const data = response.data;
    return data;
}
export const getResumeInfoById = async (id, token) => {
    const response = await axios.get(`http://localhost:3000/user/${id}`, {
        headers: {
            method: 'GET',
            'Authorization': `${token}`
        }
    })
    const data = response.data;
    return data;
}