import axios from 'axios'; 
const server = import.meta.env.server || 'http://localhost:3000';
export default axios.create({
    baseURL: server,
})

export const axiosPrivate = axios.create({
    baseURL: server,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true 
});