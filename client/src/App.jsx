import LandingPage from "./Pages/LandingPage";
import { Routes, Route } from "react-router-dom";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import CvUpload from "./Pages/CvUpload";
import EDashboard from "./Pages/EDashboard";
import PostJobForm from "./Pages/PostJobForm";
import PersistLogin from "./components/PersistLogin";
import MyApplications from "./Pages/MyApplications";
import ProfilePage from "./Pages/ProfilePage";
import Applicants from "./Pages/Applicants";
import JobPostings from "./Pages/JobPostings";
import FindJobs from "./Pages/FindJobs";
import Exam from "./Pages/Exam";
import Interview from "./Pages/Interview";
import OTP from "./Pages/Otp";
import ViewRejectionReason from "./Pages/ViewRejectionReason";
import ShowJobDetailsMain from "./components/Candidate/showJobsDetails/ShowDetailsMain";
import InitiateContractMain from "./components/Employeer/InitiateContract/InitiateContractMain";
import ShowDetails from "./Pages/ShowDetails";
import ViewContract from "./Pages/ViewContract";
import AddQuestionsIntro from "./Pages/AddQuestionsIntro";
import CreateExam from "./Pages/CreateExam";
import AddInterviewQuestions from "./Pages/AddInterviewQuestions";
import InterviewAvatarTest from "./Pages/InterviewAvatarTest";
function App() {
  return (
    <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/otp" element={<OTP />} />
      <Route element={<PersistLogin />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/upload" element={<CvUpload />} />
        <Route path="/dashboard" element={<EDashboard />} />
        <Route path="/postJob" element={<PostJobForm />} />
        <Route path="/myApplications" element={<MyApplications />} />
        <Route path="/profile/:id" element={<ProfilePage />} />
        <Route path="/applicants" element={<Applicants />} />
        <Route path="/job-postings" element={<JobPostings />} />
        <Route path="/find-jobs" element={<FindJobs />} />
        <Route path="/Exam" element={<Exam />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/interview-test" element={<InterviewAvatarTest />} />
        <Route path = "/rejection-details" element={<ViewRejectionReason />} />
        <Route path="/showJobDetails" element={<ShowDetails />} />
        <Route path="/contract" element={<InitiateContractMain />} />
        <Route path="/view-contract" element={<ViewContract />} />
        <Route path="/add-questions" element={<AddQuestionsIntro />} />
        <Route path="/create-exam" element={<CreateExam />} />
        <Route path="/add-interview-questions" element={<AddInterviewQuestions />} />
      </Route>
    </Routes>
  );
}

export default App;
