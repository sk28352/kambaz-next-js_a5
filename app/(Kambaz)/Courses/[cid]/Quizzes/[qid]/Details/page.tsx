"use client";

import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../../../store";
import { useEffect } from "react";
import * as client from "../../../../client";
import { setQuizzes, updateQuizInState } from "../../reducer";
import { Button } from "react-bootstrap";

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const { quizzes } = useSelector((state: RootState) => state.quizzesReducer);
  const { currentUser } = useSelector((state: RootState) => state.accountReducer);

  const canEdit =
    currentUser?.role === "FACULTY" || currentUser?.role === "TA";

  const quiz = quizzes.find((q: any) => q._id === qid);

  useEffect(() => {
    const load = async () => {
      if (!quiz) {
        const data = await client.findQuizzesForCourse(cid as string);
        dispatch(setQuizzes(data));
      }
    };
    load();
  }, [quiz, cid, dispatch]);

  if (!quiz) return <div className="container mt-4">Loading quiz...</div>;

  const togglePublish = async () => {
    const updated = await client.updateQuiz({
      ...quiz,
      published: !quiz.published,
    });
    dispatch(updateQuizInState(updated));
  };

  return (
    <div className="container mt-4">

      <h1 className="fw-bold mb-3">{quiz.title}</h1>

      <div className="border rounded p-4 bg-light">

        <div className="row mb-2">
          <div className="col-4"><strong>Quiz Type</strong></div>
          <div className="col-8">Graded Quiz</div>
        </div>

        <div className="row mb-2">
          <div className="col-4"><strong>Points</strong></div>
          <div className="col-8">{quiz.points}</div>
        </div>

        <div className="row mb-2">
          <div className="col-4"><strong>Shuffle Answers</strong></div>
          <div className="col-8">{quiz.shuffleAnswers ? "Yes" : "No"}</div>
        </div>

        <div className="row mb-2">
          <div className="col-4"><strong>Time Limit</strong></div>
          <div className="col-8">{quiz.timeLimit} Minutes</div>
        </div>

        <div className="row mb-2">
          <div className="col-4"><strong>Due</strong></div>
          <div className="col-8">{quiz.dueDate?.slice(0, 16)}</div>
        </div>

        <div className="row mb-2">
          <div className="col-4"><strong>Available From</strong></div>
          <div className="col-8">{quiz.availableDate?.slice(0, 16)}</div>
        </div>

        <div className="row mb-4">
          <div className="col-4"><strong>Until</strong></div>
          <div className="col-8">{quiz.untilDate?.slice(0, 16)}</div>
        </div>

      </div>

      <div className="d-flex gap-3 mt-4">
        {canEdit && (
          <>
            <Button
              variant={quiz.published ? "secondary" : "success"}
              onClick={togglePublish}
            >
              {quiz.published ? "Unpublish" : "Publish"}
            </Button>

            <Button
              variant="danger"
              onClick={() => router.push(`/Courses/${cid}/Quizzes/${qid}`)}
            >
              Edit
            </Button>
          </>
        )}

        <Button
          variant="outline-dark"
          onClick={() =>
            router.push(`/Courses/${cid}/Quizzes/${qid}/Questions`)
          }
        >
          View Questions
        </Button>
      </div>
    </div>
  );
}
