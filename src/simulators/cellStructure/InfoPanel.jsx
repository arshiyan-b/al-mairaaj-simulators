import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lightbulb, AlertTriangle, ArrowDown } from "lucide-react";

export default function InfoPanel({ organelle, level, onClose }) {
  if (!organelle) return null;

  const levelText = level === "a-level" ? organelle.aLevel : organelle.oLevel;

  return (
    <AnimatePresence>
      <motion.div
        key={organelle.id}
        className="w-full rounded-2xl bg-black/20 p-5"
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-3.5 w-3.5 flex-shrink-0 rounded-full" style={{ backgroundColor: organelle.color }} />
            <h2 className="text-lg font-bold leading-tight text-mist">{organelle.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 text-haze transition hover:rotate-90 hover:text-mist"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <span
          className="mb-4 inline-block rounded-full px-2.5 py-0.5 text-xs tracking-wide"
          style={{ backgroundColor: organelle.color + "22", color: organelle.color }}
        >
          {level === "a-level" ? "A Level" : "O Level"}
        </span>

        <p className="mb-4 text-sm leading-relaxed text-mist">{levelText}</p>

        <div className="mb-4 space-y-3 border-t border-white/10 pt-4">
          <div>
            <div className="mb-1 text-xs text-haze">Structure</div>
            <p className="text-sm leading-relaxed text-mist">{organelle.structure}</p>
          </div>
          <div>
            <div className="mb-1 text-xs text-haze">Function</div>
            <p className="text-sm leading-relaxed text-mist">{organelle.function}</p>
          </div>
        </div>

        <div className="mb-4 rounded-xl bg-[#58c7ba]/10 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs text-[#7fdccf]">
            <ArrowDown className="h-3 w-3" /> Why the structure suits the function
          </div>
          <p className="text-sm leading-relaxed text-mist">{organelle.whyStructureFunction}</p>
        </div>

        <div className="mb-3 flex items-start gap-2 rounded-xl bg-marigold/10 p-3">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-marigold" />
          <div>
            <div className="mb-0.5 text-xs text-marigold">Exam tip</div>
            <p className="text-sm leading-relaxed text-mist">{organelle.examTip}</p>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-coral/10 p-3">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-coral" />
          <div>
            <div className="mb-0.5 text-xs text-coral">Common mistake</div>
            <p className="text-sm leading-relaxed text-mist">{organelle.commonMistake}</p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
