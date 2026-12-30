import { useEffect, useState } from "react";
import { animate, useMotionValue } from "framer-motion";
import { useMotionTransition } from "./provider";
/** Retain semantic ownership until the actual exit completes; reversing cancels that exit. */
export function useRetainedPresence(open: boolean) {
  const [retained, setRetained] = useState(open);
  const progress = useMotionValue(open ? 1 : 0);
  const transition = useMotionTransition();
  const immediate = transition.duration === 0;

  useEffect(() => {
    const target = open ? 1 : 0;
    if (immediate) {
      // Settle without relying on the animation frame queue for semantic exit.
      progress.jump(target);
      setRetained(open);
      return;
    }
    if (open) setRetained(true);
    if (progress.get() === target && progress.getVelocity() === 0) {
      if (!open) setRetained(false);
      return;
    }
    const animation = animate(progress, target, {
      ...transition,
      onComplete: () => {
        if (!open) setRetained(false);
      },
    });
    return () => animation.stop();
  }, [open, immediate, progress, transition]);

  return { present: open || (retained && !immediate), progress };
}
