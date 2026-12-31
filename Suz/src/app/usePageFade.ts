import { useRef, useEffect } from "react";
import { AccessibilityInfo, Animated, Platform } from "react-native";
export function usePageFade(page: string, slide = 0) {
  const reduced = useRef(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(
      (v) => (reduced.current = v),
    );
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (v) => (reduced.current = v),
    );
    return () => sub.remove();
  }, []);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced.current) {
      fade.setValue(1);
      return;
    }
    fade.setValue(0.82);
    Animated.timing(fade, {
      toValue: 1,
      duration: 190,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [page, slide]);
  return fade;
}
