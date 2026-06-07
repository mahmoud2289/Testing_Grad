import Header from "../components/Layout/Header";
import CreateExamBuilder from "../components/addQuestions/CreateExamBuilder";
import styles from "./CreateExam.module.css";

export default function CreateExam() {
	return (
		<div className={styles.page}>
			<Header />
			<div className={styles.container}>
				<CreateExamBuilder label="Exam" mode="exam" />
			</div>
		</div>
	);
}