import Header from "../../Layout/Header";
import Footer from "../../Layout/Footer";
import { FiClipboard, FiMessageSquare } from "react-icons/fi";
import ChoiceCard from "./ChoiceCard";
import styles from "./AddQuestionsIntro.module.css";

export default function AddQuestionsIntro() {
    return (
        <div className={styles.addQuestionIntro}>
            <Header />
            <div className={styles.contentWrap}>
                <div className={styles.introSentence}>
                    <h1>Create An Assessment </h1>
                    <p>
                        Select the type of evaluation content you want to add to your recruitment pipeline.
                    </p>
                </div>

                <div className={styles.cardsGrid}>
                    <ChoiceCard
                        icon={<FiClipboard />}
                        title="Exam Questions"
                        description="Design technical tests and multiple-choice quizzes to validate role-specific knowledge."
                        features={["MCQ", "Single/Multiple answer", "Auto-scoring friendly"]}
                        actionLabel="Create Exam Content"
                        to="/create-exam"
                        variant="mcq"
                    />

                    <ChoiceCard
                        icon={<FiMessageSquare />}
                        title="Interview Questions"
                        description="Prepare behavioral and essay-style prompts to evaluate communication and reasoning."
                        features={["Essay", "Open-ended prompts", "Manual evaluation"]}
                        actionLabel="Draft Interview Guide"
                        to="/interview"
                        variant="essay"
                    />
                </div>
            </div>
        </div>
    );
}