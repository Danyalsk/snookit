import type { PastSession, TableData } from '@/types/domain';

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getElapsedSeconds(startTime: number, endTime = Date.now()): number {
  return Math.max(0, Math.floor((endTime - startTime) / 1000));
}

export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => value.toString().padStart(2, '0'))
    .join(':');
}

export function calculateCost(totalSeconds: number, ratePerMinute = 0): number {
  return Number(((totalSeconds / 60) * ratePerMinute).toFixed(2));
}

export function createPastSession(
  table: TableData | undefined,
  endTime = Date.now(),
): PastSession | null {
  if (!table || table.status !== 'IN PROGRESS' || table.startTime == null) {
    return null;
  }

  const elapsedSeconds = getElapsedSeconds(table.startTime, endTime);

  return {
    id: createId(),
    playerName: table.playerName?.trim() || 'Unknown',
    tableName: table.name,
    startTime: table.startTime,
    endTime,
    durationMins: Math.floor(elapsedSeconds / 60),
    totalCost: calculateCost(elapsedSeconds, table.ratePerMinute),
  };
}
