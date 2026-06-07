import Header from "../components/Layout/Header"
import Footer from "../components/Layout/Footer"
import EmployerDashboardMain from "../components/Employeer/EmployerDashboardMain"
import useAuth from "../hooks/useAuth"
import { jwtDecode } from "jwt-decode";
import CandidateDashboardMain from "../components/Candidate/candidateDashboardMain";
export default function EDashboard() 
{
    const {auth , setAuth} = useAuth({});
    const decryptedToken = jwtDecode(auth?.accessToken); 
    return (
        <>
        <Header />
            {decryptedToken?.role === "employer" ? <EmployerDashboardMain /> : <CandidateDashboardMain />}
        <Footer />
        </>
    )
}