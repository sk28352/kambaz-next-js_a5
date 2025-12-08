"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import * as client from "../../client";
import {
  setQuizzes,
  deleteQuizInState,
} from "./reducer";

interface Quiz {
  _id: string;
  title: string;
  description: string;
  points: number;
  published: boolean;
  shuffleAnswers: boolean;
  timeLimit: number;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  course: string;
}

import { RootState } from "../../../store";
import {
  Button,
  Container,
  ListGroup,
  ListGroupItem,
  Badge,
} from "react-bootstrap";
import { BsPlus, BsGripVertical } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import { IoMdArrowDropdown } from "react-icons/io";
import { FaCheckCircle, FaTrash } from "react-icons/fa";

interface Quiz {
  _id: string;
  title: string;
  description: string;
  points: number;
  published: boolean;
  shuffleAnswers: boolean;
  timeLimit: number;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  course: string;
}


export default function Quizzes() {
  const { cid } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const { quizzes } = useSelector((state: RootState) => state.quizzesReducer);
  const { currentUser } = useSelector((state: RootState) => state.accountReducer);

  const canEdit =
    currentUser?.role === "FACULTY" || currentUser?.role === "TA";

  useEffect(() => {
    const loadQuizzes = async () => {
      const data = await client.findQuizzesForCourse(cid as string);
      dispatch(setQuizzes(data));
    };
    loadQuizzes();
  }, [cid, dispatch]);

  const handleAddQuiz = () => {
    router.push(`/Courses/${cid}/Quizzes/new`);
  };

  const handleDelete = async (qid: string) => {
    if (!confirm("Delete quiz?")) return;
    await client.deleteQuiz(qid);
    dispatch(deleteQuizInState(qid));
  };

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Quizzes</h2>
        {canEdit && (
          <Button variant="danger" onClick={handleAddQuiz}>
            <BsPlus className="fs-4" /> Quiz
          </Button>
        )}
      </div>

      <ListGroup>
        <ListGroupItem className="p-0 mb-4">
          <div className="p-3 bg-secondary text-white d-flex justify-content-between">
            <div className="d-flex align-items-center">
              <BsGripVertical className="me-2 fs-3" />
              <IoMdArrowDropdown className="me-2 fs-3" />
              <strong>QUIZZES</strong>
            </div>
            <Badge bg="light" text="dark" className="rounded-pill px-3 py-2">
              10% of Total
            </Badge>
          </div>

          <ListGroup>
            {quizzes.map((quiz: any) => (
              <ListGroupItem key={quiz._id} className="p-3">
                <div className="d-flex justify-content-between">
                  <div>
                    <Link
                      href={`/Courses/${cid}/Quizzes/${quiz._id}/Details`}
                      className="fw-bold text-dark"
                    >
                      {quiz.title}
                    </Link>
                    <div className="text-muted small">
                      {quiz.published ? (
                        <>
                          <FaCheckCircle className="text-success me-1" />
                          Published |
                        </>
                      ) : (
                        "Unpublished |"
                      )}
                      {" "}Available {quiz.availableDate?.slice(0, 10)} |
                      Due {quiz.dueDate?.slice(0, 10)} |
                      {quiz.points} pts
                    </div>
                  </div>

                  <div className="d-flex align-items-center">
                    {canEdit && (
                      <>
                        <FaTrash
                          className="text-danger me-2"
                          onClick={() => handleDelete(quiz._id)}
                          style={{ cursor: "pointer" }}
                        />
                      </>
                    )}
                    <IoEllipsisVertical className="fs-4" />
                  </div>
                </div>
              </ListGroupItem>
            ))}
          </ListGroup>

        </ListGroupItem>
      </ListGroup>
    </Container>
  );
}
