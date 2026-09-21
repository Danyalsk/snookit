import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    Line,
    Path,
    RadialGradient,
    Rect,
    Stop,
} from 'react-native-svg';

import { createPocketPositions, createSnookerBalls } from '@/components/tables/tableGeometry';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

interface SnookerTableProps {
  /** Overall width of the table (including frame). Default: 360 */
  width?: number;
}

// ──────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────

const ASPECT_RATIO = 2; // width : height = 2 : 1
const FRAME_THICKNESS_RATIO = 0.033; // frame as % of total width
const CUSHION_RATIO = 0.017; // cushion as % of total width
const POCKET_RADIUS_RATIO = 0.022; // pocket radius as % of total width
const BALL_RADIUS_RATIO = 0.012; // ball radius as % of total width

// Ball colors: [fill, highlight]
const COLORS = {
  white: ['#f0f0f0', '#ffffff'],
  red: ['#cc0000', '#ff3333'],
  yellow: ['#cccc00', '#ffff33'],
  green: ['#005500', '#00aa00'],
  brown: ['#7a3b10', '#a05a2c'],
  blue: ['#0000cc', '#3333ff'],
  pink: ['#ff88aa', '#ffbbcc'],
  black: ['#1a1a1a', '#444444'],
} as const;

// ──────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────

export default function SnookerTable({ width = 360 }: SnookerTableProps) {
  const totalW = width;
  const totalH = width / ASPECT_RATIO;

  const frame = totalW * FRAME_THICKNESS_RATIO;
  const cushion = totalW * CUSHION_RATIO;

  // Playing surface dimensions (inside frame + cushion)
  const playX = frame + cushion;
  const playY = frame + cushion;
  const playW = totalW - 2 * (frame + cushion);
  const playH = totalH - 2 * (frame + cushion);

  const pocketR = totalW * POCKET_RADIUS_RATIO;
  const ballR = totalW * BALL_RADIUS_RATIO;

  // The D
  const baulkX = playX + playW * 0.2;
  const dCenterY = playY + playH * 0.5;
  const dRadius = playH * 0.155;

  // Pocket positions (at the edges of the playing surface)
  const pockets = createPocketPositions(playX, playY, playW, playH, cushion);
  const balls = createSnookerBalls(playW, playH, ballR, COLORS);

  return (
    <View style={[styles.container, { width: totalW, height: totalH }]}>
      <Svg width={totalW} height={totalH} viewBox={`0 0 ${totalW} ${totalH}`}>
        <Defs>
          {/* Radial gradient for the felt lighting */}
          <RadialGradient id="feltGlow" cx="50%" cy="50%" r="70%">
            <Stop offset="0%" stopColor="#00a000" stopOpacity={0.15} />
            <Stop offset="100%" stopColor="#006600" stopOpacity={0} />
          </RadialGradient>

          {/* Ball highlight gradient (reusable) */}
          <RadialGradient id="ballShine" cx="35%" cy="30%" r="50%">
            <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.5} />
            <Stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </RadialGradient>

          {/* Table shadow for lifted look */}
          <RadialGradient id="tableShadow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#000" stopOpacity={0.6} />
            <Stop offset="100%" stopColor="#000" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* ── Floor Shadow (Lifted Effect) ── */}
        <Rect
          x={frame}
          y={frame + 12}
          width={totalW - frame * 2}
          height={totalH - frame * 2}
          fill="url(#tableShadow)"
          opacity={0.7}
        />

        {/* ── Outer wooden frame (Beveled Look) ── */}
        <Rect
          x={0}
          y={0}
          width={totalW}
          height={totalH}
          rx={8}
          fill="#1a1008"
        />
        <Rect
          x={1}
          y={1}
          width={totalW - 2}
          height={totalH - 2}
          rx={7}
          fill="#3d2611"
        />
        {/* Wood highlight (Top-left bezel) */}
        <Rect
          x={1}
          y={1}
          width={totalW - 2}
          height={totalH - 2}
          rx={7}
          fill="transparent"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={1.5}
        />
        {/* Wood shadow (Bottom-right bezel) */}
        <Line x1={2} y1={totalH - 1.5} x2={totalW - 2} y2={totalH - 1.5} stroke="rgba(0,0,0,0.4)" strokeWidth={3} />
        <Line x1={totalW - 1.5} y1={2} x2={totalW - 1.5} y2={totalH - 2} stroke="rgba(0,0,0,0.4)" strokeWidth={3} />

        <Rect
          x={2}
          y={2}
          width={totalW - 4}
          height={totalH - 4}
          rx={5}
          fill="#5a3418"
        />

        {/* ── Cushion border ── */}
        <Rect
          x={frame}
          y={frame}
          width={totalW - 2 * frame}
          height={totalH - 2 * frame}
          rx={2}
          fill="#4b2c12"
        />

        {/* ── Green felt (playing surface) ── */}
        <Rect
          x={playX}
          y={playY}
          width={playW}
          height={playH}
          fill="#008000"
        />
        {/* Subtle felt glow */}
        <Rect
          x={playX}
          y={playY}
          width={playW}
          height={playH}
          fill="url(#feltGlow)"
        />

        {/* ── Felt inner shadow (top + bottom lines) ── */}
        <Line
          x1={playX}
          y1={playY}
          x2={playX + playW}
          y2={playY}
          stroke="rgba(0,0,0,0.3)"
          strokeWidth={1.5}
        />
        <Line
          x1={playX}
          y1={playY + playH}
          x2={playX + playW}
          y2={playY + playH}
          stroke="rgba(0,0,0,0.3)"
          strokeWidth={1.5}
        />
        <Line
          x1={playX}
          y1={playY}
          x2={playX}
          y2={playY + playH}
          stroke="rgba(0,0,0,0.3)"
          strokeWidth={1.5}
        />
        <Line
          x1={playX + playW}
          y1={playY}
          x2={playX + playW}
          y2={playY + playH}
          stroke="rgba(0,0,0,0.3)"
          strokeWidth={1.5}
        />

        {/* ── Baulk line ── */}
        <Line
          x1={baulkX}
          y1={playY}
          x2={baulkX}
          y2={playY + playH}
          stroke="rgba(255,255,255,0.6)"
          strokeWidth={1.2}
        />

        {/* ── The D (semicircle arc) ── */}
        <Path
          d={`M ${baulkX} ${dCenterY - dRadius}
              A ${dRadius} ${dRadius} 0 0 0 ${baulkX} ${dCenterY + dRadius}`}
          stroke="rgba(255,255,255,0.6)"
          strokeWidth={1.2}
          fill="none"
        />

        {/* ── Spot markers ── */}
        {/* Blue spot */}
        <Circle
          cx={playX + playW * 0.5}
          cy={playY + playH * 0.5}
          r={1.5}
          fill="rgba(255,255,255,0.4)"
        />
        {/* Pink spot */}
        <Circle
          cx={playX + playW * 0.7}
          cy={playY + playH * 0.5}
          r={1.5}
          fill="rgba(255,255,255,0.4)"
        />
        {/* Black spot */}
        <Circle
          cx={playX + playW * 0.88}
          cy={playY + playH * 0.5}
          r={1.5}
          fill="rgba(255,255,255,0.4)"
        />

        {/* ── Corner plates (bronze accents) ── */}
        {pockets.map((p) => (
          <Circle
            key={`plate-${p.id}`}
            cx={p.cx}
            cy={p.cy}
            r={pocketR + 3}
            fill="#8b5e3c"
          />
        ))}

        {/* ── Pockets ── */}
        {pockets.map((p) => (
          <Circle
            key={`pocket-${p.id}`}
            cx={p.cx}
            cy={p.cy}
            r={pocketR}
            fill="#111"
          />
        ))}

        {/* ── Balls ── */}
        {balls.map((ball) => (
          <G key={ball.id}>
            {/* Ball shadow */}
            <Circle
              cx={playX + ball.cx + 1}
              cy={playY + ball.cy + 1.5}
              r={ballR}
              fill="rgba(0,0,0,0.3)"
            />
            {/* Ball body */}
            <Circle
              cx={playX + ball.cx}
              cy={playY + ball.cy}
              r={ballR}
              fill={ball.color}
            />
            {/* Ball highlight / shine */}
            <Circle
              cx={playX + ball.cx - ballR * 0.2}
              cy={playY + ball.cy - ballR * 0.25}
              r={ballR * 0.45}
              fill={ball.highlight}
              opacity={0.45}
            />
          </G>
        ))}
      </Svg>
    </View>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    borderRadius: 6,
    overflow: 'hidden',
    // Outer shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.8,
    shadowRadius: 24,
    elevation: 20,
  },
});
