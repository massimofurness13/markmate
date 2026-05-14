import { supabase } from "./supabase";
import {
  SchoolClass,
  Student,
  Assessment,
  StudentResult,
  ClassSummary,
} from "./types";

function toClass(row: any): SchoolClass {
  return {
    id: row.id,
    teacherId: row.teacher_id,
    name: row.name,
    yearGroup: row.year_group,
    subject: row.subject,
    createdAt: row.created_at,
  };
}

function toStudent(row: any): Student {
  return {
    id: row.id,
    classId: row.class_id,
    name: row.name,
    createdAt: row.created_at,
  };
}

function toAssessment(row: any): Assessment {
  return {
    id: row.id,
    classId: row.class_id,
    title: row.title,
    subject: row.subject,
    yearGroup: row.year_group,
    date: row.date,
    answerKey: row.answer_key,
    totalMarks: row.total_marks,
    classSummary: row.class_summary,
    createdAt: row.created_at,
  };
}

function toResult(row: any): StudentResult {
  return {
    id: row.id,
    assessmentId: row.assessment_id,
    studentId: row.student_id,
    studentNameDetected: row.student_name_detected,
    photoData: row.photo_data || "",
    score: row.score,
    totalMarks: row.total_marks,
    percentage: row.percentage,
    illegible: row.illegible,
    illegibleAreas: row.illegible_areas || [],
    feedback: row.feedback || [],
    strengths: row.strengths || [],
    areasToImprove: row.areas_to_improve || [],
    overallComment: row.overall_comment || "",
    challengeLevel: row.challenge_level,
    challengeComment: row.challenge_comment,
    effortIndicators: row.effort_indicators,
    nextSteps: row.next_steps,
    createdAt: row.created_at,
  };
}

export const store = {
  classes: {
    list: async (): Promise<SchoolClass[]> => {
      const { data } = await supabase
        .from("classes")
        .select("*")
        .order("created_at");
      return (data || []).map(toClass);
    },
    get: async (id: string): Promise<SchoolClass | undefined> => {
      const { data } = await supabase
        .from("classes")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      return data ? toClass(data) : undefined;
    },
    create: async (cls: {
      teacherId: string;
      name: string;
      yearGroup: number;
      subject: string;
    }): Promise<SchoolClass> => {
      const { data, error } = await supabase
        .from("classes")
        .insert({
          teacher_id: cls.teacherId,
          name: cls.name,
          year_group: cls.yearGroup,
          subject: cls.subject,
        })
        .select()
        .single();
      if (error) throw error;
      return toClass(data);
    },
    delete: async (id: string): Promise<void> => {
      await supabase.from("classes").delete().eq("id", id);
    },
  },

  students: {
    list: async (classId?: string): Promise<Student[]> => {
      let q = supabase.from("students").select("*").order("name");
      if (classId) q = q.eq("class_id", classId);
      const { data } = await q;
      return (data || []).map(toStudent);
    },
    get: async (id: string): Promise<Student | undefined> => {
      const { data } = await supabase
        .from("students")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      return data ? toStudent(data) : undefined;
    },
    create: async (student: {
      classId: string;
      name: string;
    }): Promise<Student> => {
      const { data, error } = await supabase
        .from("students")
        .insert({ class_id: student.classId, name: student.name })
        .select()
        .single();
      if (error) throw error;
      return toStudent(data);
    },
    bulkCreate: async (
      students: { classId: string; name: string }[]
    ): Promise<Student[]> => {
      const { data, error } = await supabase
        .from("students")
        .insert(students.map((s) => ({ class_id: s.classId, name: s.name })))
        .select();
      if (error) throw error;
      return (data || []).map(toStudent);
    },
    delete: async (id: string): Promise<void> => {
      await supabase.from("students").delete().eq("id", id);
    },
    findByName: async (
      classId: string,
      name: string
    ): Promise<Student | undefined> => {
      const students = await store.students.list(classId);
      const lower = name.toLowerCase().trim();
      return (
        students.find((s) => s.name.toLowerCase() === lower) ||
        students.find((s) => {
          const sLower = s.name.toLowerCase();
          return (
            sLower.includes(lower) ||
            lower.includes(sLower) ||
            levenshtein(sLower, lower) <= 2
          );
        })
      );
    },
  },

  assessments: {
    list: async (classId?: string): Promise<Assessment[]> => {
      let q = supabase
        .from("assessments")
        .select("*")
        .order("created_at", { ascending: false });
      if (classId) q = q.eq("class_id", classId);
      const { data } = await q;
      return (data || []).map(toAssessment);
    },
    get: async (id: string): Promise<Assessment | undefined> => {
      const { data } = await supabase
        .from("assessments")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      return data ? toAssessment(data) : undefined;
    },
    create: async (a: {
      classId: string;
      title: string;
      subject: string;
      yearGroup: number;
      date?: string;
      totalMarks: number;
      answerKey?: any;
    }): Promise<Assessment> => {
      const { data, error } = await supabase
        .from("assessments")
        .insert({
          class_id: a.classId,
          title: a.title,
          subject: a.subject,
          year_group: a.yearGroup,
          date: a.date || new Date().toISOString().slice(0, 10),
          total_marks: a.totalMarks,
          answer_key: a.answerKey,
        })
        .select()
        .single();
      if (error) throw error;
      return toAssessment(data);
    },
    update: async (
      id: string,
      updates: Partial<{
        title: string;
        classSummary: ClassSummary;
        totalMarks: number;
      }>
    ): Promise<void> => {
      const dbUpdates: Record<string, any> = {};
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.classSummary !== undefined)
        dbUpdates.class_summary = updates.classSummary;
      if (updates.totalMarks !== undefined)
        dbUpdates.total_marks = updates.totalMarks;
      await supabase.from("assessments").update(dbUpdates).eq("id", id);
    },
  },

  results: {
    list: async (assessmentId?: string): Promise<StudentResult[]> => {
      let q = supabase
        .from("student_results")
        .select("*")
        .order("created_at");
      if (assessmentId) q = q.eq("assessment_id", assessmentId);
      const { data } = await q;
      return (data || []).map(toResult);
    },
    forStudent: async (studentId: string): Promise<StudentResult[]> => {
      const { data } = await supabase
        .from("student_results")
        .select("*")
        .eq("student_id", studentId)
        .order("created_at");
      return (data || []).map(toResult);
    },
    create: async (
      r: Omit<StudentResult, "id" | "createdAt">
    ): Promise<StudentResult> => {
      const { data, error } = await supabase
        .from("student_results")
        .insert({
          assessment_id: r.assessmentId,
          student_id: r.studentId || null,
          student_name_detected: r.studentNameDetected,
          photo_data: r.photoData || null,
          score: r.score,
          total_marks: r.totalMarks,
          percentage: r.percentage,
          illegible: r.illegible,
          illegible_areas: r.illegibleAreas,
          feedback: r.feedback,
          strengths: r.strengths,
          areas_to_improve: r.areasToImprove,
          overall_comment: r.overallComment,
          challenge_level: r.challengeLevel,
          challenge_comment: r.challengeComment,
          effort_indicators: r.effortIndicators,
          next_steps: r.nextSteps,
        })
        .select()
        .single();
      if (error) throw error;
      return toResult(data);
    },
    update: async (
      id: string,
      updates: Partial<{
        score: number;
        totalMarks: number;
        percentage: number;
        feedback: any[];
        strengths: string[];
        areasToImprove: string[];
        overallComment: string;
      }>
    ): Promise<void> => {
      const dbUpdates: Record<string, any> = {};
      if (updates.score !== undefined) dbUpdates.score = updates.score;
      if (updates.totalMarks !== undefined)
        dbUpdates.total_marks = updates.totalMarks;
      if (updates.percentage !== undefined)
        dbUpdates.percentage = updates.percentage;
      if (updates.feedback !== undefined) dbUpdates.feedback = updates.feedback;
      if (updates.strengths !== undefined)
        dbUpdates.strengths = updates.strengths;
      if (updates.areasToImprove !== undefined)
        dbUpdates.areas_to_improve = updates.areasToImprove;
      if (updates.overallComment !== undefined)
        dbUpdates.overall_comment = updates.overallComment;
      await supabase.from("student_results").update(dbUpdates).eq("id", id);
    },
    bulkCreate: async (
      results: Omit<StudentResult, "id" | "createdAt">[]
    ): Promise<StudentResult[]> => {
      const { data, error } = await supabase
        .from("student_results")
        .insert(
          results.map((r) => ({
            assessment_id: r.assessmentId,
            student_id: r.studentId || null,
            student_name_detected: r.studentNameDetected,
            photo_data: r.photoData || null,
            score: r.score,
            total_marks: r.totalMarks,
            percentage: r.percentage,
            illegible: r.illegible,
            illegible_areas: r.illegibleAreas,
            feedback: r.feedback,
            strengths: r.strengths,
            areas_to_improve: r.areasToImprove,
            overall_comment: r.overallComment,
            challenge_level: r.challengeLevel,
            challenge_comment: r.challengeComment,
            effort_indicators: r.effortIndicators,
            next_steps: r.nextSteps,
          }))
        )
        .select();
      if (error) throw error;
      return (data || []).map(toResult);
    },
  },

  generateClassSummary: async (
    assessmentId: string
  ): Promise<ClassSummary | undefined> => {
    const results = await store.results.list(assessmentId);
    if (results.length === 0) return undefined;

    const scores = results.map((r) => r.percentage);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;

    const mistakeMap = new Map<
      string,
      { description: string; count: number; suggestion: string }
    >();
    for (const r of results) {
      for (const f of r.feedback) {
        if (!f.isCorrect && f.misconception) {
          const key = f.misconception;
          const existing = mistakeMap.get(key);
          if (existing) {
            existing.count++;
          } else {
            mistakeMap.set(key, {
              description: f.whatWentWrong || f.misconception,
              count: 1,
              suggestion: `Review ${f.misconception} with the class`,
            });
          }
        }
      }
    }

    const commonMistakes = Array.from(mistakeMap.entries())
      .map(([topic, data]) => ({
        topic,
        description: data.description,
        affectedStudents: data.count,
        suggestion: data.suggestion,
      }))
      .sort((a, b) => b.affectedStudents - a.affectedStudents);

    const ranges = ["0-20%", "21-40%", "41-60%", "61-80%", "81-100%"];
    const distribution = ranges.map((range) => {
      const [min, max] = range.replace("%", "").split("-").map(Number);
      return {
        range,
        count: scores.filter((s) => s >= min && s <= max).length,
      };
    });

    return {
      averageScore:
        results.reduce((a, r) => a + r.score, 0) / results.length,
      averagePercentage: Math.round(avg),
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      commonMistakes,
      topicsToReteach: commonMistakes
        .filter((m) => m.affectedStudents >= results.length * 0.3)
        .map((m) => m.topic),
      overallAssessment:
        avg >= 80
          ? "The class performed well overall."
          : avg >= 60
            ? "Mixed results — some topics need revisiting."
            : "Significant gaps identified — consider reteaching core concepts.",
      scoreDistribution: distribution,
    };
  },
};

function levenshtein(a: string, b: string): number {
  const m = a.length,
    n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}
