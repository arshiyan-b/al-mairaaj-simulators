import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, RotateCcw, Trophy } from "lucide-react";
import { QUIZ_QUESTIONS } from "./data";

export default function QuizMode({ level }) {
  const questions = QUIZ_QUESTIONS[level] || QUIZ_QUESTIONS["o-level"];
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  }, [level]);

  const q = questions[index];

  const choose = (i) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (index < questions.length - 1) {
      setIndex((i) => i + 1);
      setPicked(null);
    } else {
      setFinished(true);
    }
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="w-full rounded-2xl bg-black/20 p-6 text-center">
        <Trophy className="mx-auto mb-3 h-8 w-8 text-marigold" />
        <h3 className="mb-1 text-lg font-bold text-mist">
          {score} / {questions.length}
        </h3>
        <p className="mb-4 text-sm text-haze">
          {score === questions.length
            ? "Perfect score!"
            : score >= questions.length * 0.6
            ? "Good work - review the ones you missed."
            : "Try Learn mode, then come back for another attempt."}
        </p>
        <button
          onClick={restart}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-marigold px-3 py-2.5 text-sm font-medium text-[#0b2b2a] transition-colors hover:bg-[#ffc963]"
        >
          <RotateCcw className="h-4 w-4" /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl bg-black/20 p-5">
      <div className="mb-3 flex items-center justify-between text-xs text-[#7fdccf]">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <span>{level === "a-level" ? "A Level" : "O Level"}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
          <h3 className="mb-3 text-sm font-semibold leading-snug text-mist">{q.question}</h3>

          <div className="mb-3 space-y-2">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.correct;
              const isPicked = i === picked;
              let style = "border-white/10 text-mist hover:border-white/40";
              if (picked !== null) {
                if (isCorrect) style = "border-[#58c7ba] bg-[#58c7ba]/15 text-mist";
                else if (isPicked) style = "border-coral bg-coral/15 text-mist";
                else style = "border-white/10 text-haze";
              }
              return (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  disabled={picked !== null}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${style}`}
                >
                  {opt}
                  {picked !== null && isCorrect && <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[#7fdccf]" />}
                  {picked !== null && isPicked && !isCorrect && <XCircle className="h-4 w-4 flex-shrink-0 text-coral" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-3 text-sm leading-relaxed text-haze"
            >
              {q.explanation}
            </motion.p>
          )}
        </motion.div>
      </AnimatePresence>

      <button
        onClick={next}
        disabled={picked === null}
        className="w-full rounded-lg bg-marigold px-3 py-2.5 text-sm font-medium text-[#0b2b2a] transition-colors hover:bg-[#ffc963] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {index < questions.length - 1 ? "Next Question" : "See Results"}
      </button>
    </div>
  );
}
