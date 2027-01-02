import { Animated, StyleSheet, View } from "react-native";
import { memo, useState, type ReactNode } from "react";
import Svg, { Path } from "react-native-svg";
import { Brand, Glyph, Sky } from "../../shared/ui/Scenery";
import { C } from "../../shared/ui/ui";
import { useMotion } from "../../shared/ui/Motion";

export function Panorama({ children }: { children: ReactNode }) {
  const drift = useMotion(18000, true);
  const wave = (low: number, high: number) =>
    drift.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [low, high, low],
    });
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [
              { translateX: wave(-6, 6) },
              { scale: wave(1.06, 1.15) },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

export const FlightTrail = memo(function FlightTrail({
  divider = false,
}: {
  divider?: boolean;
}) {
  const [width, setWidth] = useState(0);
  const progress = useMotion(divider ? 8500 : 4400, true);
  const points = Array.from({ length: 41 }, (_, i) => i / 40);
  const height = divider ? 78 : 40;
  const y = (t: number) =>
    divider
      ? 36 + 13 * Math.sin(3 * Math.PI * t + 0.55)
      : 28 - 15 * Math.sin(t * Math.PI);
  const line = points
    .map((t, i) => (i ? "L" : "M") + t * width + " " + y(t))
    .join(" ");
  const color = divider ? C.white : C.action;
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={
        divider
          ? { position: "absolute", left: 0, right: 0, bottom: -1, height }
          : { flex: 1, height }
      }
    >
      {width > 0 && (
        <>
          <Svg width={width} height={height}>
            {divider && (
              <Path
                d={line + " L" + width + " 78 L0 78Z"}
                fill={C.paper}
                transform="translate(0 17)"
              />
            )}
            <Path
              d={line}
              fill="none"
              stroke={color}
              strokeOpacity={0.8}
              strokeWidth={1.5}
              strokeDasharray="3 5"
              strokeLinecap="round"
            />
          </Svg>
          <Animated.View
            style={{
              position: "absolute",
              top: -11,
              left: -11,
              opacity: progress.interpolate({
                inputRange: [0, 0.09, 0.91, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                { translateX: Animated.multiply(progress, width) },
                {
                  translateY: progress.interpolate({
                    inputRange: points,
                    outputRange: points.map(y),
                  }),
                },
                {
                  rotate: progress.interpolate({
                    inputRange: points,
                    outputRange: points.map(
                      (t) =>
                        Math.atan2(y(t + 0.001) - y(t - 0.001), width * 0.002) +
                        "rad",
                    ),
                  }),
                },
              ],
            }}
          >
            <Glyph name="plane" size={22} color={color} />
          </Animated.View>
        </>
      )}
    </View>
  );
});
export function AuthHero() {
  return (
    <View
      style={{
        height: 172,
        overflow: "hidden",
        padding: 22,
        backgroundColor: C.dark,
      }}
    >
      <Panorama>
        <Sky />
      </Panorama>
      <Brand size={30} />
      <FlightTrail divider />
    </View>
  );
}

export function CabinWindow() {
  const motion = useMotion(8000, true);
  return (
    <Animated.View
      style={{
        alignSelf: "center",
        height: "56%",
        boxShadow: "0 0 0 6px #647fa6, 0 0 0 12px #25446e, 0 15px 40px #071936",
        aspectRatio: 0.78,
        borderRadius: 140,
        borderWidth: 8,
        borderColor: "#dee8f7",
        overflow: "hidden",
        transform: [
          {
            translateY: motion.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [-3, 4, -3],
            }),
          },
        ],
      }}
    >
      <Panorama>
        <Sky />
      </Panorama>
    </Animated.View>
  );
}

export function FloatingPass({ children }: { children: ReactNode }) {
  const motion = useMotion(5400, true);
  return (
    <Animated.View
      style={{
        transform: [
          {
            translateY: motion.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, -10, 0],
            }),
          },
          {
            rotate: motion.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: ["-1deg", "1deg", "-1deg"],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
