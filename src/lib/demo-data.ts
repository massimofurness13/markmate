import {
  SchoolClass,
  Student,
  Assessment,
  StudentResult,
  QuestionFeedback,
} from "./types";
import { store } from "./store";

const STUDENT_NAMES = [
  "Olivia Parker",
  "Jack Smith",
  "Amara Johnson",
  "Ethan Brown",
  "Sophie Williams",
  "Leo Davis",
  "Mia Thompson",
  "Noah Wilson",
];

const additionQuestions: QuestionFeedback[] = [
  { questionNumber: 1, questionText: "34 + 23 = ?", studentAnswer: "", correctAnswer: "57", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
  { questionNumber: 2, questionText: "45 + 38 = ?", studentAnswer: "", correctAnswer: "83", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
  { questionNumber: 3, questionText: "67 + 58 = ?", studentAnswer: "", correctAnswer: "125", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
  { questionNumber: 4, questionText: "156 + 148 = ?", studentAnswer: "", correctAnswer: "304", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
  { questionNumber: 5, questionText: "29 + 43 = ?", studentAnswer: "", correctAnswer: "72", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
  { questionNumber: 6, questionText: "89 + 67 = ?", studentAnswer: "", correctAnswer: "156", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
  { questionNumber: 7, questionText: "£1.50 + £0.85 = ?", studentAnswer: "", correctAnswer: "£2.35", isCorrect: true, marksAwarded: 2, marksAvailable: 2 },
  { questionNumber: 8, questionText: "278 + 185 = ?", studentAnswer: "", correctAnswer: "463", isCorrect: true, marksAwarded: 2, marksAvailable: 2 },
];

const studentProfiles: {
  name: string;
  score1: number;
  mistakes1: Partial<QuestionFeedback>[];
  strengths1: string[];
  improve1: string[];
  comment1: string;
  score2: number;
  mistakes2: Partial<QuestionFeedback>[];
  strengths2: string[];
  improve2: string[];
  comment2: string;
}[] = [
  {
    name: "Olivia Parker",
    score1: 9, mistakes1: [
      { questionNumber: 8, studentAnswer: "453", correctAnswer: "463", isCorrect: false, marksAwarded: 1, misconception: "Column addition carrying error", whatWentWrong: "Olivia wrote 278 + 185. She added 8+5=13, carried the 1, then wrote 7+8=15 but forgot to add the carried 1, getting 453 instead of 463." },
    ],
    strengths1: ["Confident with two-digit addition", "Good number formation", "Shows working clearly"],
    improve1: ["Carrying across columns in three-digit addition"],
    comment1: "Great effort Olivia! You're really confident with simpler additions. Just be careful to add your carried digits — try circling them so you don't forget.",
    score2: 8, mistakes2: [
      { questionNumber: 5, studentAnswer: "43", correctAnswer: "34", isCorrect: false, marksAwarded: 0, misconception: "Subtraction direction error", whatWentWrong: "Olivia subtracted the smaller digit from the larger in each column instead of subtracting the bottom from the top." },
      { questionNumber: 7, studentAnswer: "£1.45", correctAnswer: "£1.55", isCorrect: false, marksAwarded: 1, misconception: "Borrowing with money", whatWentWrong: "Olivia made an error when borrowing across the decimal point." },
    ],
    strengths2: ["Clear working shown", "Good with simple subtraction"],
    improve2: ["Subtraction direction", "Borrowing across decimal points with money"],
    comment2: "Good work Olivia. Remember: always subtract the bottom number from the top.",
  },
  {
    name: "Jack Smith",
    score1: 7, mistakes1: [
      { questionNumber: 3, studentAnswer: "115", correctAnswer: "125", isCorrect: false, marksAwarded: 0, misconception: "Place value error in tens column", whatWentWrong: "Jack forgot the carried 1 in the tens column." },
      { questionNumber: 7, studentAnswer: "£2.25", correctAnswer: "£2.35", isCorrect: false, marksAwarded: 1, misconception: "Adding money — pence error", whatWentWrong: "Jack lost 10p somewhere in the pence calculation." },
      { questionNumber: 8, studentAnswer: "363", correctAnswer: "463", isCorrect: false, marksAwarded: 0, misconception: "Hundreds column addition error", whatWentWrong: "Jack forgot to carry from the tens to hundreds column." },
    ],
    strengths1: ["Understands the column method", "Neat presentation"],
    improve1: ["Remembering to carry in multiple columns", "Checking answers by estimating first"],
    comment1: "Good effort Jack. You understand the method well but keep losing marks by forgetting carried digits.",
    score2: 8, mistakes2: [
      { questionNumber: 6, studentAnswer: "231", correctAnswer: "213", isCorrect: false, marksAwarded: 0, misconception: "Digit reversal in answer", whatWentWrong: "Jack reversed the tens and ones digits when writing his answer." },
      { questionNumber: 8, studentAnswer: "122", correctAnswer: "132", isCorrect: false, marksAwarded: 1, misconception: "Borrowing error in subtraction", whatWentWrong: "Jack made a borrowing error in the tens column." },
    ],
    strengths2: ["Improving on carrying", "Good estimation skills developing"],
    improve2: ["Check digit order when writing answers", "Practice borrowing in subtraction"],
    comment2: "Improving nicely Jack! Watch out for swapping digits when you write your answers.",
  },
  {
    name: "Amara Johnson",
    score1: 10, mistakes1: [],
    strengths1: ["Perfect score", "Excellent column addition", "Clear working with carried digits shown"],
    improve1: ["Challenge: try some four-digit addition problems"],
    comment1: "Outstanding work Amara! Full marks — every calculation is correct and beautifully presented.",
    score2: 9, mistakes2: [
      { questionNumber: 8, studentAnswer: "122", correctAnswer: "132", isCorrect: false, marksAwarded: 1, misconception: "Borrowing error", whatWentWrong: "Amara made a small error when borrowing across two columns." },
    ],
    strengths2: ["Still very strong across all areas", "Excellent mental arithmetic"],
    improve2: ["Borrowing across multiple columns"],
    comment2: "Brilliant work again Amara. Just one small slip on the last question.",
  },
  {
    name: "Ethan Brown",
    score1: 4, mistakes1: [
      { questionNumber: 2, studentAnswer: "73", correctAnswer: "83", isCorrect: false, marksAwarded: 0, misconception: "Adding tens incorrectly", whatWentWrong: "Ethan forgot to add the carried 1 in the tens column." },
      { questionNumber: 3, studentAnswer: "1115", correctAnswer: "125", isCorrect: false, marksAwarded: 0, misconception: "Place value misunderstanding", whatWentWrong: "Ethan wrote partial sums separately instead of combining place values." },
      { questionNumber: 4, studentAnswer: "217", correctAnswer: "304", isCorrect: false, marksAwarded: 0, misconception: "No carrying applied", whatWentWrong: "Ethan added each column without carrying." },
      { questionNumber: 6, studentAnswer: "no answer", correctAnswer: "156", isCorrect: false, marksAwarded: 0, misconception: "Left blank — lacks confidence", whatWentWrong: "Left blank." },
      { questionNumber: 7, studentAnswer: "£1.35", correctAnswer: "£2.35", isCorrect: false, marksAwarded: 0, misconception: "Money — missed the pound", whatWentWrong: "Ethan forgot that 150+85=235, meaning £2.35." },
      { questionNumber: 8, studentAnswer: "353", correctAnswer: "463", isCorrect: false, marksAwarded: 0, misconception: "Multiple carrying errors", whatWentWrong: "Multiple carrying errors." },
    ],
    strengths1: ["Can add single digits correctly", "Attempts all questions (mostly)"],
    improve1: ["Place value understanding", "The carrying procedure"],
    comment1: "Well done for trying Ethan. We need to practise the carrying procedure together.",
    score2: 5, mistakes2: [
      { questionNumber: 3, studentAnswer: "45", correctAnswer: "34", isCorrect: false, marksAwarded: 0, misconception: "Subtraction direction error", whatWentWrong: "Subtracted smaller from larger in each column." },
      { questionNumber: 5, studentAnswer: "no answer", correctAnswer: "34", isCorrect: false, marksAwarded: 0, misconception: "Left blank", whatWentWrong: "Didn't attempt." },
      { questionNumber: 6, studentAnswer: "327", correctAnswer: "213", isCorrect: false, marksAwarded: 0, misconception: "Added instead of subtracted", whatWentWrong: "Added instead of subtracting." },
      { questionNumber: 7, studentAnswer: "£2.45", correctAnswer: "£1.55", isCorrect: false, marksAwarded: 0, misconception: "Added instead of subtracted money", whatWentWrong: "Added the amounts instead of finding the difference." },
      { questionNumber: 8, studentAnswer: "244", correctAnswer: "132", isCorrect: false, marksAwarded: 0, misconception: "Operation confusion", whatWentWrong: "May have added instead of subtracted." },
    ],
    strengths2: ["Improving — scored 1 more than last test", "Attempted more questions"],
    improve2: ["Read the operation sign carefully", "Subtraction method with borrowing"],
    comment2: "You're improving Ethan! Up from 4 to 5 marks. Check whether each question asks you to add or subtract.",
  },
  {
    name: "Sophie Williams",
    score1: 8, mistakes1: [
      { questionNumber: 7, studentAnswer: "£2.25", correctAnswer: "£2.35", isCorrect: false, marksAwarded: 1, misconception: "Adding pence — lost 10p", whatWentWrong: "Lost 10p in the pence calculation." },
      { questionNumber: 8, studentAnswer: "453", correctAnswer: "463", isCorrect: false, marksAwarded: 1, misconception: "Column addition carrying error", whatWentWrong: "Forgot to add carried digit in tens column." },
    ],
    strengths1: ["Strong mental arithmetic", "Attempts all questions confidently"],
    improve1: ["Carrying in three-digit addition", "Money problems"],
    comment1: "Really good work Sophie! Very close to full marks.",
    score2: 9, mistakes2: [
      { questionNumber: 8, studentAnswer: "142", correctAnswer: "132", isCorrect: false, marksAwarded: 1, misconception: "Small calculation error", whatWentWrong: "Minor arithmetic slip in the ones column." },
    ],
    strengths2: ["Much improved money skills", "Carrying now consistent"],
    improve2: ["Double-check subtraction borrowing"],
    comment2: "Excellent improvement Sophie! Nearly perfect.",
  },
  {
    name: "Leo Davis",
    score1: 6, mistakes1: [
      { questionNumber: 4, studentAnswer: "294", correctAnswer: "304", isCorrect: false, marksAwarded: 0, misconception: "Carrying across hundreds boundary", whatWentWrong: "Forgot to carry to hundreds column." },
      { questionNumber: 6, studentAnswer: "146", correctAnswer: "156", isCorrect: false, marksAwarded: 0, misconception: "Tens column error", whatWentWrong: "Error in tens column." },
      { questionNumber: 7, studentAnswer: "£2.15", correctAnswer: "£2.35", isCorrect: false, marksAwarded: 0, misconception: "Money — pence calculation wrong", whatWentWrong: "Calculated 50+85 as 115p instead of 135p." },
      { questionNumber: 8, studentAnswer: "443", correctAnswer: "463", isCorrect: false, marksAwarded: 0, misconception: "Tens column carrying error", whatWentWrong: "Error in tens: wrote 4 instead of 6." },
    ],
    strengths1: ["Good with simpler additions", "Always shows working"],
    improve1: ["Carrying — especially in the tens column", "Money problems"],
    comment1: "Good effort Leo! Most mistakes are in the carrying.",
    score2: 7, mistakes2: [
      { questionNumber: 5, studentAnswer: "44", correctAnswer: "34", isCorrect: false, marksAwarded: 0, misconception: "Subtraction direction error", whatWentWrong: "Subtracted smaller from larger instead of top minus bottom." },
      { questionNumber: 7, studentAnswer: "£1.45", correctAnswer: "£1.55", isCorrect: false, marksAwarded: 0, misconception: "Money borrowing error", whatWentWrong: "Struggled with subtracting pence from pounds." },
      { questionNumber: 8, studentAnswer: "142", correctAnswer: "132", isCorrect: false, marksAwarded: 1, misconception: "Borrowing slip", whatWentWrong: "Minor error in tens column when borrowing." },
    ],
    strengths2: ["Carrying has improved", "More confident with bigger numbers"],
    improve2: ["Subtraction direction", "Money subtraction with borrowing"],
    comment2: "Improving Leo! Your addition carrying is much better now.",
  },
  {
    name: "Mia Thompson",
    score1: 10, mistakes1: [],
    strengths1: ["Full marks", "Excellent mathematical reasoning", "Uses estimation to check"],
    improve1: ["Try extension problems"],
    comment1: "Perfect score Mia! Your working is exceptionally clear. Brilliant!",
    score2: 10, mistakes2: [],
    strengths2: ["Another full marks", "Consistently excellent"],
    improve2: ["Extension: try four-digit subtraction and word problems"],
    comment2: "Two perfect scores in a row Mia — outstanding!",
  },
  {
    name: "Noah Wilson",
    score1: 5, mistakes1: [
      { questionNumber: 3, studentAnswer: "115", correctAnswer: "125", isCorrect: false, marksAwarded: 0, misconception: "Carrying error", whatWentWrong: "Forgot to carry from the ones column." },
      { questionNumber: 4, studentAnswer: "204", correctAnswer: "304", isCorrect: false, marksAwarded: 0, misconception: "Hundreds carrying — wrote wrong digit", whatWentWrong: "Miscounted 1+1+1 as 2 instead of 3." },
      { questionNumber: 6, studentAnswer: "no answer", correctAnswer: "156", isCorrect: false, marksAwarded: 0, misconception: "Left blank — ran out of time", whatWentWrong: "Left blank." },
      { questionNumber: 7, studentAnswer: "£3.15", correctAnswer: "£2.35", isCorrect: false, marksAwarded: 0, misconception: "Money — added pounds twice", whatWentWrong: "Added the pound from 150p separately." },
      { questionNumber: 8, studentAnswer: "no answer", correctAnswer: "463", isCorrect: false, marksAwarded: 0, misconception: "Left blank — ran out of time", whatWentWrong: "Not attempted." },
    ],
    strengths1: ["Gets simpler additions right", "Understands place value for two digits"],
    improve1: ["Speed", "Carrying procedure", "Money problems"],
    comment1: "You've got the right idea Noah, but work a bit faster so you can finish all questions.",
    score2: 6, mistakes2: [
      { questionNumber: 4, studentAnswer: "55", correctAnswer: "45", isCorrect: false, marksAwarded: 0, misconception: "Subtraction direction error", whatWentWrong: "Subtracted smaller from larger." },
      { questionNumber: 6, studentAnswer: "327", correctAnswer: "213", isCorrect: false, marksAwarded: 0, misconception: "Added instead of subtracted", whatWentWrong: "Added the numbers instead of subtracting." },
      { questionNumber: 7, studentAnswer: "£2.45", correctAnswer: "£1.55", isCorrect: false, marksAwarded: 0, misconception: "Added money instead of subtracting", whatWentWrong: "Added the prices instead of finding the change." },
      { questionNumber: 8, studentAnswer: "no answer", correctAnswer: "132", isCorrect: false, marksAwarded: 0, misconception: "Left blank", whatWentWrong: "Ran out of time again." },
    ],
    strengths2: ["Completed more questions than last time", "Simple subtractions correct"],
    improve2: ["Read operation signs carefully", "Time management"],
    comment2: "You finished more questions this time Noah — well done! Check whether it's add or subtract before you start.",
  },
];

export async function seedDemoData(teacherId: string) {
  const existing = await store.classes.list();
  if (existing.length > 0) return;

  const cls = await store.classes.create({
    teacherId,
    name: "3F Maths",
    yearGroup: 3,
    subject: "Maths",
  });

  const students = await store.students.bulkCreate(
    STUDENT_NAMES.map((name) => ({ classId: cls.id, name }))
  );
  const studentMap = new Map(students.map((s) => [s.name, s]));

  const assessment1 = await store.assessments.create({
    classId: cls.id,
    title: "Addition Test — Week 5",
    subject: "Maths",
    yearGroup: 3,
    totalMarks: 10,
    date: "2026-04-28",
  });

  const assessment2 = await store.assessments.create({
    classId: cls.id,
    title: "Subtraction Test — Week 7",
    subject: "Maths",
    yearGroup: 3,
    totalMarks: 10,
    date: "2026-05-09",
  });

  const subtractionQuestions: QuestionFeedback[] = [
    { questionNumber: 1, questionText: "56 − 33 = ?", studentAnswer: "", correctAnswer: "23", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
    { questionNumber: 2, questionText: "78 − 43 = ?", studentAnswer: "", correctAnswer: "35", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
    { questionNumber: 3, questionText: "82 − 48 = ?", studentAnswer: "", correctAnswer: "34", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
    { questionNumber: 4, questionText: "93 − 48 = ?", studentAnswer: "", correctAnswer: "45", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
    { questionNumber: 5, questionText: "78 − 44 = ?", studentAnswer: "", correctAnswer: "34", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
    { questionNumber: 6, questionText: "450 − 237 = ?", studentAnswer: "", correctAnswer: "213", isCorrect: true, marksAwarded: 1, marksAvailable: 1 },
    { questionNumber: 7, questionText: "£2.00 − £0.45 = ?", studentAnswer: "", correctAnswer: "£1.55", isCorrect: true, marksAwarded: 2, marksAvailable: 2 },
    { questionNumber: 8, questionText: "500 − 368 = ?", studentAnswer: "", correctAnswer: "132", isCorrect: true, marksAwarded: 2, marksAvailable: 2 },
  ];

  const results1 = studentProfiles.map((p) => {
    const feedback = additionQuestions.map((q) => {
      const mistake = p.mistakes1.find((m) => m.questionNumber === q.questionNumber);
      if (mistake) return { ...q, ...mistake, isCorrect: false } as QuestionFeedback;
      return { ...q, studentAnswer: q.correctAnswer, isCorrect: true };
    });
    return {
      assessmentId: assessment1.id,
      studentId: studentMap.get(p.name)?.id,
      studentNameDetected: p.name,
      photoData: "",
      score: p.score1,
      totalMarks: 10,
      percentage: p.score1 * 10,
      illegible: false,
      illegibleAreas: [] as string[],
      feedback,
      strengths: p.strengths1,
      areasToImprove: p.improve1,
      overallComment: p.comment1,
    };
  });
  await store.results.bulkCreate(results1);

  const results2 = studentProfiles.map((p) => {
    const feedback = subtractionQuestions.map((q) => {
      const mistake = p.mistakes2.find((m) => m.questionNumber === q.questionNumber);
      if (mistake) return { ...q, ...mistake, isCorrect: false } as QuestionFeedback;
      return { ...q, studentAnswer: q.correctAnswer, isCorrect: true };
    });
    return {
      assessmentId: assessment2.id,
      studentId: studentMap.get(p.name)?.id,
      studentNameDetected: p.name,
      photoData: "",
      score: p.score2,
      totalMarks: 10,
      percentage: p.score2 * 10,
      illegible: false,
      illegibleAreas: [] as string[],
      feedback,
      strengths: p.strengths2,
      areasToImprove: p.improve2,
      overallComment: p.comment2,
    };
  });
  await store.results.bulkCreate(results2);

  const summary1 = await store.generateClassSummary(assessment1.id);
  if (summary1) await store.assessments.update(assessment1.id, { classSummary: summary1 });
  const summary2 = await store.generateClassSummary(assessment2.id);
  if (summary2) await store.assessments.update(assessment2.id, { classSummary: summary2 });
}
