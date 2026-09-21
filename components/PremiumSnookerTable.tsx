import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    Line,
    LinearGradient,
    Path,
    RadialGradient,
    Rect,
    Stop,
} from 'react-native-svg';

import { createPocketPositions, createSnookerBalls } from '@/components/tables/tableGeometry';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

interface PremiumSnookerTableProps {
  width?: number;
}

// ──────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────

const ASPECT = 2;
const FRAME_RATIO = 0.044;    // thicker mahogany frame
const CUSHION_RATIO = 0.022;  // inner cushion border
const POCKET_R_RATIO = 0.022;
const BALL_R_RATIO = 0.011;

// Premium ball colors (closer to real snooker balls)
const COLORS = {
  white:  ['#ffffff', '#f0f0f0'],
  red:    ['#ff4d4d', '#cc0000'],
  yellow: ['#ffff00', '#ffd700'],
  green:  ['#008000', '#006400'],
  brown:  ['#a52a2a', '#8b4513'],
  blue:   ['#1e90ff', '#0000cd'],
  pink:   ['#ffc0cb', '#ff69b4'],
  black:  ['#444444', '#111111'],
} as const;

// ──────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────

export default function PremiumSnookerTable({ width = 360 }: PremiumSnookerTableProps) {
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

  // Baulk / D
  const baulkX = innerX + playW * 0.2;
  const dCenterY = innerY + playH * 0.5;
  const dRadius = playH * 0.155;

  // Pockets
  const pockets = createPocketPositions(innerX, innerY, playW, playH, cushion);
  const balls = createSnookerBalls(playW, playH, ballR, COLORS);
  const goldRimW = pocketR + 4;

  return (
    <View style={[styles.container, { width: W, height: H }]}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          {/* Mahogany wood gradient */}
          <LinearGradient id="mahoganyGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#2d1406" />
            <Stop offset="50%" stopColor="#4a2410" />
            <Stop offset="100%" stopColor="#2d1406" />
          </LinearGradient>
          {/* Gold accent gradient */}
          <LinearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#d4af37" />
            <Stop offset="50%" stopColor="#f9f295" />
            <Stop offset="100%" stopColor="#b8860b" />
          </LinearGradient>
          {/* Felt lighting */}
          <RadialGradient id="feltLight" cx="50%" cy="50%" r="70%">
            <Stop offset="0%" stopColor="#00a000" stopOpacity={0.12} />
            <Stop offset="100%" stopColor="#003300" stopOpacity={0} />
          </RadialGradient>
          {/* Inner shadow overlay */}
          <RadialGradient id="feltShadow" cx="50%" cy="50%" r="80%">
            <Stop offset="0%" stopColor="#000" stopOpacity={0} />
            <Stop offset="100%" stopColor="#000" stopOpacity={0.35} />
          </RadialGradient>
          {/* Ball shine */}
          <RadialGradient id="ballShine" cx="35%" cy="30%" r="50%">
            <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.7} />
            <Stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </RadialGradient>
          {/* Table shadow for lifted look */}
          <RadialGradient id="tableShadow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#000" stopOpacity={0.8} />
            <Stop offset="100%" stopColor="#000" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* ── Floor Shadow (Lifted Effect) ── */}
        <Rect
          x={6}
          y={6 + 16}
          width={W - 12}
          height={H - 12}
          fill="url(#tableShadow)"
          opacity={0.8}
        />

        {/* ── Outer mahogany frame (Deep Bezel) ── */}
        <Rect x={0} y={0} width={W} height={H} rx={8} fill="#1a0b03" />
        <Rect x={1} y={1} width={W - 2} height={H - 2} rx={7.5} fill="url(#mahoganyGrad)" />

        {/* Highlight edges */}
        <Rect x={1} y={1} width={W - 2} height={H - 2} rx={7.5} fill="transparent" stroke="rgba(255,240,200,0.15)" strokeWidth={1.5} />
        {/* Shadow edges */}
        <Line x1={2} y1={H - 1.5} x2={W - 2} y2={H - 1.5} stroke="rgba(0,0,0,0.5)" strokeWidth={3} />
        <Line x1={W - 1.5} y1={2} x2={W - 1.5} y2={H - 2} stroke="rgba(0,0,0,0.5)" strokeWidth={3} />

        {/* ── Inner wood highlight ── */}
        <Rect x={6} y={6} width={W - 12} height={H - 12} rx={6} fill="#4a2410" />

        {/* ── Cushion border ── */}
        <Rect x={frame} y={frame} width={W - 2 * frame} height={H - 2 * frame} rx={2} fill="#3d1c09" />

        {/* ── Green felt ── */}
        <Rect x={innerX} y={innerY} width={playW} height={playH} fill="#006400" />
        {/* Felt lighting */}
        <Rect x={innerX} y={innerY} width={playW} height={playH} fill="url(#feltLight)" />
        {/* Felt inner shadow */}
        <Rect x={innerX} y={innerY} width={playW} height={playH} fill="url(#feltShadow)" />

        {/* ── Inner shadow edges ── */}
        <Line x1={innerX} y1={innerY} x2={innerX + playW} y2={innerY} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
        <Line x1={innerX} y1={innerY + playH} x2={innerX + playW} y2={innerY + playH} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
        <Line x1={innerX} y1={innerY} x2={innerX} y2={innerY + playH} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
        <Line x1={innerX + playW} y1={innerY} x2={innerX + playW} y2={innerY + playH} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />

        {/* ── Baulk line ── */}
        <Line x1={baulkX} y1={innerY} x2={baulkX} y2={innerY + playH} stroke="rgba(255,255,255,0.4)" strokeWidth={1} />

        {/* ── The D ── */}
        <Path
          d={`M ${baulkX} ${dCenterY - dRadius} A ${dRadius} ${dRadius} 0 0 0 ${baulkX} ${dCenterY + dRadius}`}
          stroke="rgba(255,255,255,0.4)"
          strokeWidth={1}
          fill="none"
        />

        {/* ── Spot markers ── */}
        <Circle cx={innerX + playW * 0.5} cy={innerY + playH * 0.5} r={1.5} fill="rgba(255,255,255,0.35)" />
        <Circle cx={innerX + playW * 0.7} cy={innerY + playH * 0.5} r={1.5} fill="rgba(255,255,255,0.35)" />
        <Circle cx={innerX + playW * 0.875} cy={innerY + playH * 0.5} r={1.5} fill="rgba(255,255,255,0.35)" />

        {/* ── Gold pocket rims ── */}
        {pockets.map((p) => (
          <Circle key={`gold-${p.id}`} cx={p.cx} cy={p.cy} r={goldRimW} fill="url(#goldGrad)" />
        ))}

        {/* ── Pocket holes ── */}
        {pockets.map((p) => (
          <Circle key={`pocket-${p.id}`} cx={p.cx} cy={p.cy} r={pocketR} fill="#000" />
        ))}

        {/* ── Balls ── */}
        {balls.map((ball) => (
          <G key={ball.id}>
            {/* Shadow */}
            <Circle cx={innerX + ball.cx + 1} cy={innerY + ball.cy + 1.5} r={ballR} fill="rgba(0,0,0,0.4)" />
            {/* Body */}
            <Circle cx={innerX + ball.cx} cy={innerY + ball.cy} r={ballR} fill={ball.color} />
            {/* Highlight */}
            <Circle
              cx={innerX + ball.cx - ballR * 0.2}
              cy={innerY + ball.cy - ballR * 0.25}
              r={ballR * 0.4}
              fill={ball.highlight}
              opacity={0.5}
            />
            {/* Shine */}
            <Circle
              cx={innerX + ball.cx - ballR * 0.15}
              cy={innerY + ball.cy - ballR * 0.2}
              r={ballR * 0.22}
              fill="#fff"
              opacity={0.6}
            />
          </G>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.9,
    shadowRadius: 30,
    elevation: 24,
  },
});
