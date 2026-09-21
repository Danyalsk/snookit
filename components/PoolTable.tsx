import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    Line,
    LinearGradient,
    RadialGradient,
    Rect,
    Stop,
    Text as SvgText,
} from 'react-native-svg';

import { createPocketPositions } from '@/components/tables/tableGeometry';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

interface PoolTableProps {
  width?: number;
}

// ──────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────

const ASPECT = 2;
const FRAME_RATIO = 0.038;
const CUSHION_RATIO = 0.02;
const POCKET_R_RATIO = 0.024;
const BALL_R_RATIO = 0.013;

// Pool ball colors (solids 1-7, stripes 9-15, 8-ball black)
const POOL_BALLS: { num: number; color: string; stripe: boolean }[] = [
  { num: 1,  color: '#FFD700', stripe: false }, // Yellow
  { num: 2,  color: '#0000CD', stripe: false }, // Blue
  { num: 3,  color: '#FF0000', stripe: false }, // Red
  { num: 4,  color: '#800080', stripe: false }, // Purple
  { num: 5,  color: '#FF6600', stripe: false }, // Orange
  { num: 6,  color: '#006400', stripe: false }, // Green
  { num: 7,  color: '#8B0000', stripe: false }, // Maroon
  { num: 8,  color: '#111111', stripe: false }, // Black (8-ball)
  { num: 9,  color: '#FFD700', stripe: true },
  { num: 10, color: '#0000CD', stripe: true },
  { num: 11, color: '#FF0000', stripe: true },
  { num: 12, color: '#800080', stripe: true },
  { num: 13, color: '#FF6600', stripe: true },
  { num: 14, color: '#006400', stripe: true },
  { num: 15, color: '#8B0000', stripe: true },
];

// Row 0 (apex): 1 ball
// Row 1: 2 balls
// Row 2: 3 balls (8-ball in center)
// Row 3: 4 balls
// Row 4: 5 balls
function getRackPositions(pw: number, ph: number, ballR: number) {
  const rackX = 0.7; // 70% from left
  const mid = 0.5;
  const spacingX = ballR * 1.8;
  const spacingY = ballR * 2.1;

  const positions: { x: number; y: number; ballIndex: number }[] = [];

  // Order: arrange so 8-ball is in center of row 2
  // Use a shuffled but valid rack
  const order = [0, 8, 6, 13, 7, 14, 1, 12, 5, 2, 10, 3, 11, 4, 9];

  let idx = 0;
  for (let row = 0; row < 5; row++) {
    const count = row + 1;
    for (let col = 0; col < count; col++) {
      const x = pw * rackX + row * spacingX;
      const y = ph * mid + (col - (count - 1) / 2) * spacingY;
      positions.push({ x, y, ballIndex: order[idx] });
      idx++;
    }
  }

  return positions;
}

// ──────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────

export default function PoolTable({ width = 360 }: PoolTableProps) {
  const W = width;
  const H = W / ASPECT;

  const frame = W * FRAME_RATIO;
  const cushion = W * CUSHION_RATIO;
  const innerX = frame + cushion;
  const innerY = frame + cushion;
  const playW = W - 2 * innerX;
  const playH = H - 2 * innerY;

  const pocketR = W * POCKET_R_RATIO;
  const ballR = W * BALL_R_RATIO;

  // Pockets
  const pockets = createPocketPositions(innerX, innerY, playW, playH, cushion);

  const rackPositions = getRackPositions(playW, playH, ballR);

  // Cue ball position
  const cueBallX = innerX + playW * 0.25;
  const cueBallY = innerY + playH * 0.5;

  const fontSize = ballR * 0.9;

  return (
    <View style={[styles.container, { width: W, height: H }]}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          {/* Chestnut brown frame gradient */}
          <LinearGradient id="poolFrameGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#8d4024" />
            <Stop offset="50%" stopColor="#a64a27" />
            <Stop offset="100%" stopColor="#6e311a" />
          </LinearGradient>
          {/* Inner cushion */}
          <LinearGradient id="poolCushionGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#8b5e3c" />
            <Stop offset="100%" stopColor="#6b3a1a" />
          </LinearGradient>
          <RadialGradient id="poolFeltGlow" cx="50%" cy="50%" r="70%">
            <Stop offset="0%" stopColor="#00b000" stopOpacity={0.1} />
            <Stop offset="100%" stopColor="#004400" stopOpacity={0} />
          </RadialGradient>
          {/* Table shadow for lifted look */}
          <RadialGradient id="poolTableShadow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#000" stopOpacity={0.7} />
            <Stop offset="100%" stopColor="#000" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* ── Floor Shadow (Lifted Effect) ── */}
        <Rect
          x={frame}
          y={frame + 12}
          width={W - frame * 2}
          height={H - frame * 2}
          fill="url(#poolTableShadow)"
          opacity={0.8}
        />

        {/* ── Outer dark edge (Bezel Base) ── */}
        <Rect x={0} y={0} width={W} height={H} rx={6} fill="#1a1005" />
        <Rect x={1} y={1} width={W - 2} height={H - 2} rx={5.5} fill="url(#poolFrameGrad)" />

        {/* Wood highlight (Top-left) */}
        <Rect x={1} y={1} width={W - 2} height={H - 2} rx={5.5} fill="transparent" stroke="rgba(255,255,255,0.12)" strokeWidth={1.5} />
        {/* Wood shadow (Bottom-right) */}
        <Line x1={2} y1={H - 1.5} x2={W - 2} y2={H - 1.5} stroke="rgba(0,0,0,0.45)" strokeWidth={3} />
        <Line x1={W - 1.5} y1={2} x2={W - 1.5} y2={H - 2} stroke="rgba(0,0,0,0.45)" strokeWidth={3} />

        {/* ── Cushion border ── */}
        <Rect x={frame} y={frame} width={W - 2 * frame} height={H - 2 * frame} rx={2} fill="url(#poolCushionGrad)" />

        {/* ── Green felt ── */}
        <Rect x={innerX} y={innerY} width={playW} height={playH} fill="#1a8c1a" />
        <Rect x={innerX} y={innerY} width={playW} height={playH} fill="url(#poolFeltGlow)" />

        {/* ── Pocket backing plates ── */}
        {pockets.map((p) => (
          <Circle key={`plate-${p.id}`} cx={p.cx} cy={p.cy} r={pocketR + 2} fill="#3d2a14" />
        ))}

        {/* ── Pockets ── */}
        {pockets.map((p) => (
          <Circle key={`pocket-${p.id}`} cx={p.cx} cy={p.cy} r={pocketR} fill="#111" />
        ))}

        {/* ── Cue ball ── */}
        <G>
          <Circle cx={cueBallX + 0.5} cy={cueBallY + 1} r={ballR} fill="rgba(0,0,0,0.3)" />
          <Circle cx={cueBallX} cy={cueBallY} r={ballR} fill="#f8f8f8" />
          <Circle
            cx={cueBallX - ballR * 0.2}
            cy={cueBallY - ballR * 0.2}
            r={ballR * 0.35}
            fill="#fff"
            opacity={0.7}
          />
        </G>

        {/* ── Rack balls ── */}
        {rackPositions.map((pos) => {
          const ball = POOL_BALLS[pos.ballIndex];
          const bx = innerX + pos.x;
          const by = innerY + pos.y;

          return (
            <G key={`ball-${ball.num}`}>
              {/* Shadow */}
              <Circle cx={bx + 0.5} cy={by + 1} r={ballR} fill="rgba(0,0,0,0.35)" />

              {ball.stripe ? (
                // Stripe ball: white base with colored band
                <>
                  <Circle cx={bx} cy={by} r={ballR} fill="#f0f0f0" />
                  {/* Colored stripe band */}
                  <Circle cx={bx} cy={by} r={ballR * 0.65} fill={ball.color} />
                </>
              ) : (
                // Solid ball
                <Circle cx={bx} cy={by} r={ballR} fill={ball.color} />
              )}

              {/* Number circle */}
              <Circle cx={bx} cy={by} r={ballR * 0.38} fill="#fff" />
              {/* Number text */}
              <SvgText
                x={bx}
                y={by + fontSize * 0.35}
                fill="#000"
                fontSize={fontSize}
                fontWeight="800"
                textAnchor="middle"
              >
                {ball.num}
              </SvgText>

              {/* Shine */}
              <Circle
                cx={bx - ballR * 0.2}
                cy={by - ballR * 0.25}
                r={ballR * 0.3}
                fill="#fff"
                opacity={0.4}
              />
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.8,
    shadowRadius: 24,
    elevation: 20,
  },
});
