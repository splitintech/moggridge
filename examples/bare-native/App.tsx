import React, { useState } from "react";
import { Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  ElasticSheet,
  MotionProvider,
  PressableSurface,
  SettlingProgress,
} from "@splitin/react-mobile-interactions/native";
export default function App() {
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  return (
    <GestureHandlerRootView style={{ flex: 1, padding: 48 }}>
      <MotionProvider>
        <PressableSurface accessibilityRole="button" onPress={() => setOpen(true)}>
          <Text>Open motion sheet</Text>
        </PressableSurface>
        <Text>{confirmed ? "Motion confirmed" : "Motion ready"}</Text>
        <SettlingProgress value={confirmed ? 100 : 50} />
        <ElasticSheet open={open} onOpenChange={setOpen}>
          <PressableSurface
            accessibilityRole="button"
            onPress={() => {
              setConfirmed(true);
              setOpen(false);
            }}
          >
            <Text>Confirm motion</Text>
          </PressableSurface>
        </ElasticSheet>
      </MotionProvider>
    </GestureHandlerRootView>
  );
}
