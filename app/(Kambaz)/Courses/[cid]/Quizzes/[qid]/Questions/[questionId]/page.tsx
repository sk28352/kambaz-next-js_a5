"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../../../store";

import {
  addQuestion,
  updateQuestionInState,
  setQuestions,
} from "../../../reducer";

import * as client from "../../../../../client";
import { Button, Form } from "react-bootstrap";

interface Option {
  text: string;
  correct: boolean;
}

interface Question {
  _id?: string;
  quizId: string;
  title: string;
  question: string;
  type: string;
  points: number;
  options?: Option[];
  choices?: string[];
  correctAnswer?: boolean;
}

export default function QuestionEditor() {
  const { cid, qid, questionId } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const { questions } = useSelector(
    (state: RootState) => state.quizzesReducer
  );

  const isNew = questionId === "new";
  const qidStr = qid as string;
  const qidQuestionId = questionId as string;

  // FIND EXISTING QUESTION
  const existingQuestion = Array.isArray(questions)
    ? (questions.find((q: any) => q._id === qidQuestionId) as Question | undefined)
    : undefined;

  // SAFELY NORMALIZE ANY FORMAT → options[]
  const normalizeOptions = (q: Question | undefined): Option[] => {
    if (!q) {
      return [
        { text: "", correct: false },
        { text: "", correct: false },
        { text: "", correct: false },
        { text: "", correct: false },
      ];
    }

    // If backend gave objects: [{text, correct}]
    if (Array.isArray(q.options) && q.options.length > 0) {
      return q.options.map((o) => ({
        text: o?.text ?? "",
        correct: o?.correct ?? false,
      }));
    }

    // If client converted to choices: ["A", "B"]
    if (Array.isArray(q.choices) && q.choices.length > 0) {
      return q.choices.map((c) => ({
        text: c ?? "",
        correct: false,
      }));
    }

    // If nothing exists
    return [
      { text: "", correct: false },
      { text: "", correct: false },
      { text: "", correct: false },
      { text: "", correct: false },
    ];
  };

  // LOCAL FORM STATE
  const [form, setForm] = useState<Question>({
    quizId: qidStr,
    title: "",
    question: "",
    type: "multiple-choice",
    points: 1,
    options: normalizeOptions(undefined),
  });

  // LOAD QUESTIONS IF STORE EMPTY
  useEffect(() => {
    const load = async () => {
      if (questions.length === 0) {
        const data = await client.findQuestionsForQuiz(qidStr);
        dispatch(setQuestions(data));
      }
    };
    load();
  }, [qidStr, questions.length, dispatch]);

  // LOAD EXISTING QUESTION INTO FORM
  useEffect(() => {
    if (!isNew && existingQuestion) {
      setForm({
        ...existingQuestion,
        options:
          existingQuestion.type === "multiple-choice"
            ? normalizeOptions(existingQuestion)
            : undefined,
      });
    }
  }, [existingQuestion, isNew]);

  if (!isNew && !existingQuestion) {
    return <div className="container mt-4">Question not found.</div>;
  }

  // SAVE HANDLER
  const save = async () => {
    const cleanedOptions =
      form.type === "multiple-choice"
        ? normalizeOptions(form)
        : [];

    const questionToSend = {
      ...form,
      quizId: qidStr,
      options: cleanedOptions,
    };

    if (isNew) {
      const created = await client.createQuestionForQuiz(qidStr, {
        ...questionToSend,
        _id: `QS${Math.floor(Math.random() * 100000)}`,
      });
      dispatch(addQuestion(created));
    } else {
      const updated = await client.updateQuestion(questionToSend);
      dispatch(updateQuestionInState(updated));
    }

    router.push(`/Courses/${cid}/Quizzes/${qid}/Questions`);
  };

  return (
    <div className="container mt-4">
      <h2>{isNew ? "Create Question" : "Edit Question"}</h2>

      
      <Form.Group className="mb-3">
        <Form.Label>Title</Form.Label>
        <Form.Control
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </Form.Group>

      
      <Form.Group className="mb-3">
        <Form.Label>Question Text</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          value={form.question}
          onChange={(e) => setForm({ ...form, question: e.target.value })}
        />
      </Form.Group>

      
      <Form.Group className="mb-3">
        <Form.Label>Type</Form.Label>
        <Form.Select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option value="multiple-choice">Multiple Choice</option>
          <option value="true-false">True / False</option>
        </Form.Select>
      </Form.Group>

      
      {form.type === "multiple-choice" && (
        <div className="mb-3">
          <Form.Label>Options</Form.Label>

          {form.options?.map((opt, index) => (
            <Form.Control
              key={index}
              className="mb-2"
              placeholder={`Option ${index + 1}`}
              value={opt.text}
              onChange={(e) => {
                const updated = [...form.options!];
                updated[index] = {
                  ...updated[index],
                  text: e.target.value,
                };
                setForm({ ...form, options: updated });
              }}
            />
          ))}
        </div>
      )}

      
      {form.type === "true-false" && (
        <Form.Select
          className="mb-3"
          value={form.correctAnswer?.toString() ?? "true"}
          onChange={(e) =>
            setForm({ ...form, correctAnswer: e.target.value === "true" })
          }
        >
          <option value="true">True</option>
          <option value="false">False</option>
        </Form.Select>
      )}

      <Button className="btn btn-danger" onClick={save}>
        Save
      </Button>
    </div>
  );
}
