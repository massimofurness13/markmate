"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { store } from "@/lib/store";
import { SchoolClass, Student } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Users, ChevronRight, Trash2, ArrowLeft } from "lucide-react";

export default function ClassesPage() {
  const { user } = useAuth();
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [studentCounts, setStudentCounts] = useState<Map<string, number>>(
    new Map()
  );
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [yearGroup, setYearGroup] = useState("3");
  const [subject, setSubject] = useState("Maths");

  const loadData = async () => {
    const [cls, allStudents] = await Promise.all([
      store.classes.list(),
      store.students.list(),
    ]);
    setClasses(cls);
    const counts = new Map<string, number>();
    for (const s of allStudents) {
      counts.set(s.classId, (counts.get(s.classId) || 0) + 1);
    }
    setStudentCounts(counts);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async () => {
    if (!name.trim() || !user) return;
    await store.classes.create({
      teacherId: user.id,
      name: name.trim(),
      yearGroup: parseInt(yearGroup),
      subject,
    });
    await loadData();
    setName("");
    setOpen(false);
  };

  const handleDelete = async (id: string) => {
    await store.classes.delete(id);
    await loadData();
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">My Classes</h1>
          <p className="text-sm text-gray-500">
            Manage your classes and students
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700"
              />
            }
          >
            <Plus className="h-4 w-4 mr-1" /> New
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Create Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>Class Name</Label>
                <Input
                  placeholder="e.g. 3M, Year 4 Blue"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <Label>Year Group</Label>
                <Select
                  value={yearGroup}
                  onValueChange={(v) => v && setYearGroup(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["R", "1", "2", "3", "4", "5", "6"].map((y) => (
                      <SelectItem key={y} value={y === "R" ? "0" : y}>
                        {y === "R" ? "Reception" : `Year ${y}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Subject</Label>
                <Select
                  value={subject}
                  onValueChange={(v) => v && setSubject(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Maths", "English", "Science", "Reading", "SPaG"].map(
                      (s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={handleCreate}
                disabled={!name.trim()}
              >
                Create Class
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {classes.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-medium text-gray-700 mb-1">No classes yet</h3>
          <p className="text-sm text-gray-500">
            Create a class to start managing your students
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {classes.map((cls) => {
            const studentCount = studentCounts.get(cls.id) || 0;
            return (
              <Card
                key={cls.id}
                className="p-3 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3">
                  <Link
                    href={`/classes/${cls.id}`}
                    className="flex-1 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                      <span className="text-sm font-bold text-emerald-700">
                        Y{cls.yearGroup}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{cls.name}</p>
                      <p className="text-xs text-gray-500">
                        {cls.subject} · {studentCount} student
                        {studentCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                  <button
                    onClick={() => handleDelete(cls.id)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
