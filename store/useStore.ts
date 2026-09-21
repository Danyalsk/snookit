import { create } from 'zustand';

import type { Booking, LayoutMode, PastSession, TableData, WaitlistEntry } from '@/types/domain';
import { createId, createPastSession, formatDuration, getElapsedSeconds } from '@/utils/session';

interface AppState {
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;

  generalTables: TableData[];
  premiumTables: TableData[];
  poolTables: TableData[];

  waitlist: WaitlistEntry[];
  addWaitlist: (playerName: string, category: WaitlistEntry["category"]) => void;
  removeWaitlist: (id: string) => void;

  bookings: Booking[];
  addBooking: (playerName: string, tableId: string, tableName: string, bookingTime: string) => void;
  removeBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: Booking["status"]) => void;

  sessionHistory: PastSession[];
  startSession: (id: string, playerName: string, rate: number, maxPlayers: number) => void;
  stopSession: (id: string) => void;

  updateTable: (id: string, updates: Partial<TableData>) => void;
  addTable: (category: "General" | "Premium" | "Pool") => void;
  deleteTable: (id: string) => void;
  tick: () => void;
}

type TableCollections = Pick<AppState, 'generalTables' | 'premiumTables' | 'poolTables'>;

function createInitialTables(firstId: number, count = 4): TableData[] {
  return Array.from({ length: count }, (_, index) => {
    const id = String(firstId + index);
    return {
      id,
      name: `Table ${id}`,
      status: 'AVAILABLE',
      players: '0 / 2',
      time: '00:00',
    };
  });
}

function mapTableCollections(
  state: TableCollections,
  mapper: (table: TableData) => TableData,
): TableCollections {
  const mapList = (tables: TableData[]) => {
    let changed = false;
    const nextTables = tables.map((table) => {
      const nextTable = mapper(table);
      changed ||= nextTable !== table;
      return nextTable;
    });
    return changed ? nextTables : tables;
  };

  return {
    generalTables: mapList(state.generalTables),
    premiumTables: mapList(state.premiumTables),
    poolTables: mapList(state.poolTables),
  };
}

function getAllTables(state: TableCollections): TableData[] {
  return [...state.generalTables, ...state.premiumTables, ...state.poolTables];
}

const INITIAL_GENERAL = createInitialTables(1);
const INITIAL_PREMIUM = createInitialTables(5);
const INITIAL_POOL = createInitialTables(9);

export const useStore = create<AppState>((set) => ({
  layoutMode: "GRID",
  setLayoutMode: (mode) => set({ layoutMode: mode }),

  generalTables: INITIAL_GENERAL,
  premiumTables: INITIAL_PREMIUM,
  poolTables: INITIAL_POOL,

  waitlist: [],
  addWaitlist: (playerName, category) => set((state) => ({
    waitlist: [...state.waitlist, {
      id: createId(),
      playerName: playerName.trim(),
      category,
      addedAt: Date.now(),
    }]
  })),
  removeWaitlist: (id) => set((state) => ({
    waitlist: state.waitlist.filter(w => w.id !== id)
  })),

  bookings: [],
  addBooking: (playerName, tableId, tableName, bookingTime) => set((state) => ({
    bookings: [...state.bookings, {
      id: createId(),
      playerName: playerName.trim(),
      tableId,
      tableName,
      bookingTime: bookingTime.trim(),
      status: "PENDING",
      addedAt: Date.now(),
    }]
  })),
  removeBooking: (id) => set((state) => ({
    bookings: state.bookings.filter(b => b.id !== id)
  })),
  updateBookingStatus: (id, status) => set((state) => ({
    bookings: state.bookings.map(b => b.id === id ? { ...b, status } : b)
  })),

  sessionHistory: [],
  startSession: (id, playerName, rate, maxPlayers) => set((state) => {
    const trimmedPlayerName = playerName.trim();
    return mapTableCollections(state, (table) => table.id === id
      ? {
          ...table,
          status: 'IN PROGRESS',
          playerName: trimmedPlayerName || undefined,
          ratePerMinute: Math.max(0, rate),
          startTime: Date.now(),
          time: '00:00:00',
          players: trimmedPlayerName ? `1 / ${maxPlayers}` : `0 / ${maxPlayers}`,
        }
      : table);
  }),
  stopSession: (id) => set((state) => {
    const session = createPastSession(getAllTables(state).find((table) => table.id === id));

    return {
      ...mapTableCollections(state, (table) => table.id === id
        ? {
            ...table,
            status: 'AVAILABLE',
            playerName: undefined,
            ratePerMinute: undefined,
            startTime: undefined,
            time: '00:00',
            players: '0 / 2',
          }
        : table),
      sessionHistory: session ? [session, ...state.sessionHistory] : state.sessionHistory,
    };
  }),

  updateTable: (id, updates) => set((state) => mapTableCollections(
    state,
    (table) => table.id === id ? { ...table, ...updates } : table,
  )),

  addTable: (category) => set((state) => {
    const newId = String(Math.max(0, ...getAllTables(state).map((table) => Number(table.id))) + 1);
    const newTable: TableData = {
      id: newId,
      name: `Table ${newId}`,
      status: "AVAILABLE",
      players: "0 / 2",
      time: "00:00",
    };

    if (category === "General") return { generalTables: [...state.generalTables, newTable] };
    if (category === "Premium") return { premiumTables: [...state.premiumTables, newTable] };
    return { poolTables: [...state.poolTables, newTable] };
  }),

  deleteTable: (id) => set((state) => ({
    generalTables: state.generalTables.filter((table) => table.id !== id),
    premiumTables: state.premiumTables.filter((table) => table.id !== id),
    poolTables: state.poolTables.filter((table) => table.id !== id),
  })),

  tick: () => set((state) => {
    const tables = mapTableCollections(state, (table) => {
      if (table.status !== 'IN PROGRESS' || table.startTime == null) return table;
      const time = formatDuration(getElapsedSeconds(table.startTime));
      return table.time === time ? table : { ...table, time };
    });
    const unchanged = tables.generalTables === state.generalTables
      && tables.premiumTables === state.premiumTables
      && tables.poolTables === state.poolTables;
    return unchanged ? state : tables;
  }),
}));
