import React, {
  Children,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  type ViewStyle,
} from "react-native";

const Reduced = createContext(false);
export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, set] = useState(
    () =>
      Platform.OS === "web" &&
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (live) set(v);
    });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      set,
    );
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);
  return <Reduced.Provider value={reduced}>{children}</Reduced.Provider>;
}

export function useMotion(duration: number, loop = false, delay = 0) {
  const reduced = useContext(Reduced);
  const end = loop ? 0.5 : 1;
  const progress = useRef(new Animated.Value(reduced ? end : 0)).current;
  useEffect(() => {
    if (reduced) {
      progress.setValue(end);
      return;
    }
    progress.setValue(0);
    const timing = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: loop ? Easing.linear : Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    const animation = loop ? Animated.loop(timing) : timing;
    animation.start();
    return () => animation.stop();
  }, [progress, reduced, duration, loop, delay, end]);
  return progress;
}

export function Reveal({
  children,
  delay = 0,
  style,
  distance = 12,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
  distance?: number;
}) {
  const value = useMotion(320, false, delay);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: value,
          transform: [
            {
              translateY: value.interpolate({
                inputRange: [0, 1],
                outputRange: [distance, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function Sections({ children }: { children: ReactNode }) {
  return (
    <>
      {Children.map(children, (child, index) =>
        child == null || typeof child === "boolean" || index > 8 ? (
          child
        ) : (
          <Reveal delay={Math.min(index, 5) * 42}>{child}</Reveal>
        ),
      )}
    </>
  );
}
