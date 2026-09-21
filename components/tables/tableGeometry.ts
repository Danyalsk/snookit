export interface TablePoint {
  cx: number;
  cy: number;
  id: string;
}

export interface SnookerBall extends TablePoint {
  color: string;
  highlight: string;
}

type SnookerBallColor =
  | 'white'
  | 'red'
  | 'yellow'
  | 'green'
  | 'brown'
  | 'blue'
  | 'pink'
  | 'black';

export type SnookerPalette = Record<SnookerBallColor, readonly [string, string]>;

export function createPocketPositions(
  playX: number,
  playY: number,
  playWidth: number,
  playHeight: number,
  cushion: number,
): TablePoint[] {
  return [
    { cx: playX, cy: playY, id: 'tl' },
    { cx: playX + playWidth / 2, cy: playY - cushion * 0.3, id: 'tc' },
    { cx: playX + playWidth, cy: playY, id: 'tr' },
    { cx: playX, cy: playY + playHeight, id: 'bl' },
    { cx: playX + playWidth / 2, cy: playY + playHeight + cushion * 0.3, id: 'bc' },
    { cx: playX + playWidth, cy: playY + playHeight, id: 'br' },
  ];
}

export function createSnookerBalls(
  playWidth: number,
  playHeight: number,
  ballRadius: number,
  palette: SnookerPalette,
): SnookerBall[] {
  const x = (percentage: number) => percentage * playWidth;
  const y = (percentage: number) => percentage * playHeight;
  const color = (name: SnookerBallColor) => ({
    color: palette[name][0],
    highlight: palette[name][1],
  });
  const middle = 0.5;
  const baulk = 0.2;
  const dRadius = playHeight * 0.155;
  const apex = 0.7;
  const balls: SnookerBall[] = [
    { cx: x(0.13), cy: y(middle), ...color('white'), id: 'cue' },
    { cx: x(baulk), cy: y(middle) - dRadius, ...color('green'), id: 'green' },
    { cx: x(baulk), cy: y(middle), ...color('brown'), id: 'brown' },
    { cx: x(baulk), cy: y(middle) + dRadius, ...color('yellow'), id: 'yellow' },
    { cx: x(0.5), cy: y(middle), ...color('blue'), id: 'blue' },
    { cx: x(apex), cy: y(middle), ...color('pink'), id: 'pink' },
    { cx: x(0.875), cy: y(middle), ...color('black'), id: 'black' },
  ];

  const triangleStart = x(apex) + ballRadius * 2.2;
  for (let column = 0; column < 5; column += 1) {
    const count = column + 1;
    for (let row = 0; row < count; row += 1) {
      balls.push({
        cx: triangleStart + column * ballRadius * 1.85,
        cy: y(middle) + (row - (count - 1) / 2) * ballRadius * 2.1,
        ...color('red'),
        id: `red-${column}-${row}`,
      });
    }
  }

  return balls;
}
