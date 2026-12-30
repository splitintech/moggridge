import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AnchoredMenu,
  MotionProvider,
  PressableSurface,
  SurfaceSlideTrack,
} from "@splitin/react-mobile-interactions/web";
import { cardMotionPresets } from "@splitin/react-mobile-interactions/presets";

function MotionConsumer() {
  const [open, setOpen] = useState(false);
  return (
    <MotionProvider>
      <main>
        <SurfaceSlideTrack index={1} slideCount={3} spring={cardMotionPresets.slide}>
          <PressableSurface>Continue</PressableSurface>
        </SurfaceSlideTrack>
        <AnchoredMenu
          label="Motion options"
          trigger={<button>Open options</button>}
          open={open}
          onOpenChange={setOpen}
        >
          <button onClick={() => setOpen(false)}>Confirm options</button>
        </AnchoredMenu>
      </main>
    </MotionProvider>
  );
}

createRoot(document.getElementById("root")!).render(<MotionConsumer />);
