import { FiEye, FiTrash2 } from "react-icons/fi";
import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import QuestionFlowSidebar from "./QuestionFlowSidebar";
import QuestionPromptEditor from "./QuestionPromptEditor";
import McqQuestionEditor from "./McqQuestionEditor";
import EditorActions from "./EditorActions";
import useAuth from "../../hooks/useAuth";
import { addInterviewQuestions, addQuizQuestions } from "../../services/AddQuestionsService";
import styles from "./CreateExamBuilder.module.css";

const INITIAL_EXAM_QUESTIONS = [
  {
    id: 1,
    title: "Question 1",
    type: "essay",
    prompt: "Critique the impact...",
    pointValue: 15,
  },
  {
    id: 2,
    title: "Question 2",
    type: "essay",
    prompt: "Case study redesigning...",
    pointValue: 15,
  },
  {
    id: 3,
    title: "Question 3",
    type: "mcq",
    prompt: "",
    options: {
      A: "Define the principles of...",
      B: "",
      C: "",
      D: "",
    },
    answer: "A",
    difficulty: "Medium",
    pointValue: 10,
  },
];

const INITIAL_INTERVIEW_QUESTIONS = [
  {
    id: 1,
    title: "Question 1",
    type: "essay",
    prompt: "Tell us about a project where you solved a difficult technical problem.",
    pointValue: 15,
  },
  {
    id: 2,
    title: "Question 2",
    type: "essay",
    prompt: "Describe a time you handled disagreement in a team.",
    pointValue: 15,
  },
];

function getInitialQuestions(isInterviewMode) {
  return isInterviewMode ? INITIAL_INTERVIEW_QUESTIONS : INITIAL_EXAM_QUESTIONS;
}

export default function CreateExamBuilder({ label = "Exam", mode = "exam", jobId: propJobId }) {
  const { auth } = useAuth();
  const token = auth?.accessToken;
  const { pathname, search, state } = useLocation();
  const normalizedPath = pathname.toLowerCase();
  const isInterviewMode =
    mode === "interview" ||
    label === "Interview" ||
    normalizedPath.includes("add-interview-question") ||
    normalizedPath.includes("add-interivew-qeuestion");

  const searchParams = new URLSearchParams(search);
  const locationJobId = state?.jobId || searchParams.get("jobId") || "";
  const resolvedJobId = propJobId || locationJobId;
  const starterQuestions = getInitialQuestions(isInterviewMode);

  const [questions, setQuestions] = useState(starterQuestions);
  const [savedQuestions, setSavedQuestions] = useState(starterQuestions);
  const [activeQuestionId, setActiveQuestionId] = useState(starterQuestions[0]?.id || 1);
  const [isAddTypeMenuOpen, setIsAddTypeMenuOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ type: "", message: "" });

  const activeQuestion = useMemo(
    () => questions.find((question) => question.id === activeQuestionId) || questions[0],
    [questions, activeQuestionId]
  );

  const totalPoints = useMemo(
    () => questions.reduce((sum, question) => sum + Number(question.pointValue || 0), 0),
    [questions]
  );

  const handleSelectQuestion = (id) => {
    setActiveQuestionId(id);
    setIsAddTypeMenuOpen(false);
  };

  const handleDiscardChanges = () => {
    setQuestions(savedQuestions);
    setActiveQuestionId(savedQuestions[0]?.id || 1);
    setSaveStatus({ type: "", message: "" });
  };

  const handleUpdateActiveQuestion = (patch) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((question) =>
        question.id === activeQuestionId
          ? {
              ...question,
              ...patch,
            }
          : question
      )
    );
  };

  const handleDeleteActiveQuestion = () => {
    if (!activeQuestion || questions.length <= 1) {
      return;
    }

    const remainingQuestions = questions.filter((question) => question.id !== activeQuestion.id);
    setQuestions(remainingQuestions);
    setActiveQuestionId(remainingQuestions[0]?.id || 1);
  };

  const handleAddQuestion = (type) => {
    const nextType = isInterviewMode ? "essay" : type;
    const nextId = questions.length ? Math.max(...questions.map((question) => question.id)) + 1 : 1;
    const nextQuestionNumber = questions.filter((question) => question.type === nextType).length + 1;

    const newQuestion =
      nextType === "essay"
        ? {
            id: nextId,
            title: `Question ${nextQuestionNumber}`,
            type: "essay",
            prompt: "",
            pointValue: 15,
          }
        : {
            id: nextId,
            title: `Question ${nextQuestionNumber}`,
            type: "mcq",
            prompt: "",
            options: { A: "", B: "", C: "", D: "" },
            answer: "A",
            difficulty: "Medium",
            pointValue: 10,
          };

    setQuestions((prevQuestions) => [...prevQuestions, newQuestion]);
    setActiveQuestionId(newQuestion.id);
    setIsAddTypeMenuOpen(false);
  };

  const buildOpenQuestions = () =>
    questions
      .filter((question) => question.type === "essay")
      .map((question) => ({
        question: (question.prompt || "").trim(),
        skill: question.skill || "General",
      }))
      .filter((question) => question.question);

  const buildMcqQuestions = () =>
    questions
      .filter((question) => question.type === "mcq")
      .map((question) => {
        const options = question.options || { A: "", B: "", C: "", D: "" };
        const firstNonEmptyAnswer = Object.keys(options).find((key) => (options[key] || "").trim());

        return {
          question: (question.prompt || "").trim(),
          options,
          answer: question.answer || firstNonEmptyAnswer || "A",
          skill: question.skill || question.difficulty || "General",
        };
      })
      .filter((question) => question.question);

  const handleSaveQuestions = async () => {
    if (!token) {
      setSaveStatus({ type: "error", message: "Authentication token is missing." });
      return;
    }

    if (!resolvedJobId) {
      setSaveStatus({ type: "error", message: "Job ID is missing. Open this flow from a job posting." });
      return;
    }

    const open = buildOpenQuestions();

    if (!open.length) {
      setSaveStatus({ type: "error", message: "Add at least one open-ended question before saving." });
      return;
    }

    const payload = isInterviewMode
      ? { open }
      : {
          mcq: buildMcqQuestions(),
          open,
        };

    setIsSaving(true);
    setSaveStatus({ type: "", message: "" });

    try {
      if (isInterviewMode) {
        await addInterviewQuestions(token, resolvedJobId, payload);
      } else {
        await addQuizQuestions(token, resolvedJobId, payload);
      }

      setSavedQuestions(questions);
      setSaveStatus({ type: "success", message: "Questions saved successfully." });
    } catch (error) {
      setSaveStatus({ type: "error", message: error.message || "Failed to save questions." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.layout}>
      <QuestionFlowSidebar
        questions={questions}
        activeQuestionId={activeQuestion?.id}
        totalPoints={totalPoints}
        onSelectQuestion={handleSelectQuestion}
        onAddQuestion={handleAddQuestion}
        isAddTypeMenuOpen={isAddTypeMenuOpen}
        onToggleAddTypeMenu={() => setIsAddTypeMenuOpen((prev) => !prev)}
        label={label}
      />

      <main className={styles.mainArea}>
        {saveStatus.message ? (
          <p className={`${styles.saveStatus} ${saveStatus.type === "error" ? styles.error : styles.success}`}>
            {saveStatus.message}
          </p>
        ) : null}

        {activeQuestion?.type === "mcq" ? (
          <McqQuestionEditor
            question={activeQuestion}
            onChange={handleUpdateActiveQuestion}
            onSave={handleSaveQuestions}
            onDiscard={handleDiscardChanges}
            isSaving={isSaving}
          />
        ) : (
          <>
            <div className={styles.topBar}>
              <div>
                <p className={styles.kicker}>Current Editing</p>
                <h1>{`Question ${String(activeQuestion?.id || 1).padStart(2, "0")}: Open-Ended ${isInterviewMode ? "Interview" : "Essay"}`}</h1>
              </div>
              <div className={styles.topActions}>
                <button type="button" aria-label="Preview"><FiEye /></button>
                <button type="button" aria-label="Delete" onClick={handleDeleteActiveQuestion}><FiTrash2 /></button>
              </div>
            </div>

            <div className={styles.editorGrid}>
              <div className={styles.leftColumn}>
                <QuestionPromptEditor
                  value={activeQuestion?.prompt}
                  onChange={(prompt) => handleUpdateActiveQuestion({ prompt })}
                />
              </div>
            </div>

            <EditorActions
              onDiscard={handleDiscardChanges}
              onSave={handleSaveQuestions}
              isSaving={isSaving}
            />
          </>
        )}
      </main>
    </div>
  );
}
