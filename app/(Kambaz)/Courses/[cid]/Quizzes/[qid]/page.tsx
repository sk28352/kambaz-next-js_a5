"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../../store";

import {
  setQuizzes,
  updateQuizInState,
  addQuiz,
} from "../reducer";

import * as client from "../../../client";

import {
  FormControl,
  FormLabel,
  FormCheck,
  Row,
  Col,
  Button,
  Container,
  Nav,
  FormSelect,
} from "react-bootstrap";

interface Quiz {
  _id: string;
  title: string;
  description: string;
  points: number;
  published: boolean;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts?: boolean;
  oneQuestionAtATime?: boolean;
  lockQuestionsAfterAnswering?: boolean;
  requireLockdown?: boolean;
  webcamRequired?: boolean;
  viewResponses?: string;
  showCorrectAnswers?: string;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  course: string;
  assignTo?: string[];
}

export default function QuizEditor() {
  const { cid, qid } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const { quizzes } = useSelector((s: RootState) => s.quizzesReducer);
  const { currentUser } = useSelector((s: RootState) => s.accountReducer);

  const isNew = qid === "new";
  const existingQuiz = quizzes.find((q) => q._id === qid) as Quiz | undefined;

  const canEdit =
    currentUser?.role === "FACULTY" || currentUser?.role === "TA";

  const [activeTab, setActiveTab] = useState<"details" | "questions">(
    "details"
  );

 
  const [quizForm, setQuizForm] = useState<Quiz>({
    _id: "",
    title: "",
    description: "",
    points: 0,
    published: false,
    shuffleAnswers: false,
    timeLimit: 0,
    multipleAttempts: false,
    oneQuestionAtATime: false,
    lockQuestionsAfterAnswering: false,
    requireLockdown: false,
    webcamRequired: false,
    viewResponses: "Always",
    showCorrectAnswers: "Immediately",
    dueDate: "",
    availableDate: "",
    untilDate: "",
    course: cid as string,
    assignTo: ["Everyone"],
  });

  const fixDate = (d?: string) =>
    d ? new Date(d).toISOString().slice(0, 16) : "";

  
  useEffect(() => {
    const load = async () => {
      if (quizzes.length === 0) {
        const fetched = await client.findQuizzesForCourse(cid as string);
        dispatch(setQuizzes(fetched));
      }
    };
    load();
  }, [cid, quizzes.length, dispatch]);

  // Load existing quiz
  useEffect(() => {
    if (!isNew && existingQuiz) {
      setQuizForm({
        ...existingQuiz,
        points: existingQuiz.points ?? 0,
        shuffleAnswers: existingQuiz.shuffleAnswers ?? false,
        timeLimit: existingQuiz.timeLimit ?? 0,
        multipleAttempts: existingQuiz.multipleAttempts ?? false,
        oneQuestionAtATime: existingQuiz.oneQuestionAtATime ?? false,
        lockQuestionsAfterAnswering:
          existingQuiz.lockQuestionsAfterAnswering ?? false,
        requireLockdown: existingQuiz.requireLockdown ?? false,
        webcamRequired: existingQuiz.webcamRequired ?? false,
        assignTo: existingQuiz.assignTo ?? ["Everyone"],
        dueDate: fixDate(existingQuiz.dueDate),
        availableDate: fixDate(existingQuiz.availableDate),
        untilDate: fixDate(existingQuiz.untilDate),
      });
    }
  }, [existingQuiz, isNew]);

  // Save logic
  const saveQuiz = async (publish = false) => {
    const payload = {
      ...quizForm,
      published: publish || quizForm.published,
    };

    if (isNew) {
      const created = await client.createQuizForCourse(
        cid as string,
        payload
      );
      dispatch(addQuiz(created));
    } else {
      const updated = await client.updateQuiz(payload);
      dispatch(updateQuizInState(updated));
    }

    router.push(`/Courses/${cid}/Quizzes/${qid}/Details`);
  };

  const cancel = () => router.push(`/Courses/${cid}/Quizzes`);

  const goToQuestions = () => {
    router.push(`/Courses/${cid}/Quizzes/${qid}/Questions`);
  };

  return (
    <Container className="mt-3">

      {/* TABS */}
      <Nav variant="tabs" activeKey={activeTab}>
        <Nav.Item>
          <Nav.Link
            eventKey="details"
            onClick={() => setActiveTab("details")}
          >
            Details
          </Nav.Link>
        </Nav.Item>

        {!isNew && (
          <Nav.Item>
            <Nav.Link
              eventKey="questions"
              onClick={goToQuestions}
            >
              Questions
            </Nav.Link>
          </Nav.Item>
        )}
      </Nav>

      {/* DETAILS TAB */}
      {activeTab === "details" && (
        <>
          <h2 className="my-3">{isNew ? "Create Quiz" : "Edit Quiz"}</h2>

          <FormLabel>Quiz Title</FormLabel>
          <FormControl
            className="mb-3"
            value={quizForm.title}
            onChange={(e) =>
              setQuizForm({ ...quizForm, title: e.target.value })
            }
            disabled={!canEdit}
          />

          <FormLabel>Quiz Instructions</FormLabel>
          <FormControl
            as="textarea"
            rows={6}
            className="mb-3"
            value={quizForm.description}
            onChange={(e) =>
              setQuizForm({ ...quizForm, description: e.target.value })
            }
            disabled={!canEdit}
          />

          {/* QUIZ TYPE + ASSIGNMENT GROUP */}
          <Row className="mb-3">
            <Col sm={6}>
              <FormLabel>Quiz Type</FormLabel>
              <FormSelect
                value={"Graded Quiz"}
                onChange={() => {}}
                disabled={!canEdit}
              >
                <option>Graded Quiz</option>
                <option>Practice Quiz</option>
                <option>Ungraded Survey</option>
                <option>Graded Survey</option>
              </FormSelect>
            </Col>

            <Col sm={6}>
              <FormLabel>Assignment Group</FormLabel>
              <FormSelect
                value={"QUIZZES"}
                onChange={() => {}}
                disabled={!canEdit}
              >
                <option>ASSIGNMENTS</option>
                <option>QUIZZES</option>
                <option>EXAMS</option>
              </FormSelect>
            </Col>
          </Row>

          {/* OPTIONS */}
          <h5 className="fw-bold">Options</h5>

          <FormCheck
            type="checkbox"
            label="Shuffle Answers"
            checked={quizForm.shuffleAnswers}
            onChange={(e) =>
              setQuizForm({
                ...quizForm,
                shuffleAnswers: e.target.checked,
              })
            }
            disabled={!canEdit}
          />

          <Row className="my-2">
            <Col sm={3}>
              <FormCheck
                type="checkbox"
                label="Time Limit"
                checked={quizForm.timeLimit > 0}
                onChange={(e) =>
                  setQuizForm({
                    ...quizForm,
                    timeLimit: e.target.checked
                      ? quizForm.timeLimit
                      : 0,
                  })
                }
                disabled={!canEdit}
              />
            </Col>
            <Col sm={3}>
              <FormControl
                type="number"
                value={quizForm.timeLimit}
                onChange={(e) =>
                  setQuizForm({
                    ...quizForm,
                    timeLimit: Number(e.target.value),
                  })
                }
                disabled={!canEdit || quizForm.timeLimit === 0}
              />
            </Col>
          </Row>

          <FormCheck
            className="mb-2"
            type="checkbox"
            label="Allow Multiple Attempts"
            checked={quizForm.multipleAttempts}
            onChange={(e) =>
              setQuizForm({
                ...quizForm,
                multipleAttempts: e.target.checked,
              })
            }
            disabled={!canEdit}
          />

          <FormCheck
            className="mb-2"
            type="checkbox"
            label="One Question at a Time"
            checked={quizForm.oneQuestionAtATime}
            onChange={(e) =>
              setQuizForm({
                ...quizForm,
                oneQuestionAtATime: e.target.checked,
              })
            }
            disabled={!canEdit}
          />

          <FormCheck
            className="mb-2"
            type="checkbox"
            label="Lock Questions After Answering"
            checked={quizForm.lockQuestionsAfterAnswering}
            onChange={(e) =>
              setQuizForm({
                ...quizForm,
                lockQuestionsAfterAnswering:
                  e.target.checked,
              })
            }
            disabled={!canEdit}
          />

          <FormCheck
            className="mb-2"
            type="checkbox"
            label="Require LockDown Browser"
            checked={quizForm.requireLockdown}
            onChange={(e) =>
              setQuizForm({
                ...quizForm,
                requireLockdown: e.target.checked,
              })
            }
            disabled={!canEdit}
          />

          <FormCheck
            className="mb-4"
            type="checkbox"
            label="Webcam Required"
            checked={quizForm.webcamRequired}
            onChange={(e) =>
              setQuizForm({
                ...quizForm,
                webcamRequired: e.target.checked,
              })
            }
            disabled={!canEdit}
          />

          {/* ASSIGN */}
          <h4 className="mt-4">Assign</h4>

          <FormLabel>Assign To</FormLabel>
          <FormSelect
            multiple
            value={quizForm.assignTo}
            onChange={(e) =>
              setQuizForm({
                ...quizForm,
                assignTo: Array.from(
                  e.target.selectedOptions,
                  (o) => o.value
                ),
              })
            }
            disabled={!canEdit}
          >
            <option>Everyone</option>
            <option>Group 1</option>
            <option>Group 2</option>
            <option>Group 3</option>
          </FormSelect>

          <Row className="mb-3">
            <Col sm={4}>
              <FormLabel>Due</FormLabel>
              <FormControl
                type="datetime-local"
                value={quizForm.dueDate}
                onChange={(e) =>
                  setQuizForm({
                    ...quizForm,
                    dueDate: e.target.value,
                  })
                }
                disabled={!canEdit}
              />
            </Col>

            <Col sm={4}>
              <FormLabel>Available From</FormLabel>
              <FormControl
                type="datetime-local"
                value={quizForm.availableDate}
                onChange={(e) =>
                  setQuizForm({
                    ...quizForm,
                    availableDate: e.target.value,
                  })
                }
                disabled={!canEdit}
              />
            </Col>

            <Col sm={4}>
              <FormLabel>Until</FormLabel>
              <FormControl
                type="datetime-local"
                value={quizForm.untilDate}
                onChange={(e) =>
                  setQuizForm({
                    ...quizForm,
                    untilDate: e.target.value,
                  })
                }
                disabled={!canEdit}
              />
            </Col>
          </Row>

          {canEdit && (
            <div className="mt-4 d-flex gap-3">
              <Button variant="secondary" onClick={cancel}>
                Cancel
              </Button>

              <Button variant="danger" onClick={() => saveQuiz(false)}>
                Save
              </Button>

              <Button variant="success" onClick={() => saveQuiz(true)}>
                Save & Publish
              </Button>
            </div>
          )}
        </>
      )}
    </Container>
  );
}
