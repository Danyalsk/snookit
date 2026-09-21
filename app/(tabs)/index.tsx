import PoolTable from "@/components/PoolTable";
import PremiumSnookerTable from "@/components/PremiumSnookerTable";
import SnookerTable from "@/components/SnookerTable";
import PagerView, { PagerHandle } from "@/components/pager/Pager";
import { useStore } from "@/store/useStore";
import type { LayoutMode, TableData, WaitlistEntry } from "@/types/domain";
import { calculateCost, formatDuration, getElapsedSeconds } from "@/utils/session";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
    Alert,
    Animated,
    Dimensions,
    Keyboard,
    KeyboardAvoidingView,
    LayoutChangeEvent,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableWithoutFeedback,
    View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ──────────────────────────────────────────────
// Layout Constants
// ──────────────────────────────────────────────
const getCardMetrics = (mode: LayoutMode) => {
  if (mode === "GRID") {
    const width = (SCREEN_WIDTH - 32 - 12) / 2;
    return {
      cardWidth: width,
      tableWidth: width - 32,
      isGrid: true,
      isList: false,
    };
  }
  if (mode === "LIST") {
    return {
      cardWidth: SCREEN_WIDTH - 32,
      tableWidth: 0, // Not used in list
      isGrid: false,
      isList: true,
    };
  }
  // LUXURY
  const width = SCREEN_WIDTH - 32;
  return {
    cardWidth: width,
    tableWidth: width - 64,
    isGrid: false,
    isList: false,
  };
};

// ──────────────────────────────────────────────
// Render Data
// ──────────────────────────────────────────────


const TABS = ["ALL", "GENERAL", "PREMIUM", "POOL"] as const;

// ──────────────────────────────────────────────
// Status Pill
// ──────────────────────────────────────────────
function StatusPill({ status, showText }: { status: TableData["status"], showText?: boolean }) {
  const color =
    status === "IN PROGRESS"
      ? "#22c55e"
      : "#666666";
  return (
    <View style={[styles.statusPillGodView, showText && { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 4 }]}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      {showText && (
        <Text style={[styles.statusPillText, { color }]}>{status}</Text>
      )}
    </View>
  );
}

// ──────────────────────────────────────────────
// Management Modal
// ──────────────────────────────────────────────
function ManagementModal({
  visible,
  table,
  onClose,
  onStartSession,
  onStopSession,
  onDeleteTable,
}: {
  visible: boolean;
  table: TableData | null;
  onClose: () => void;
  onStartSession: (
    id: string,
    name: string,
    rate: number,
    maxPlayers: string,
  ) => void;
  onStopSession: (id: string) => void;
  onDeleteTable: (id: string) => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [rate, setRate] = useState("6");
  const [maxPlayers, setMaxPlayers] = useState("2");
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutData, setCheckoutData] = useState({ time: "", cost: "" });

  // Live tick state for modal display
  const [tick, setTick] = useState(0);

  // Reset fields when a new table is opened
  React.useEffect(() => {
    if (
      visible &&
      table?.status === "AVAILABLE"
    ) {
      setPlayerName("");
      setRate("6");
      setMaxPlayers("2");
      setShowCheckout(false);
    }
    if (visible && table?.status === "IN PROGRESS") {
      setShowCheckout(false);
    }
  }, [visible, table?.id, table?.status]);

  // Tick every 1 second while modal is open and table is active
  React.useEffect(() => {
    if (!visible || table?.status !== "IN PROGRESS") return;
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [visible, table?.status]);

  if (!table) return null;

  const isAvailable = table.status === "AVAILABLE";
  const isActive = table.status === "IN PROGRESS";

  // Calculate live time and cost
  let liveTimeStr = "00:00:00";
  let liveCost = 0;
  if (isActive && table.startTime && table.ratePerMinute != null) {
    const elapsedSeconds = getElapsedSeconds(table.startTime);
    liveTimeStr = formatDuration(elapsedSeconds);
    liveCost = calculateCost(elapsedSeconds, table.ratePerMinute);
  }
  // suppress unused var
  void tick;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%' }}
          >
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalContent}>
                {/* ── Session Complete Card ── */}
                {showCheckout && (
                  <>
                    <Text style={styles.modalTitle}>Session Complete ✅</Text>
                    <View style={styles.checkoutCard}>
                      <View style={styles.checkoutRow}>
                        <Text style={styles.checkoutLabel}>Table</Text>
                        <Text style={styles.checkoutValue}>{table.name}</Text>
                      </View>
                      {table.playerName ? (
                        <View style={styles.checkoutRow}>
                          <Text style={styles.checkoutLabel}>Player</Text>
                          <Text style={styles.checkoutValue}>{table.playerName}</Text>
                        </View>
                      ) : null}
                      <View style={styles.checkoutRow}>
                        <Text style={styles.checkoutLabel}>Duration</Text>
                        <Text style={styles.checkoutValue}>{checkoutData.time}</Text>
                      </View>
                      <View style={styles.checkoutRow}>
                        <Text style={styles.checkoutLabel}>Rate</Text>
                        <Text style={styles.checkoutValue}>
                          ₹{table.ratePerMinute}/min
                        </Text>
                      </View>
                      <View style={styles.checkoutDivider} />
                      <View style={styles.checkoutRow}>
                        <Text
                          style={[
                            styles.checkoutLabel,
                            { fontSize: 16, fontWeight: "800" },
                          ]}
                        >
                          Total
                        </Text>
                        <Text style={styles.checkoutTotal}>₹{checkoutData.cost}</Text>
                      </View>
                    </View>

                    <Pressable
                      style={[styles.btnStart, { marginTop: 24, width: "100%" }]}
                      onPress={() => {
                        onStopSession(table.id);
                        setShowCheckout(false);
                        onClose();
                      }}
                    >
                      <Text style={[styles.btnStartText, { color: "#000000" }]}>
                        DONE
                      </Text>
                    </Pressable>
                  </>
                )}

                {/* ── Main Management (Not Checkout) ── */}
                {!showCheckout && (
                  <>
                    <Text style={styles.modalTitle}>Manage {table.name}</Text>

                    {/* Available State */}
                    {isAvailable && (
                      <>
                        <Text style={styles.modalDesc}>
                          Start a new session on this table.
                        </Text>

                        <Text style={styles.inputLabel}>PLAYER NAME (Optional)</Text>
                        <TextInput
                          style={styles.modalInput}
                          placeholder="Enter player name..."
                          placeholderTextColor="#666"
                          value={playerName}
                          onChangeText={setPlayerName}
                        />

                        <Text style={styles.inputLabel}>MAX PLAYERS (Optional)</Text>
                        <TextInput
                          style={styles.modalInput}
                          placeholder="2"
                          placeholderTextColor="#666"
                          keyboardType="numeric"
                          value={maxPlayers}
                          onChangeText={setMaxPlayers}
                        />

                        <Text style={styles.inputLabel}>PRICE RATE (₹ per min)</Text>
                        <TextInput
                          style={styles.modalInput}
                          placeholder="0"
                          placeholderTextColor="#666"
                          keyboardType="numeric"
                          value={rate}
                          onChangeText={setRate}
                        />

                        <View style={styles.modalActions}>
                          <Pressable style={styles.btnCancel} onPress={onClose}>
                            <Text style={styles.btnCancelText}>CANCEL</Text>
                          </Pressable>
                          <Pressable
                            style={[styles.btnStart, { flex: 1 }]}
                            onPress={() => {
                              onStartSession(
                                table.id,
                                playerName,
                                parseFloat(rate) || 0,
                                maxPlayers || "2",
                              );
                              onClose();
                            }}
                          >
                            <Text style={styles.btnStartText}>START SESSION</Text>
                          </Pressable>
                        </View>
                      </>
                    )}

                    {/* Active State */}
                    {isActive && (
                      <>
                        <View style={styles.activeSessionInfo}>
                          <View style={styles.playingForBox}>
                            <Text style={styles.activeLabel}>Playing for: </Text>
                            <Text style={styles.activeValue}>{liveTimeStr}</Text>
                          </View>

                          {table.playerName ? (
                            <View style={styles.playingForBox}>
                              <Text style={styles.activeLabel}>Player: </Text>
                              <Text style={styles.activeValue}>{table.playerName}</Text>
                            </View>
                          ) : null}

                          <View style={styles.costBox}>
                            <Text style={styles.costLabel}>CURRENT COST</Text>
                            <Text style={styles.costValue}>₹{liveCost.toFixed(2)}</Text>
                          </View>
                        </View>

                        <View style={styles.modalActions}>
                          <Pressable style={styles.btnCancel} onPress={onClose}>
                            <Text style={styles.btnCancelText}>CLOSE</Text>
                          </Pressable>
                          <Pressable
                            style={[styles.btnStop, { flex: 1 }]}
                            onPress={() => {
                              setCheckoutData({
                                time: liveTimeStr,
                                cost: liveCost.toFixed(2),
                              });
                              setShowCheckout(true);
                            }}
                          >
                            <Text style={styles.btnStopText}>STOP & CHECKOUT</Text>
                          </Pressable>
                        </View>
                      </>
                    )}

                    {/* Shared Delete Button */}
                    <Pressable
                      style={styles.btnDelete}
                      onPress={() => {
                        Alert.alert(
                          "Delete Table",
                          "Are you sure you want to remove this table? This cannot be undone.",
                          [
                            { text: "CANCEL", style: "cancel" },
                            {
                              text: "DELETE",
                              style: "destructive",
                              onPress: () => {
                                onDeleteTable(table.id);
                                onClose();
                              },
                            },
                          ],
                        );
                      }}
                    >
                      <Text style={styles.btnDeleteText}>DELETE TABLE</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

// ──────────────────────────────────────────────
// Table Card (Luxury Dashboard Style)
// ──────────────────────────────────────────────
function TableCard({
  table,
  onRename,
  onManage,
  premium,
  pool,
  layoutMode,
}: {
  table: TableData;
  onRename: (name: string) => void;
  onManage: () => void;
  premium?: boolean;
  pool?: boolean;
  layoutMode: LayoutMode;
}) {
  const [editing, setEditing] = useState(false);
  const [localName, setLocalName] = useState(table.name);
  const metrics = getCardMetrics(layoutMode);

  const handleSubmit = () => {
    setEditing(false);
    onRename(localName);
  };

  const strokeColor =
    table.status === "IN PROGRESS"
      ? "#22c55e"
      : "#333333";

  if (layoutMode === "LIST") {
    return (
      <Pressable onPress={onManage}>
        <View style={[styles.listRow, { borderColor: strokeColor }]}>
          <View style={styles.listRowLeft}>
            <View style={[styles.statusDot, { backgroundColor: strokeColor, marginRight: 12 }]} />
            <Text style={styles.listName}>{table.name}</Text>
          </View>
          <View style={styles.listRowRight}>
            <Text style={styles.listStat}>{table.players}</Text>
            <View style={styles.listDivider} />
            <Text style={styles.listStat}>{table.time === "00:00:00" ? "Free" : table.time}</Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={onManage}>
      <View style={[
        styles.luxuryCard,
        {
          borderColor: strokeColor,
          width: metrics.cardWidth,
          padding: layoutMode === "LUXURY" ? 24 : 16,
        }
      ]}>
        {/* Header Row */}
        <View style={styles.cardHeader}>
          {editing ? (
            <TextInput
              style={styles.tableNameInput}
              value={localName}
              onChangeText={setLocalName}
              onBlur={handleSubmit}
              onSubmitEditing={handleSubmit}
              autoFocus
              selectionColor="#22c55e"
              maxLength={20}
            />
          ) : (
            <Pressable onPress={() => setEditing(true)} style={{ flex: 1 }}>
              <Text style={styles.tableName} numberOfLines={1}>{localName}</Text>
            </Pressable>
          )}
          <StatusPill status={table.status} showText={layoutMode === "LUXURY"} />
        </View>

        {/* Table Container */}
        <View style={[styles.tableContainer, { marginBottom: layoutMode === "LUXURY" ? 16 : 8 }]}>
          {pool ? (
            <PoolTable width={metrics.tableWidth} />
          ) : premium ? (
            <PremiumSnookerTable width={metrics.tableWidth} />
          ) : (
            <SnookerTable width={metrics.tableWidth} />
          )}
        </View>

        {/* God View Footer */}
        <View style={styles.godViewFooter}>
          <View style={styles.statItemGod}>
            <Svg width={layoutMode === "LUXURY" ? 16 : 12} height={layoutMode === "LUXURY" ? 16 : 12} viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
               <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
               <Circle cx="9" cy="7" r="4" />
               <Path d="M23 21v-2a4 4 0 0 0-3-3.87" />
               <Path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </Svg>
            <Text style={[styles.statValueGod, layoutMode === "LUXURY" && { fontSize: 14 }]}>{table.players}</Text>
          </View>
          <View style={styles.statItemGod}>
            <Svg width={layoutMode === "LUXURY" ? 16 : 12} height={layoutMode === "LUXURY" ? 16 : 12} viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <Circle cx="12" cy="12" r="10" />
              <Path d="M12 6v6l4 2" />
            </Svg>
            <Text style={[styles.statValueGod, layoutMode === "LUXURY" && { fontSize: 14 }]}>
              {table.time === "00:00:00" ? "Free" : table.time}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

// ──────────────────────────────────────────────
// Bottom Tab Navigation (with animated sliding pill)
// ──────────────────────────────────────────────
function TopTabs({
  activeIndex,
  scrollOffset,
  onTabPress,
  onLongPress,
}: {
  activeIndex: number;
  scrollOffset: Animated.Value;
  onTabPress: (index: number) => void;
  onLongPress: (index: number) => void;
}) {
  const [tabLayouts, setTabLayouts] = useState<{ x: number; width: number }[]>(
    [],
  );

  const handleTabLayout = (index: number, e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setTabLayouts((prev) => {
      const next = [...prev];
      next[index] = { x, width };
      return next;
    });
  };

  // Animated pill position + width
  const allMeasured =
    tabLayouts.length === TABS.length && tabLayouts.every(Boolean);
  const pillStyle = allMeasured
    ? {
        transform: [
          {
            translateX: scrollOffset.interpolate({
              inputRange: TABS.map((_, i) => i),
              outputRange: tabLayouts.map((l) => l.x),
              extrapolate: "clamp",
            }),
          },
        ],
        width: scrollOffset.interpolate({
          inputRange: TABS.map((_, i) => i),
          outputRange: tabLayouts.map((l) => l.width),
          extrapolate: "clamp",
        }),
      }
    : { opacity: 0 };

  return (
    <View style={styles.topTabsRow}>
      {/* Animated pill background */}
      <Animated.View style={[styles.animatedPill, pillStyle]} />
      {TABS.map((tab, index) => {
        const isActive = index === activeIndex;
        return (
          <Pressable
            key={tab}
            style={styles.topTab}
            onLayout={(e) => handleTabLayout(index, e)}
            onPress={() => onTabPress(index)}
            onLongPress={() => onLongPress(index)}
          >
            <Text
              style={[styles.topTabText, isActive && styles.topTabTextActive]}
            >
              {tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ──────────────────────────────────────────────
// Overview Stats (Top of ALL tab)
// ──────────────────────────────────────────────
function OverviewStats({ onPressWaitlist }: { onPressWaitlist?: () => void }) {
  const { generalTables, premiumTables, poolTables, waitlist, sessionHistory } = useStore();
  const router = useRouter();
  const allTables = [...generalTables, ...premiumTables, ...poolTables];
  const activeCountRaw = allTables.filter(t => t.status === "IN PROGRESS").length;
  const availableCountRaw = allTables.filter(t => t.status === "AVAILABLE").length;

  const formatNum = (n: number) => n < 10 ? `0${n}` : `${n}`;

  return (
    <View style={styles.statsContainer}>
      {/* Active Sessions Card */}
      <View style={styles.statBox}>
        <View style={styles.statBoxLeft}>
          <Text style={styles.statBoxLabel}>ACTIVE SESSIONS</Text>
          <Text style={styles.statBoxValue}>{formatNum(activeCountRaw)}</Text>
        </View>
        <View style={styles.statIconWrapper}>
          <Svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#22c55e"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </Svg>
        </View>
      </View>

      {/* Waitlist Card */}
      <Pressable style={styles.statBox} onPress={onPressWaitlist}>
        <View style={styles.statBoxLeft}>
          <Text style={styles.statBoxLabel}>WAITLIST</Text>
          <Text style={styles.statBoxValue}>{formatNum(waitlist.length)}</Text>
        </View>
        <View style={styles.statIconWrapper}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <Circle cx="12" cy="12" r="10" />
            <Path d="M12 6v6l4 2" />
          </Svg>
        </View>
      </Pressable>

      {/* Available Card */}
      <View style={styles.statBox}>
        <View style={styles.statBoxLeft}>
          <Text style={styles.statBoxLabel}>AVAILABLE</Text>
          <Text style={styles.statBoxValue}>{formatNum(availableCountRaw)}</Text>
        </View>
        <View style={styles.statIconWrapper}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <Rect x="3" y="3" width="7" height="7" rx="1" />
            <Rect x="14" y="3" width="7" height="7" rx="1" />
            <Rect x="14" y="14" width="7" height="7" rx="1" />
            <Rect x="3" y="14" width="7" height="7" rx="1" />
          </Svg>
        </View>
      </View>

      {/* History Card */}
      <Pressable style={styles.statBox} onPress={() => router.push({ pathname: '/bookings' as any, params: { initialMode: 'HISTORY' } })}>
        <View style={styles.statBoxLeft}>
          <Text style={styles.statBoxLabel}>HISTORY</Text>
          <Text style={styles.statBoxValue}>{formatNum(sessionHistory.length)}</Text>
        </View>
        <View style={styles.statIconWrapper}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </Svg>
        </View>
      </Pressable>
    </View>
  );
}

function RecentHistory() {
  const { sessionHistory } = useStore();
  const router = useRouter();

  if (sessionHistory.length === 0) return null;

  return (
    <View style={[styles.bookingsContainer, { marginTop: 0, marginBottom: 24 }]}>
      <View style={styles.bookingCardHeader}>
         <Text style={styles.bookingCardTitle}>RECENT GAMES</Text>
         <Pressable onPress={() => router.push({ pathname: '/bookings', params: { initialMode: 'HISTORY' } })}>
           <Text style={styles.viewAllText}>VIEW ALL</Text>
         </Pressable>
      </View>
      {sessionHistory.slice(0, 2).map((s) => (
        <View key={s.id} style={styles.bookingRow}>
          <View style={[styles.bookingPill, { backgroundColor: '#3b82f6' }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.bookingPlayer}>{s.playerName}</Text>
            <Text style={styles.bookingDetail}>{s.tableName} • {s.durationMins}m • ₹{s.totalCost}</Text>
          </View>
          <View style={styles.historyArrow}>
             <Text style={{ color: '#555', fontSize: 16 }}>→</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function BookingsSummary() {
  const { bookings } = useStore();
  const router = useRouter();
  const activeBookings = bookings.filter(
    (booking) => booking.status === "PENDING" || booking.status === "CONFIRMED",
  );

  if (activeBookings.length === 0) return null;

  return (
    <View style={styles.bookingsContainer}>
      <View style={styles.bookingCardHeader}>
         <Text style={styles.bookingCardTitle}>UPCOMING BOOKINGS</Text>
         <Pressable onPress={() => router.push('/bookings')}>
           <Text style={styles.viewAllText}>VIEW ALL</Text>
         </Pressable>
      </View>
      {activeBookings.slice(0, 2).map((b) => (
        <View key={b.id} style={styles.bookingRow}>
          <View style={styles.bookingPill} />
          <View style={{ flex: 1 }}>
            <Text style={styles.bookingPlayer}>{b.playerName}</Text>
            <Text style={styles.bookingDetail}>{b.tableName} • {b.bookingTime}</Text>
          </View>
          <View style={[styles.bookingStatusDot, { backgroundColor: b.status === "CONFIRMED" ? "#22c55e" : "#fbbf24" }]} />
        </View>
      ))}
    </View>
  );
}

// ──────────────────────────────────────────────
// Table Section (header + cards)
// ──────────────────────────────────────────────
interface TableSection {
  title: string;
  tables: TableData[];
  onRename: (id: string, name: string) => void;
  onManageTable: (table: TableData) => void;
  premium?: boolean;
  pool?: boolean;
  onAddTable: () => void;
}

function SectionedTableList({
  sections,
  showStats,
  layoutMode,
  onPressWaitlist,
}: {
  sections: TableSection[];
  showStats?: boolean;
  layoutMode: LayoutMode;
  onPressWaitlist?: () => void;
}) {
  const insets = useSafeAreaInsets();
  // Top padding clears the fixed header, bottom clears the bottom nav
  const topPad = insets.top + 70; // safe area + brand bar height
  const bottomPad = insets.bottom + 80; // safe area + bottom nav height

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: topPad, paddingBottom: bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {showStats && (
        <View>
          <OverviewStats onPressWaitlist={onPressWaitlist} />
          <BookingsSummary />
          <RecentHistory />
        </View>
      )}

      {sections.map((section) => (
        <View key={section.title} style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionLine} />
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionLine} />
            <Pressable onPress={section.onAddTable} style={styles.addTableBtn}>
              <Text style={styles.addTableText}>+ ADD</Text>
            </Pressable>
          </View>
          <View style={[
            styles.cardList,
            layoutMode === "GRID" && { flexDirection: "row", flexWrap: "wrap", gap: 12 }
          ]}>
            {section.tables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                premium={section.premium}
                pool={section.pool}
                onRename={(name) => section.onRename(table.id, name)}
                onManage={() => section.onManageTable(table)}
                layoutMode={layoutMode}
              />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

// ──────────────────────────────────────────────
// Main Container
// ──────────────────────────────────────────────
export default function HomeScreen() {
  const {
    layoutMode, setLayoutMode,
    generalTables, premiumTables, poolTables,
    waitlist, addWaitlist, removeWaitlist,
    updateTable, addTable, deleteTable, tick, startSession, stopSession,
  } = useStore();

  const insets = useSafeAreaInsets();
  const pagerRef = useRef<PagerHandle>(null);
  const [activeTab, setActiveTab] = useState(0);
  const scrollOffset = useRef(new Animated.Value(0)).current;

  const [isWaitlistVisible, setWaitlistVisible] = useState(false);

  const handleTabPress = (index: number) => {
    setActiveTab(index);
    pagerRef.current?.setPage(index);
  };

  const handleLongPress = (_index: number) => {
    const next = (activeTab + 1) % TABS.length;
    setActiveTab(next);
    pagerRef.current?.setPage(next);
  };

  const handlePageSelected = (e: { nativeEvent: { position: number } }) => {
    setActiveTab(e.nativeEvent.position);
  };

  const handlePageScroll = (e: {
    nativeEvent: { position: number; offset: number };
  }) => {
    const { position, offset } = e.nativeEvent;
    scrollOffset.setValue(position + offset);
  };

  const renameTable = (id: string, name: string) => {
    updateTable(id, { name });
  };

  const handleManageTable = (table: TableData) => {
    setSelectedTable(table);
    setModalVisible(true);
  };

  // Selection State
  const [selectedTable, setSelectedTable] = useState<TableData | null>(null);
  const [isModalVisible, setModalVisible] = useState(false);

  // ──────────────────────────────────────────────
  // Live Timer (ticks every 1 second)
  // ──────────────────────────────────────────────
  React.useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  // ──────────────────────────────────────────────
  // Session Actions
  // ──────────────────────────────────────────────
  const handleStartSession = (
    id: string,
    playerName: string,
    rate: number,
    maxPlayers: string,
  ) => {
    const parsedMaxPlayers = Number.parseInt(maxPlayers, 10);
    startSession(id, playerName, rate, Math.max(1, parsedMaxPlayers || 2));
  };

  const getSections = (tabIndex: number) => {
    const baseSections = [
      {
        title: "General Snooker",
        tables: generalTables,
        onRename: renameTable,
        onManageTable: handleManageTable,
        onAddTable: () => addTable("General"),
      },
      {
        title: "Premium Snooker",
        tables: premiumTables,
        onRename: renameTable,
        onManageTable: handleManageTable,
        premium: true,
        onAddTable: () => addTable("Premium"),
      },
      {
        title: "Pool",
        tables: poolTables,
        onRename: renameTable,
        onManageTable: handleManageTable,
        pool: true,
        onAddTable: () => addTable("Pool"),
      },
    ];

    if (tabIndex === 0) {
      return baseSections;
    } else if (tabIndex === 1) {
      return [baseSections[0]];
    } else if (tabIndex === 2) {
      return [baseSections[1]];
    } else if (tabIndex === 3) {
      return [baseSections[2]];
    }
    return [];
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#040404' }}>
        <View style={styles.screen}>
          {/* Swipeable Content */}
          <PagerView
            ref={pagerRef}
            style={styles.pagerView}
            initialPage={0}
            onPageSelected={handlePageSelected}
            onPageScroll={handlePageScroll}
          >
            <View key="0">
              <SectionedTableList
                showStats
                sections={getSections(0)}
                layoutMode={layoutMode}
                onPressWaitlist={() => setWaitlistVisible(true)}
              />
            </View>
            <View key="1">
              <SectionedTableList
                sections={getSections(1)}
                layoutMode={layoutMode}
                onPressWaitlist={() => setWaitlistVisible(true)}
              />
            </View>
            <View key="2">
              <SectionedTableList
                sections={getSections(2)}
                layoutMode={layoutMode}
                onPressWaitlist={() => setWaitlistVisible(true)}
              />
            </View>
            <View key="3">
              <SectionedTableList
                sections={getSections(3)}
                layoutMode={layoutMode}
                onPressWaitlist={() => setWaitlistVisible(true)}
              />
            </View>
          </PagerView>

          {/* Fixed Header (Solid) */}
          <View style={[styles.fixedHeader, { paddingTop: insets.top + 8 }]}>
            <View style={styles.brandRow}>
              <View style={styles.brandIcon}>
                <Text style={styles.brandEmoji}>🎱</Text>
              </View>
              <Text style={styles.brandName}>
                <Text style={styles.brandBold}>SNOOK</Text>
                <Text style={styles.brandLight}>.it</Text>
              </Text>
            </View>

            {/* Layout Switcher */}
            <View style={styles.layoutSwitcher}>
              <Pressable
                onPress={() => setLayoutMode("LUXURY")}
                style={[styles.layoutBtn, layoutMode === "LUXURY" && styles.layoutBtnActive]}
              >
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={layoutMode === "LUXURY" ? "#22c55e" : "#555"} strokeWidth="2.5">
                  <Rect x="3" y="3" width="18" height="18" rx="2" />
                  <Path d="M3 9h18" />
                </Svg>
              </Pressable>
              <Pressable
                onPress={() => setLayoutMode("GRID")}
                style={[styles.layoutBtn, layoutMode === "GRID" && styles.layoutBtnActive]}
              >
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={layoutMode === "GRID" ? "#22c55e" : "#555"} strokeWidth="2.5">
                  <Rect x="3" y="3" width="7" height="7" rx="1" />
                  <Rect x="14" y="3" width="7" height="7" rx="1" />
                  <Rect x="14" y="14" width="7" height="7" rx="1" />
                  <Rect x="3" y="14" width="7" height="7" rx="1" />
                </Svg>
              </Pressable>
              <Pressable
                onPress={() => setLayoutMode("LIST")}
                style={[styles.layoutBtn, layoutMode === "LIST" && styles.layoutBtnActive]}
              >
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={layoutMode === "LIST" ? "#22c55e" : "#555"} strokeWidth="2.5">
                  <Path d="M3 6h18M3 12h18M3 18h18" />
                </Svg>
              </Pressable>
            </View>
          </View>

          {/* Floating Bottom Nav */}
          <View style={[styles.bottomNav, { bottom: Math.max(insets.bottom, 16) }]}>
            <TopTabs
              activeIndex={activeTab}
              scrollOffset={scrollOffset}
              onTabPress={handleTabPress}
              onLongPress={handleLongPress}
            />
          </View>

          {/* Session Management Modal */}
          <ManagementModal
            visible={isModalVisible}
            table={selectedTable}
            onClose={() => setModalVisible(false)}
            onStartSession={handleStartSession}
            onStopSession={stopSession}
            onDeleteTable={deleteTable}
          />
          <WaitlistModal
            visible={isWaitlistVisible}
            waitlist={waitlist}
            onClose={() => setWaitlistVisible(false)}
            onAdd={addWaitlist}
            onRemove={removeWaitlist}
          />
        </View>
      </View>
    );
}

// ──────────────────────────────────────────────
// Waitlist Modal Component
// ──────────────────────────────────────────────
function WaitlistModal({
  visible,
  waitlist,
  onClose,
  onAdd,
  onRemove,
}: {
  visible: boolean;
  waitlist: WaitlistEntry[];
  onClose: () => void;
  onAdd: (name: string, category: "General" | "Premium" | "Pool") => void;
  onRemove: (id: string) => void;
}) {
  const [addMode, setAddMode] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [category, setCategory] = useState<"General" | "Premium" | "Pool">("General");

  const resetForm = () => {
    setPlayerName("");
    setCategory("General");
    setAddMode(false);
  };

  const handleCreate = () => {
    if (!playerName.trim()) return;
    onAdd(playerName.trim(), category);
    resetForm();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const getCatColor = (cat: string) => {
    if (cat === "Premium") return "#a855f7";
    if (cat === "Pool") return "#3b82f6";
    return "#34c759";
  };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%' }}
          >
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalContent}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <Text style={[styles.modalTitle, { marginBottom: 0 }]}>Waitlist</Text>
                  {!addMode && (
                    <Pressable onPress={() => setAddMode(true)} style={styles.addTableBtn}>
                      <Text style={styles.addTableText}>+ ADD</Text>
                    </Pressable>
                  )}
                </View>

                {addMode ? (
                  <View style={{ marginTop: 16 }}>
                    <Text style={styles.inputLabel}>PLAYER NAME</Text>
                    <TextInput
                      style={[styles.modalInput, { marginBottom: 16 }]}
                      placeholder="John Doe"
                      placeholderTextColor="#555"
                      value={playerName}
                      onChangeText={setPlayerName}
                      autoFocus
                    />

                    <Text style={styles.inputLabel}>TABLE CATEGORY</Text>
                    <View style={[styles.modalActions, { marginTop: 0, marginBottom: 16 }]}>
                      {(["General", "Premium", "Pool"] as const).map((cat) => (
                        <Pressable
                          key={cat}
                          style={[
                            styles.btnCancel,
                            category === cat && { backgroundColor: getCatColor(cat) },
                            { paddingVertical: 12, borderRadius: 8 },
                          ]}
                          onPress={() => setCategory(cat)}
                        >
                          <Text
                            style={[
                              styles.btnCancelText,
                              category === cat && { color: "#fff" },
                            ]}
                          >
                            {cat}
                          </Text>
                        </Pressable>
                      ))}
                    </View>


                    <View style={[styles.modalActions, { marginTop: 16 }]}>
                      <Pressable style={styles.btnCancel} onPress={() => setAddMode(false)}>
                        <Text style={styles.btnCancelText}>CANCEL</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.btnStart, !playerName.trim() && { opacity: 0.5 }, { flex: 1.5 }]}
                        onPress={handleCreate}
                        disabled={!playerName.trim()}
                      >
                        <Text style={styles.btnStartText}>ADD</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={{ flexShrink: 1 }}>
                    <ScrollView
                      style={{ flexGrow: 0, marginVertical: 16 }}
                      contentContainerStyle={{ gap: 12 }}
                      showsVerticalScrollIndicator={false}
                    >
                      {waitlist.length === 0 ? (
                        <Text style={[styles.inputLabel, { textAlign: "center", marginVertical: 24 }]}>
                          No one is currently on the waitlist.
                        </Text>
                      ) : (
                        waitlist.map((entry) => (
                          <View key={entry.id} style={styles.waitlistItem}>
                            <View style={{ flex: 1, gap: 4 }}>
                              <Text style={styles.waitlistName}>{entry.playerName}</Text>
                              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                                <View style={[styles.waitlistTag, { borderColor: getCatColor(entry.category) }]}>
                                  <Text style={[styles.waitlistTagText, { color: getCatColor(entry.category) }]}>
                                    {entry.category}
                                  </Text>
                                </View>
                              </View>
                            </View>

                            <Pressable
                              style={styles.waitlistRemoveBtn}
                              onPress={() => onRemove(entry.id)}
                            >
                              <Text style={styles.waitlistRemoveText}>✕</Text>
                            </Pressable>
                          </View>
                        ))
                      )}
                    </ScrollView>

                    <View style={[styles.modalActions, { marginTop: 16 }]}>
                      <Pressable style={[styles.btnCancel, { width: '100%' }]} onPress={handleClose}>
                        <Text style={styles.btnCancelText}>CLOSE</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────
const styles = StyleSheet.create({
  // ── Waitlist Modal Styles ──
  waitlistItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  waitlistName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  waitlistTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  waitlistTagText: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  waitlistRemoveBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  waitlistRemoveText: {
    color: "#ef4444",
    fontSize: 16,
    fontWeight: "900",
  },

  screen: {
    flex: 1,
    backgroundColor: "#040404",
  },
  pagerView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },

  // ── Fixed Header (Solid, top) ──
  fixedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 16,
    backgroundColor: "#040404",
    borderBottomWidth: 1,
    borderBottomColor: "#1a1a1a",
  },
  layoutSwitcher: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#111",
    padding: 4,
    borderRadius: 12,
  },
  layoutBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  layoutBtnActive: {
    backgroundColor: "rgba(34, 197, 94, 0.1)",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  // ── Floating Bottom Nav (iPhone style) ──
  bottomNav: {
    position: "absolute",
    left: 24,
    right: 24,
    zIndex: 100,
    alignItems: "center",
    paddingVertical: 10,
    backgroundColor: "#1a1a1a",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 16,
  },
  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#0d3320",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  brandEmoji: {
    fontSize: 18,
  },
  brandName: {
    flexDirection: "row",
  },
  brandBold: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 2,
  },
  brandLight: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 20,
    fontWeight: "300",
  },

  // ── Overview Stats ──
  statsContainer: {
    marginBottom: 8, // Space before first section header
  },
  statBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0a0a0a",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.03)",
    padding: 24,
    marginBottom: 16,
  },
  statBoxLeft: {
    gap: 4,
  },
  statBoxLabel: {
    color: "#888",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  statBoxValue: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "800",
  },
  statIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#141414",
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Section Headers ──
  topTabsRow: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    position: "relative",
  },
  animatedPill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: "#ffffff",
    borderRadius: 16,
  },
  topTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "transparent",
    zIndex: 1,
  },
  topTabText: {
    color: "#555",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  topTabTextActive: {
    color: "#000000",
    fontWeight: "800",
  },

  // ── Section Headers ──
  sectionBlock: {
    marginBottom: 24,
    marginTop: 8,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#222",
  },
  sectionTitle: {
    color: "#888",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  addTableBtn: {
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(34, 197, 94, 0.2)",
  },
  addTableText: {
    color: "#22c55e",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  // ── Card List ──
  cardList: {
    gap: 12,
  },

  // ── Luxury Card ──
  luxuryCard: {
    backgroundColor: "#0d0d0d",
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },

  // ── Card Header ──
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  // ──────────────────────────────────────────────
  // Management Modal
  // ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: "#111",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  modalTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 8,
  },
  modalDesc: {
    color: "#888",
    fontSize: 14,
    marginBottom: 24,
  },
  inputLabel: {
    color: "#666",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 12,
  },
  modalInput: {
    backgroundColor: "#000",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 12,
    color: "#fff",
    padding: 16,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  btnCancel: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: "#222",
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancelText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
    textAlign: "center",
  },
  btnStart: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: "#22c55e",
    alignItems: "center",
    justifyContent: "center",
  },
  btnStartText: {
    color: "#000",
    fontWeight: "800",
    fontSize: 14,
    textAlign: "center",
  },
  btnStop: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
  },
  btnStopText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
    textAlign: "center",
  },
  btnDelete: {
    marginTop: 24,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    width: "100%",
    alignItems: "center",
  },
  btnDeleteText: {
    color: "#ef4444",
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 1,
  },

  // ── Session Complete (Checkout) Card ──
  checkoutCard: {
    backgroundColor: "#0a0a0a",
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#222",
  },
  checkoutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  checkoutLabel: {
    color: "#888",
    fontSize: 14,
  },
  checkoutValue: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  checkoutDivider: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 8,
  },
  checkoutTotal: {
    color: "#22c55e",
    fontSize: 24,
    fontWeight: "900",
  },
  activeSessionInfo: {
    backgroundColor: "#0a0a0a",
    borderRadius: 16,
    padding: 24,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#222",
  },
  playingForBox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  activeLabel: {
    color: "#888",
    fontSize: 16,
  },
  activeValue: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  costBox: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#333",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  costLabel: {
    color: "#a8a29e",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  costValue: {
    color: "#22c55e",
    fontSize: 24,
    fontWeight: "800",
  },
  tableName: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
  },
  tableNameInput: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
    borderBottomWidth: 1,
    borderBottomColor: "#00ff80",
    paddingBottom: 2,
    paddingHorizontal: 0,
    margin: 0,
  },

  // ── Status Pill ──
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  // ── Table Container ──
  tableContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  statusPillGodView: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  godViewFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    paddingTop: 12,
    gap: 16,
  },
  statItemGod: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statValueGod: {
    color: "#888",
    fontSize: 12,
    fontWeight: "700",
  },

  // ── List View Styles ──
  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0d0d0d",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    width: SCREEN_WIDTH - 32,
  },
  listRowLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  listName: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  listRowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  listStat: {
    color: "#888",
    fontSize: 13,
    fontWeight: "600",
  },
  listDivider: {
    width: 1,
    height: 12,
    backgroundColor: "#333",
  },
  // ── Bookings Summary Card ──
  bookingsContainer: {
    backgroundColor: "#0d0d0d",
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#1a1a1a",
  },
  bookingCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  bookingCardTitle: {
    color: "#666",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  viewAllText: {
    color: "#22c55e",
    fontSize: 10,
    fontWeight: "800",
  },
  bookingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  bookingPill: {
    width: 3,
    height: 30,
    backgroundColor: "#22c55e",
    borderRadius: 2,
  },
  bookingPlayer: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  bookingDetail: {
    color: "#555",
    fontSize: 12,
    fontWeight: "500",
  },
  bookingStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  historyArrow: {
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
