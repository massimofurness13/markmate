export interface Teacher {
  id: string;
  name: string;
  email: string;
  school?: string;
  tier: "free" | "pro" | "school";
  createdAt: string;
}

export interface SchoolClass {
  id: string;
  teacherId: string;
  name: string;
  yearGroup: number;
  subject: string;
  createdAt: string;
}

export interface Student {
  id: string;
  classId: string;
  name: string;
  createdAt: string;
}

export interface Assessment {
  id: string;
  classId: string;
  title: string;
  subject: string;
  yearGroup: number;
  date: string;
  answerKey?: AnswerKey;
  totalMarks: number;
  classSummary?: ClassSummary;
  createdAt: string;
}

export interface AnswerKey {
  questions: {
    number: number;
    correctAnswer: string;
    marks: number;
    topic?: string;
  }[];
}

export interface EffortIndicators {
  workingOutShown: boolean;
  presentationQuality: "neat" | "average" | "messy";
  effortComment: string;
}

export interface StudentResult {
  id: string;
  assessmentId: string;
  studentId?: string;
  studentNameDetected: string;
  photoData: string;
  score: number;
  totalMarks: number;
  percentage: number;
  illegible: boolean;
  illegibleAreas?: string[];
  feedback: QuestionFeedback[];
  strengths: string[];
  areasToImprove: string[];
  overallComment: string;
  challengeLevel?: "too_easy" | "appropriate" | "too_hard";
  challengeComment?: string;
  effortIndicators?: EffortIndicators;
  nextSteps?: string[];
  createdAt: string;
}

export interface QuestionFeedback {
  questionNumber: number;
  questionText?: string;
  topic?: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  marksAwarded: number;
  marksAvailable: number;
  misconception?: string;
  whatWentWrong?: string;
  confidence?: number;
}

export interface ClassSummary {
  averageScore: number;
  averagePercentage: number;
  highestScore: number;
  lowestScore: number;
  commonMistakes: {
    topic: string;
    description: string;
    affectedStudents: number;
    suggestion: string;
  }[];
  topicsToReteach: string[];
  overallAssessment: string;
  scoreDistribution: { range: string; count: number }[];
}

export interface MarkingRequest {
  photos: string[];
  classId: string;
  assessmentTitle: string;
  subject: string;
  yearGroup: number;
  answerKey?: AnswerKey;
  answerKeyPhoto?: string;
}

export interface AIMarkingResponse {
  studentNameDetected: string;
  score: number;
  totalMarks: number;
  illegible: boolean;
  illegibleAreas: string[];
  feedback: QuestionFeedback[];
  strengths: string[];
  areasToImprove: string[];
  overallComment: string;
  challengeLevel?: "too_easy" | "appropriate" | "too_hard";
  challengeComment?: string;
  effortIndicators?: EffortIndicators;
  nextSteps?: string[];
}
