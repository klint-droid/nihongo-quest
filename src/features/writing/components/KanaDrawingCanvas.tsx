import React, { useMemo, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/ui/Button';
import { Radius, Spacing, Typography } from '@/constants/designSystem';
import { useColorTheme } from '@/hooks/useColorTheme';

export interface KanaDrawingCanvasProps {
  guideCharacter: string;
  showGuide: boolean;
  onStrokeComplete?: (strokeCount: number) => void;
}

interface StrokePoint {
  x: number;
  y: number;
}

type StrokePath = StrokePoint[];

interface SkiaRuntime {
  Canvas: React.ComponentType<{ style?: object; children?: React.ReactNode }>;
  Line: React.ComponentType<{
    p1: unknown;
    p2: unknown;
    color: string;
    strokeWidth: number;
  }>;
  Path: React.ComponentType<{
    path: unknown;
    color: string;
    style: string;
    strokeWidth: number;
    strokeJoin: string;
    strokeCap: string;
  }>;
  Skia: {
    PathBuilder: {
      Make: () => {
        moveTo: (x: number, y: number) => unknown;
        lineTo: (x: number, y: number) => unknown;
        build: () => unknown;
      };
    };
  };
  vec: (x: number, y: number) => unknown;
}

function loadSkiaSafely(): SkiaRuntime | null {
  if (Platform.OS === 'web') {
    return null;
  }
  try {
    // Load lazily so Expo Go versions without Skia JSI never crash at startup.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@shopify/react-native-skia') as Partial<SkiaRuntime>;
    if (mod.Canvas && mod.Line && mod.Path && mod.Skia?.PathBuilder && mod.vec) {
      return mod as SkiaRuntime;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Pure React Native stroke segment fallback so writing practice still works
 * smoothly even if the current Expo Go binary doesn't expose Skia JSI.
 */
function FallbackStrokeLayer({
  strokes,
  color,
  gridSize,
  gridColor,
}: {
  strokes: StrokePath[];
  color: string;
  gridSize: number;
  gridColor: string;
}) {
  const half = gridSize / 2;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={{
          position: 'absolute',
          left: half,
          top: 12,
          bottom: 12,
          width: 1.5,
          backgroundColor: gridColor,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: half,
          left: 12,
          right: 12,
          height: 1.5,
          backgroundColor: gridColor,
        }}
      />
      {strokes.map((stroke, strokeIdx) =>
        stroke.map((pt, ptIdx) => {
          if (ptIdx === 0) {
            return (
              <View
                key={`dot-${strokeIdx}-${ptIdx}`}
                style={{
                  position: 'absolute',
                  left: pt.x - 5,
                  top: pt.y - 5,
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: color,
                }}
              />
            );
          }
          const prev = stroke[ptIdx - 1];
          const dx = pt.x - prev.x;
          const dy = pt.y - prev.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx);
          const midX = (prev.x + pt.x) / 2;
          const midY = (prev.y + pt.y) / 2;
          return (
            <View
              key={`seg-${strokeIdx}-${ptIdx}`}
              style={{
                position: 'absolute',
                left: midX - length / 2,
                top: midY - 5,
                width: Math.max(10, length + 2),
                height: 10,
                borderRadius: 5,
                backgroundColor: color,
                transform: [{ rotate: `${angle}rad` }],
              }}
            />
          );
        }),
      )}
    </View>
  );
}

/**
 * Interactive handwriting canvas.
 * Uses React Native Skia when available natively, with a graceful pure-RN
 * stroke renderer fallback for maximum Expo Go compatibility.
 */
export function KanaDrawingCanvas({
  guideCharacter,
  showGuide,
  onStrokeComplete,
}: KanaDrawingCanvasProps) {
  const { colors } = useColorTheme();
  const [size, setSize] = useState(280);
  const [strokes, setStrokes] = useState<StrokePath[]>([]);
  const [activeStroke, setActiveStroke] = useState<StrokePath>([]);
  const activeStrokeRef = useRef<StrokePath>([]);

  const skiaRuntime = useMemo(() => loadSkiaSafely(), []);

  const handleLayout = (event: LayoutChangeEvent) => {
    const measured = Math.min(event.nativeEvent.layout.width, 320);
    if (measured > 120) {
      setSize(measured);
    }
  };

  const startTouch = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const initial = [{ x: locationX, y: locationY }];
    activeStrokeRef.current = initial;
    setActiveStroke(initial);
  };

  const moveTouch = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const next = [...activeStrokeRef.current, { x: locationX, y: locationY }];
    activeStrokeRef.current = next;
    setActiveStroke(next);
  };

  const endTouch = () => {
    const finished = activeStrokeRef.current;
    if (finished.length > 0) {
      setStrokes((prev) => {
        const updated = [...prev, finished];
        onStrokeComplete?.(updated.length);
        return updated;
      });
    }
    activeStrokeRef.current = [];
    setActiveStroke([]);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
    activeStrokeRef.current = [];
    setActiveStroke([]);
  };

  const allStrokes = useMemo(
    () => [...strokes, activeStroke].filter((stroke) => stroke.length > 0),
    [activeStroke, strokes],
  );

  const skiaPaths = useMemo(() => {
    if (!skiaRuntime) {
      return [];
    }
    return allStrokes.map((points) => {
      const builder = skiaRuntime.Skia.PathBuilder.Make();
      builder.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i += 1) {
        builder.lineTo(points[i].x, points[i].y);
      }
      return builder.build();
    });
  }, [allStrokes, skiaRuntime]);

  const half = size / 2;

  return (
    <View style={styles.wrapper}>
      <View
        onLayout={handleLayout}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={startTouch}
        onResponderMove={moveTouch}
        onResponderRelease={endTouch}
        onResponderTerminate={endTouch}
        accessibilityLabel={`Drawing canvas for ${guideCharacter}`}
        accessibilityHint="Trace the Japanese character with your finger"
        style={[
          styles.canvasContainer,
          {
            width: '100%',
            maxWidth: 320,
            height: size,
            backgroundColor: colors.surface,
            borderColor: colors.writing,
          },
        ]}>
        {/* Ghost template character */}
        {showGuide ? (
          <View style={styles.guideOverlay} pointerEvents="none">
            <Text style={[styles.guideCharacter, { color: colors.borderStrong }]}>
              {guideCharacter}
            </Text>
          </View>
        ) : null}

        {skiaRuntime ? (
          <skiaRuntime.Canvas style={StyleSheet.absoluteFill}>
            <skiaRuntime.Line
              p1={skiaRuntime.vec(half, 12)}
              p2={skiaRuntime.vec(half, size - 12)}
              color={colors.border}
              strokeWidth={1.5}
            />
            <skiaRuntime.Line
              p1={skiaRuntime.vec(12, half)}
              p2={skiaRuntime.vec(size - 12, half)}
              color={colors.border}
              strokeWidth={1.5}
            />
            {skiaPaths.map((path, index) => (
              <skiaRuntime.Path
                key={`stroke-${index}`}
                path={path}
                color={colors.text}
                style="stroke"
                strokeWidth={10}
                strokeJoin="round"
                strokeCap="round"
              />
            ))}
          </skiaRuntime.Canvas>
        ) : (
          <FallbackStrokeLayer
            strokes={allStrokes}
            color={colors.text}
            gridSize={size}
            gridColor={colors.border}
          />
        )}
      </View>

      <View style={styles.controlsRow}>
        <Button
          title="Undo"
          onPress={handleUndo}
          variant="outline"
          size="md"
          pill
          leftIcon="arrow-undo"
          disabled={strokes.length === 0}
          style={styles.controlBtn}
        />
        <Button
          title="Clear"
          onPress={handleClear}
          variant="outline"
          size="md"
          pill
          leftIcon="trash-outline"
          disabled={strokes.length === 0}
          style={styles.controlBtn}
        />
      </View>
      <Text style={[styles.helper, { color: colors.textSecondary }]}>
        Strokes drawn: {strokes.length}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: Spacing.md,
    width: '100%',
  },
  canvasContainer: {
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  guideOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideCharacter: {
    fontSize: 170,
    lineHeight: 195,
    fontWeight: '400',
    opacity: 0.38,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
    maxWidth: 320,
  },
  controlBtn: {
    flex: 1,
  },
  helper: {
    ...Typography.caption,
  },
});
