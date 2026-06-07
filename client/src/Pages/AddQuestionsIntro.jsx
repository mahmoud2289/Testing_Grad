import Header from "../components/Layout/Header";
import { Link, useLocation } from "react-router-dom";
import { FiClipboard, FiMessageSquare, FiFileText, FiMessageCircle } from "react-icons/fi";
import ChoiceCard from "../components/Employeer/AddQuestion/ChoiceCard";
import styles from "./AddQuestionsIntro.module.css";
import Footer from "../components/Layout/Footer";
export default function AddQuestionsIntro() {
    const { state, search } = useLocation();
    const searchParams = new URLSearchParams(search);
    const jobId = state?.jobId || searchParams.get("jobId") || "";
    const linkState = jobId ? { jobId } : undefined;

    return (
        <div className={styles.addQuestionIntro}>
            <Header />
            <div className={styles.contentWrap}>
                <div className={styles.breadcrumbs}>
                    <Link to="/dashboard">Dashboard</Link>
                    <span>›</span>
                    <span>Add Questions</span>
                </div>

                <div className={styles.introSentence}>
                    <h1>Create New Assessment</h1>
                    <p>
                        Select the type of evaluation content you want to add to your recruitment pipeline.
                    </p>
                </div>

                <div className={styles.cardsGrid}>
                    <ChoiceCard
                        icon={<FiClipboard />}
                        decorIcon={<FiFileText />}
                        title="Exam Questions"
                        description="Design technical tests, multiple-choice quizzes, or coding challenges to validate core competencies and domain knowledge."
                        actionLabel="Create Exam Content"
                        to="/create-exam"
                        state={linkState}
                        variant="mcq"
                        label = "Exam"
                        highlighted
                    />

                    <ChoiceCard
                        icon={<FiMessageCircle />}
                        decorIcon={<FiMessageSquare />}
                        title="Interview Questions"
                        description="Prepare behavioral questions, situational prompts, and structural interview guides for face-to-face or video evaluations."
                        actionLabel="Draft Interview Guide"
                        to="/add-interview-questions"
                        state={linkState}
                        variant="essay"
                    />
                </div>
            </div>

            <Footer />
        </div>
    );
}