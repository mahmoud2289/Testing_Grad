import CreateExamBuilder from "../components/addQuestions/CreateExamBuilder";
export default function AddInterviewQuestions() {
    return (
        <main className="add-questions-page">
            <CreateExamBuilder label="Interview" mode="interview" />
        </main>
    );
}