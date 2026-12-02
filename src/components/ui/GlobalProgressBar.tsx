import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

interface GlobalProgressBarProps {
  isActive: boolean;
  stepIndex?: number;
  label?: string;
}

export const GlobalProgressBar: React.FC<GlobalProgressBarProps> = ({
  isActive,
  stepIndex = 0,
  label = "Running code analysis",
}) => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const wasActiveRef = useRef(false);

  useEffect(() => {
    if (isActive) {
      wasActiveRef.current = true;
      setVisible(true);
      const baseTarget = stepIndex === 0 ? 0.32 : stepIndex === 1 ? 0.68 : 0.9;
      setProgress((prev) => Math.max(prev, baseTarget));
      return;
    }

    if (wasActiveRef.current) {
      wasActiveRef.current = false;
      setProgress(1);
      const timer = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [isActive, stepIndex]);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 0.92) return prev;
        const step = prev < 0.6 ? 0.045 : 0.02;
        return Math.min(0.92, Number((prev + step).toFixed(3)));
      });
    }, 650);
    return () => clearInterval(interval);
  }, [isActive]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="absolute top-0 left-0 right-0 h-[3px] bg-[#172235] overflow-hidden z-40 pointer-events-none"
        >
          <motion.div
            initial={{ scaleX: 0.1 }}
            animate={{ scaleX: progress }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "left center" }}
            className="h-full w-full bg-gradient-to-r from-[#35C8F4] to-[#9875F5]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
