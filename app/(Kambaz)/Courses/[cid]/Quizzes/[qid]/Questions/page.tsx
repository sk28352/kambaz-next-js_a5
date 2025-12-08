"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../../../store";
import { useEffect } from "react";
import * as client from "../../../../client";

import {
  setQuestions,
  deleteQuestionInState,
} from "../../reducer";

import { FaTrash, FaPlus, FaQuestionCircle } from "react-icons/fa";

export default function QuestionsList() {
  const { cid, qid } = useParams();
  const dispatch = useDispatch();
  const router = useRouter();

  const { questions } = useSelector(
    (state: RootState) => state.quizzesReducer
  );

  // Load questions from server
  useEffect(() => {
    const load = async () => {
      const data = await client.findQuestionsForQuiz(qid as string);
      console.log("Fetched questions:", data); 
      dispatch(setQuestions(data));
    };
    load();
  }, [qid, dispatch]);

  const handleDelete = async (questionId: string) => {
    if (!confirm("Delete this question?")) return;

    await client.deleteQuestion(questionId);
    dispatch(deleteQuestionInState(questionId));
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Questions</h2>

      <button
        className="btn btn-danger mb-3"
        onClick={() =>
          router.push(`/Courses/${cid}/Quizzes/${qid}/Questions/new`)
        }
      >
        <FaPlus className="me-2" />
        Add Question
      </button>

      <ul className="list-group">
        {questions.map((q) => (
          <li key={q._id} className="list-group-item d-flex justify-content-between">
            <div>
              <FaQuestionCircle className="me-2 text-danger" />
              <strong>{q.title}</strong> — <em>{q.type}</em>
            </div>

            <div>
              <Link
                href={`/Courses/${cid}/Quizzes/${qid}/Questions/${q._id}`}
                className="btn btn-outline-secondary btn-sm me-2"
              >
                Edit
              </Link>

              <FaTrash
                className="text-danger"
                style={{ cursor: "pointer" }}
                onClick={() => handleDelete(q._id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
