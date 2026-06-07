import Header from "../components/Layout/Header";
import Hero from "../components/Landing/Hero";
import HowItWorks from "../components/Landing/HowItWorks";
import Features from "../components/Landing/Features";
import Footer from "../components/Layout/Footer";
import { useAuth } from "../hooks/useAuth";
import EDashboard from "./EDashboard";
export default function LandingPage() { 
    const {auth , setAuth} = useAuth();
    return (
        <>
        {!auth.accessToken ? <div>
            <Header />
            <Hero />
            <HowItWorks />
            <Features />
            <Footer/>
        </div> :
            <div>
            <EDashboard />
            </div>}
        </> 
    );
}
