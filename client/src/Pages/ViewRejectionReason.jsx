import Header from "../components/Layout/Header";
import ViewRejectionReasonMain from "../components/Candidate/myApplication/ViewRejectionReasonMain";
import Footer from "../components/Layout/Footer";
import styles from "./ViewRejectionReason.module.css";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useState } from "react";
import { getResults } from "../services/Questions";
import useAuth from "../hooks/useAuth";
export default function ViewRejectionReason(){
    const [applicationId, setApplicationId] = useState(null);
    const [quizData, setQuizData] = useState();
    const location = useLocation();
    useEffect(()=>{
    const state = location.state;
    if (state?.applicationId) {
      const data = state.applicationId; 
      setApplicationId(data);
    }
  },[location.state])
  const {auth} = useAuth();
  const token = auth?.accessToken;
  
  useEffect(()=>{
    const fetchResults = async ()=> {
      const data = await getResults(token, applicationId)
      setQuizData(data);
    };
    if (token && applicationId) {
      fetchResults();
    }
  } , [token, applicationId]);
    return (
        <div className={styles.pageWrapper}>
            <Header />
            <ViewRejectionReasonMain quiz={quizData} />
            <Footer />
        </div>
    );
}