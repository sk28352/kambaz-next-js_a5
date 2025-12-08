import { createSlice, PayloadAction } from "@reduxjs/toolkit";


export interface Question {
  _id: string;
  quizId: string;
  title: string;
  question: string;
  type: string;
  points: number;

  options?: { text: string; correct: boolean }[];
  choices?: string[];
  correctAnswer?: boolean;
}

export interface Quiz {
  _id: string;
  course: string;
  title: string;
  description: string;
  points: number;
  published: boolean;
  shuffleAnswers: boolean;
  timeLimit: number;
  dueDate: string;
  availableDate: string;
  untilDate: string;
}

interface QuizState {
  quizzes: Quiz[];
  questions: Question[];
}

const initialState: QuizState = {
  quizzes: [],
  questions: [],
};


const normalizeQuestion = (q: any) => {
  let choices: string[] = [];

  if (Array.isArray(q.options)) {
    choices = q.options
      .filter((o: any) => o && typeof o.text === "string")
      .map((o: any) => o.text);
  } else if (Array.isArray(q.choices)) {
    choices = q.choices;
  }

  return {
    ...q,
    choices,
  };
};


const quizzesSlice = createSlice({
  name: "quizzes",
  initialState,
  reducers: {
    
    setQuizzes: (state, action: PayloadAction<Quiz[]>) => {
      state.quizzes = action.payload;
    },

    addQuiz: (state, action: PayloadAction<Quiz>) => {
      state.quizzes.push(action.payload);
    },

    updateQuizInState: (state, action: PayloadAction<Quiz>) => {
      state.quizzes = state.quizzes.map((q) =>
        q._id === action.payload._id ? action.payload : q
      );
    },

    deleteQuizInState: (state, action: PayloadAction<string>) => {
      state.quizzes = state.quizzes.filter((q) => q._id !== action.payload);
    },

    
    setQuestions: (state, action: PayloadAction<any[]>) => {
      state.questions = action.payload.map(normalizeQuestion);
    },

    addQuestion: (state, action: PayloadAction<any>) => {
      state.questions.push(normalizeQuestion(action.payload));
    },

    updateQuestionInState: (state, action: PayloadAction<any>) => {
      const updated = normalizeQuestion(action.payload);
      state.questions = state.questions.map((q) =>
        q._id === updated._id ? updated : q
      );
    },

    deleteQuestionInState: (state, action: PayloadAction<string>) => {
      state.questions = state.questions.filter((q) => q._id !== action.payload);
    },
  },
});

export const {
  setQuizzes,
  addQuiz,
  updateQuizInState,
  deleteQuizInState,
  setQuestions,
  addQuestion,
  updateQuestionInState,
  deleteQuestionInState,
} = quizzesSlice.actions;

export default quizzesSlice.reducer;
