import { useStore } from '@/store/useStore';
import type { Booking, PastSession, TableData } from '@/types/domain';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

export default function BookingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { initialMode } = useLocalSearchParams<{ initialMode?: 'ACTIVE' | 'HISTORY' }>();
  const {
    bookings,
    addBooking,
    removeBooking,
    updateBookingStatus,
    generalTables,
    premiumTables,
    poolTables,
    sessionHistory
  } = useStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [viewMode, setViewMode] = useState<'ACTIVE' | 'HISTORY'>(initialMode || 'ACTIVE');

  useEffect(() => {
    if (initialMode) {
      setViewMode(initialMode);
    }
  }, [initialMode]);

  const [playerName, setPlayerName] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [selectedTable, setSelectedTable] = useState<TableData | null>(null);

  const allTables = [...generalTables, ...premiumTables, ...poolTables];

  const handleAddBooking = () => {
    const trimmedPlayerName = playerName.trim();
    const trimmedBookingTime = bookingTime.trim();
    if (!trimmedPlayerName || !trimmedBookingTime || !selectedTable) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    addBooking(trimmedPlayerName, selectedTable.id, selectedTable.name, trimmedBookingTime);
    setModalVisible(false);
    setPlayerName('');
    setBookingTime('');
    setSelectedTable(null);
  };

  const activeBookings = bookings.filter((b: Booking) => b.status === 'PENDING' || b.status === 'CONFIRMED');
  const pastBookings = bookings.filter((b: Booking) => b.status === 'CANCELLED' || b.status === 'COMPLETED');

  return (
    <View style={{ flex: 1, backgroundColor: '#040404' }}>
        <View style={[styles.container, { paddingTop: insets.top + 20, paddingBottom: 80 }]}>
          <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable onPress={() => router.push('/')} style={styles.backButton}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M15 18l-6-6 6-6" />
              </Svg>
            </Pressable>
            <Text style={styles.title}>Bookings</Text>
          </View>
          {viewMode === 'ACTIVE' && (
            <Pressable style={styles.addButton} onPress={() => setModalVisible(true)}>
              <Text style={styles.addButtonText}>+ NEW BOOKING</Text>
            </Pressable>
          )}
        </View>

        {/* View Switcher */}
        <View style={styles.viewSwitcher}>
          <Pressable
            style={[styles.viewBtn, viewMode === 'ACTIVE' && styles.viewBtnActive]}
            onPress={() => setViewMode('ACTIVE')}
          >
            <Text style={[styles.viewBtnText, viewMode === 'ACTIVE' && styles.viewBtnTextActive]}>ACTIVE</Text>
          </Pressable>
          <Pressable
            style={[styles.viewBtn, viewMode === 'HISTORY' && styles.viewBtnActive]}
            onPress={() => setViewMode('HISTORY')}
          >
            <Text style={[styles.viewBtnText, viewMode === 'HISTORY' && styles.viewBtnTextActive]}>HISTORY</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {viewMode === 'ACTIVE' ? (
            activeBookings.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No active bookings yet</Text>
              </View>
            ) : (
              activeBookings.map((booking: Booking) => (
                <View key={booking.id} style={styles.bookingCard}>
                  <View style={styles.bookingInfo}>
                    <Text style={styles.playerName}>{booking.playerName}</Text>
                    <Text style={styles.tableName}>{booking.tableName} • {booking.bookingTime}</Text>
                  </View>
                  <View style={styles.actions}>
                    <Pressable
                      style={[styles.statusToggle, { backgroundColor: booking.status === 'CONFIRMED' ? '#22c55e20' : '#333' }]}
                      onPress={() => updateBookingStatus(booking.id, booking.status === 'CONFIRMED' ? 'PENDING' : 'CONFIRMED')}
                    >
                      <Text style={[styles.statusText, { color: booking.status === 'CONFIRMED' ? '#22c55e' : '#888' }]}>
                        {booking.status}
                      </Text>
                    </Pressable>
                    {booking.status === 'CONFIRMED' && (
                      <Pressable
                        style={[styles.statusToggle, { backgroundColor: '#3b82f620' }]}
                        onPress={() => updateBookingStatus(booking.id, 'COMPLETED')}
                      >
                        <Text style={[styles.statusText, { color: '#3b82f6' }]}>DONE</Text>
                      </Pressable>
                    )}
                    <Pressable onPress={() => updateBookingStatus(booking.id, 'CANCELLED')}>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </Svg>
                    </Pressable>
                  </View>
                </View>
              ))
            )
          ) : (
            <View style={{ gap: 20 }}>
              {/* Session History Section */}
              <View>
                <Text style={styles.sectionTitle}>PAST GAMES</Text>
                {sessionHistory.length === 0 ? (
                  <Text style={styles.emptyText}>No past games found</Text>
                ) : (
                  sessionHistory.map((session: PastSession) => (
                    <View key={session.id} style={styles.historyCard}>
                      <View style={styles.bookingInfo}>
                        <Text style={styles.playerName}>{session.playerName}</Text>
                        <Text style={styles.tableName}>{session.tableName} • {session.durationMins} mins</Text>
                      </View>
                      <View style={styles.costBadge}>
                        <Text style={styles.costText}>₹{session.totalCost}</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>

              {/* Past Bookings Section */}
              <View>
                <Text style={styles.sectionTitle}>PAST BOOKINGS</Text>
                {pastBookings.length === 0 ? (
                  <Text style={styles.emptyText}>No past bookings found</Text>
                ) : (
                  pastBookings.map((booking: Booking) => (
                    <View key={booking.id} style={[styles.bookingCard, { opacity: 0.6 }]}>
                      <View style={styles.bookingInfo}>
                        <Text style={styles.playerName}>{booking.playerName}</Text>
                        <Text style={styles.tableName}>{booking.tableName} • {booking.status}</Text>
                      </View>
                      <Pressable onPress={() => removeBooking(booking.id)}>
                        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </Svg>
                      </Pressable>
                    </View>
                  ))
                )}
              </View>
            </View>
          )}
        </ScrollView>

        <Modal visible={modalVisible} animationType="slide" transparent>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContent}>
                <Text style={styles.modalTitle}>New Booking</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Player Name"
                  placeholderTextColor="#666"
                  value={playerName}
                  onChangeText={setPlayerName}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Booking Time (e.g. 8:00 PM)"
                  placeholderTextColor="#666"
                  value={bookingTime}
                  onChangeText={setBookingTime}
                />

                <Text style={styles.label}>Select Table</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tableSelector}>
                  {allTables.map((t) => (
                    <Pressable
                      key={t.id}
                      style={[styles.tableChip, selectedTable?.id === t.id && styles.tableChipActive]}
                      onPress={() => setSelectedTable(t)}
                    >
                      <Text style={[styles.tableChipText, selectedTable?.id === t.id && styles.tableChipTextActive]}>
                        {t.name}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>

                <View style={styles.modalButtons}>
                  <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>
                  <Pressable style={styles.confirmButton} onPress={handleAddBooking}>
                    <Text style={styles.confirmButtonText}>Confirm</Text>
                  </Pressable>
                </View>
              </KeyboardAvoidingView>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
        </View>
      </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#040404',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  addButton: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 12,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#444',
    fontSize: 16,
  },
  bookingCard: {
    backgroundColor: '#0d0d0d',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1a1a1a',
  },
  bookingInfo: {
    flex: 1,
  },
  playerName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  tableName: {
    color: '#888',
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statusToggle: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  viewSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#111',
    padding: 4,
    borderRadius: 12,
    marginBottom: 24,
  },
  viewBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  viewBtnActive: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  viewBtnText: {
    color: '#555',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  viewBtnTextActive: {
    color: '#22c55e',
  },
  sectionTitle: {
    color: '#444',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  historyCard: {
    backgroundColor: '#0a0a0a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  costBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  costText: {
    color: '#22c55e',
    fontWeight: '800',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0d0d0d',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
  },
  label: {
    color: '#888',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 8,
  },
  tableSelector: {
    marginBottom: 24,
  },
  tableChip: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginRight: 8,
  },
  tableChipActive: {
    backgroundColor: '#22c55e',
  },
  tableChipText: {
    color: '#888',
    fontWeight: '600',
  },
  tableChipTextActive: {
    color: '#000',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#22c55e',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#000',
    fontWeight: '700',
  },
});
