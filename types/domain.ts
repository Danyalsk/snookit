export type LayoutMode = 'LUXURY' | 'GRID' | 'LIST';

export interface TableData {
  id: string;
  name: string;
  status: 'IN PROGRESS' | 'AVAILABLE';
  players: string;
  time: string;
  ratePerMinute?: number;
  playerName?: string;
  startTime?: number;
}

export interface WaitlistEntry {
  id: string;
  playerName: string;
  category: 'General' | 'Premium' | 'Pool';
  addedAt: number;
}

export interface Booking {
  id: string;
  playerName: string;
  tableId: string;
  tableName: string;
  bookingTime: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  addedAt: number;
}

export interface PastSession {
  id: string;
  playerName: string;
  tableName: string;
  startTime: number;
  endTime: number;
  durationMins: number;
  totalCost: number;
}
