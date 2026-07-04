import React, { useState } from "react";
import { 
  Play, 
  CheckCircle2, 
  Award, 
  BookOpen, 
  Star, 
  Clock, 
  Bookmark, 
  ChevronRight, 
  Compass, 
  ListOrdered 
} from "lucide-react";
import { Course, Lesson } from "../types";

interface CoursesModuleProps {
  courses: Course[];
  onToggleEnroll: (id: string) => void;
  onCompleteLesson: (courseId: string, lessonId: string) => void;
}

export default function CoursesModule({ courses, onToggleEnroll, onCompleteLesson }: CoursesModuleProps) {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");

  const categories = ["all", "Computer Science", "Physics", "Chemistry", "Mathematics"];

  const filteredCourses = categoryFilter === "all" 
    ? courses 
    : courses.filter(c => c.category === categoryFilter);

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    if (course.lessons.length > 0) {
      setActiveLesson(course.lessons[0]);
    }
  };

  const handleLessonCheck = (courseId: string, lessonId: string) => {
    onCompleteLesson(courseId, lessonId);
    // Refresh local selected state
    if (selectedCourse) {
      const updatedLessons = selectedCourse.lessons.map(l => 
        l.id === lessonId ? { ...l, completed: true } : l
      );
      setSelectedCourse({ ...selectedCourse, lessons: updatedLessons });
    }
  };

  return (
    <div id="courses-workspace" className="space-y-6">
      
      {selectedCourse ? (
        /* Course Lesson Player layout */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Lecture Stage & Video Screen */}
          <div className="lg:col-span-2 space-y-4">
            <button 
              onClick={() => { setSelectedCourse(null); setActiveLesson(null); }}
              className="text-xs text-slate-400 hover:text-slate-200 font-semibold"
            >
              ← Back to Catalog
            </button>

            {/* Video Canvas Mockup */}
            <div className="relative aspect-video rounded-2xl bg-slate-950 border border-white/5 overflow-hidden flex items-center justify-center p-3 shadow-inner">
              <div className="absolute inset-0 bg-slate-950/40 z-10" />
              <div className="text-center z-20 space-y-3.5">
                <Play className="w-12 h-12 text-indigo-400 mx-auto bg-indigo-500/15 p-3 rounded-full border border-indigo-500/20 animate-pulse" />
                <div>
                  <h4 className="text-sm font-bold text-slate-200 font-sans">{activeLesson?.title}</h4>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">Streaming: {activeLesson?.duration} • High-Definition Stream</p>
                </div>
              </div>
            </div>

            {/* Course info description */}
            <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md">
              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono uppercase font-semibold">{selectedCourse.category}</span>
              <h2 className="text-base font-bold text-slate-100 mt-2 font-sans">{selectedCourse.title}</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed font-sans">{selectedCourse.description}</p>
            </div>
          </div>

          {/* Lessons List Checklist */}
          <div className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md flex flex-col justify-between h-[450px]">
            <div>
              <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5 font-sans">
                <ListOrdered className="w-4.5 h-4.5 text-indigo-400" />
                Lesson Sequence Checklist
              </h3>
              
              <div className="space-y-2.5 overflow-y-auto max-h-[300px] pr-1">
                {selectedCourse.lessons.map((lesson) => (
                  <div 
                    key={lesson.id}
                    onClick={() => setActiveLesson(lesson)}
                    className={`p-3 rounded-xl border flex justify-between items-center transition-all cursor-pointer font-sans ${
                      activeLesson?.id === lesson.id 
                        ? "border-indigo-500 bg-indigo-500/10" 
                        : "border-white/5 bg-[#05060b]/40 hover:border-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Play className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-300 truncate">{lesson.title}</span>
                    </div>
                    
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleLessonCheck(selectedCourse.id, lesson.id); }}
                      disabled={lesson.completed}
                      className={`p-1 rounded cursor-pointer ${
                        lesson.completed ? "text-emerald-400" : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Cert progress */}
            <div className="border-t border-white/5 pt-4 mt-4 font-sans text-xs">
              <div className="flex justify-between text-slate-400 mb-1.5 text-[10px]">
                <span>Course Completion Progress</span>
                <span>{selectedCourse.progress}%</span>
              </div>
              <div className="w-full bg-[#05060b] h-1 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full" style={{ width: `${selectedCourse.progress}%` }} />
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* Standard Catalog browse grid */
        <div className="space-y-6 font-sans">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-base font-bold text-white font-sans">Academic Pathways Index</h2>
              <p className="text-xs text-slate-400">Enroll and track specialized study pathways dynamically synced with your calendar.</p>
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap gap-1 bg-[#05060b] p-1 rounded-xl border border-white/5 font-sans text-[10px]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg capitalize font-semibold transition-all cursor-pointer ${
                    categoryFilter === cat ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {cat === "all" ? "All Subjects" : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div key={course.id} className="p-5 rounded-2xl border border-white/5 bg-sleek-card/30 sleek-glass shadow-md flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono uppercase font-semibold">{course.category}</span>
                    <div className="flex items-center gap-1 font-mono text-[10px] text-yellow-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-yellow-500" />
                      {course.rating}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-200">{course.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{course.description}</p>
                  </div>

                  <div className="flex gap-4 font-mono text-[10px] text-slate-500 pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {course.duration}</span>
                    <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {course.lessons.length} lessons</span>
                  </div>
                </div>

                <div className="mt-6 flex gap-2">
                  {course.enrolled ? (
                    <>
                      <button 
                        onClick={() => handleSelectCourse(course)}
                        className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-md shadow-indigo-600/10 cursor-pointer font-sans"
                      >
                        Continue Learning
                      </button>
                      <button 
                        onClick={() => onToggleEnroll(course.id)}
                        className="p-2 border border-white/5 bg-[#05060b] text-slate-400 hover:text-red-400 rounded-xl cursor-pointer"
                        title="Unenroll"
                      >
                        ✕
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => onToggleEnroll(course.id)}
                      className="w-full py-2 bg-[#05060b] hover:bg-[#0a0d16] border border-white/5 text-slate-200 font-semibold rounded-xl text-xs transition-all cursor-pointer font-sans"
                    >
                      Enroll Pathway
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
