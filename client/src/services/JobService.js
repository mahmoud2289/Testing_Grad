import axios from "./api/axios";
import { createApplicantFetch } from "./ApplicantService";
export const createJob = async (jobData , token) => {
    const response = await fetch(`http://localhost:3000/job`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `${token}`
        },
        body: JSON.stringify(jobData)
    });
    return response.json();
}


export const getJobById = async (token) => {
    const response = await axios.get(`http://localhost:3000/job/userJobs`,{
        headers:{
            Authorization: `${token}`
        }
    });
    return response.data.jobs;
}
//
export const getAllJobs = async (token)=>{
    const response = await axios.get(`http://localhost:3000/job`,{
        headers : {
            Authorization : token,
        }
    });
    return response.data.jobs;
}

// Get all jobs (for applicants page)
export const getJobs = async (token) => {
    const response = await axios.get(`http://localhost:3000/job`, {
        headers: {
            Authorization: token
        }
    });
    return response.data.jobs;
}
export const changeJobStatus = async (jobId , newStatus , token ) =>{
    const response = await fetch(`http://localhost:3000/job/${jobId}`, {
        method : 'PUT',
        headers : { 
            'Content-Type' : 'application/json',
            Authorization : `${token}`
        },
        body : JSON.stringify({ status : newStatus })
    });
    return response.json();
}
export const deleteJob = async ( jobId , token) =>{
    const response = await fetch(`http://localhost:3000/job/${jobId}`, {
        method : 'DELETE',
        headers : { 
            'Content-Type' : 'application/json',
            Authorization : `${token}`
        }
    }); 
    return response.json();
}
export const handleApply = async (jobId, token) => {
    const data = await createApplicantFetch(jobId, token);
    return data;
};
///// 
export const getJobDetails = async (jobId , token) =>{
    const response = await fetch(`http://localhost:3000/job/${jobId}`, {
        method : 'GET',
        headers : { 
            'Content-Type' : 'application/json',
            'Authorization' : `${token}`
        }
    });
    const data = await response.json();
    return data;
}