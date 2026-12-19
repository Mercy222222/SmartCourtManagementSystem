import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { X, QrCode, UserPlus, Award, CheckCircle2, ShieldCheck } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { MOCK_CLUBS, MOCK_COURTS, VIETNAM_HOURS_TEMPLATE } from '../constants/mockData';
import { useBookingStore } from '../stores/useBookingStore';
import { showNotice } from '../utils/dialog';

interface StaffPortalModalProps {
  visible: boolean;
  onClose: () => void;
}

export const StaffPortalModal = ({ visible, onClose }: StaffPortalModalProps) => {
  const { bookings, addBooking, selectedDate } = useBookingStore();
  const [activeTab, setActiveTab] = useState<'checkin' | 'walkin' | 'stats'>('checkin');
  const [qrInput, setQrInput] = useState('');
  const [checkedInIds, setCheckedInIds] = useState<string[]>([]);

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [clubId, setClubId] = useState(MOCK_CLUBS[0].id);
  const [selectedTime, setSelectedTime] = useState('18:30');

  const formatVND = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  const club = MOCK_CLUBS.find((c) => c.id === clubId) || MOCK_CLUBS[0];
  const court = MOCK_COURTS.find((c) => c.clubId === club.id) || MOCK_COURTS[0];

  const stats = useMemo(() => {
    const paidBookings = bookings.filter((b) => b.paymentStatus === 'paid');
    const totalRevenue = paidBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    return {
      totalCount: paidBookings.length,
      totalRevenue,
      checkedInCount: checkedInIds.length,
    };
  }, [bookings, checkedInIds]);

  const handleCheckIn = () => {
    const token = qrInput.trim();
    if (!token) {
      showNotice('Thiếu Mã Vé', 'Vui lòng nhập hoặc dán mã QR Token của khách.');
      return;
    }

    const found = bookings.find(
      (b) =>
        b.qrCodeToken.toLowerCase() === token.toLowerCase() ||
        b.id.toLowerCase() === token.toLowerCase()
    );

    if (!found) {
      showNotice('Không Hợp Lệ', 'Không tìm thấy vé đặt sân khớp với mã QR này.');
      return;
    }

    if (found.paymentStatus !== 'paid') {
      showNotice('Vé Đã Hủy', 'Vé này đã bị hủy hoặc hoàn tiền, không thể check-in.');
      return;
    }

    if (checkedInIds.includes(found.id)) {
      showNotice('Đã Check-in Trước Đó', `Vé #${found.id} đã được quét check-in rồi (chống quét lặp).`);
      return;
    }

    setCheckedInIds((prev) => [...prev, found.id]);
    setQrInput('');
    showNotice(
      'Check-in Thành Công!',
      `Khách hàng đã nhận sân ${found.court.name} (${found.startTime} - ${found.endTime}).`
    );
  };

  const handleWalkInBooking = () => {
    if (!guestName.trim()) {
      showNotice('Thiếu Thông Tin', 'Vui lòng nhập tên khách vãng lai / khách Zalo.');
      return;
    }

    const slotTpl =
      VIETNAM_HOURS_TEMPLATE.find((s) => s.startTime === selectedTime) || VIETNAM_HOURS_TEMPLATE[0];

    const isConflict = bookings.some(
      (b) =>
        b.court.id === court.id &&
        b.date === selectedDate &&
        b.startTime === slotTpl.startTime &&
        b.paymentStatus === 'paid'
    );

    if (isConflict) {
      showNotice('Trùng Lịch!', 'Khung giờ này đã có người đặt trên hệ thống online.');
      return;
    }

    const newBooking = {
      id: `WALKIN-${Date.now().toString().slice(-5)}`,
      userId: 'walkin_guest',
      club,
      court,
      date: selectedDate,
      startTime: slotTpl.startTime,
      endTime: slotTpl.endTime,
      totalPrice: court.pricePerHour,
      paymentMethod: 'cash' as const,
      paymentStatus: 'paid' as const,
      qrCodeToken: `SC-WALKIN-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };

    addBooking(newBooking);
    setGuestName('');
    setGuestPhone('');
    showNotice(
      'Đặt Hộ Thành Công!',
      `Đã khóa lịch ${court.name} (${slotTpl.startTime} - ${slotTpl.endTime}) cho khách ${guestName.trim()} và đồng bộ lên lưới giờ online.`
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <ShieldCheck size={20} color={COLORS.emeraldLight} />
              <Text style={styles.title}>Cổng Chủ Sân / Nhân Viên</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'checkin' && styles.tabBtnActive]}
              onPress={() => setActiveTab('checkin')}
            >
              <QrCode size={14} color={activeTab === 'checkin' ? '#FFF' : COLORS.textSecondary} />
              <Text style={[styles.tabText, activeTab === 'checkin' && styles.tabTextActive]}>
                Check-in QR
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'walkin' && styles.tabBtnActive]}
              onPress={() => setActiveTab('walkin')}
            >
              <UserPlus size={14} color={activeTab === 'walkin' ? '#FFF' : COLORS.textSecondary} />
              <Text style={[styles.tabText, activeTab === 'walkin' && styles.tabTextActive]}>
                Đặt Hộ Quầy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'stats' && styles.tabBtnActive]}
              onPress={() => setActiveTab('stats')}
            >
              <Award size={14} color={activeTab === 'stats' ? '#FFF' : COLORS.textSecondary} />
              <Text style={[styles.tabText, activeTab === 'stats' && styles.tabTextActive]}>
                Doanh Thu
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            {activeTab === 'checkin' && (
              <View>
                <Text style={styles.label}>Nhập hoặc chọn nhanh mã vé để Check-in:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="VD: SC-2026-8899 hoặc BK-101"
                  placeholderTextColor={COLORS.textMuted}
                  value={qrInput}
                  onChangeText={setQrInput}
                />
                <TouchableOpacity style={styles.primaryBtn} onPress={handleCheckIn}>
                  <CheckCircle2 size={16} color="#FFF" />
                  <Text style={styles.primaryBtnText}>Xác Nhận Check-in Sân</Text>
                </TouchableOpacity>

                <Text style={[styles.label, { marginTop: 16 }]}>Vé đang hoạt động (chạm để điền nhanh):</Text>
                {bookings
                  .filter((b) => b.paymentStatus === 'paid')
                  .slice(0, 4)
                  .map((b) => {
                    const isDone = checkedInIds.includes(b.id);
                    return (
                      <TouchableOpacity
                        key={b.id}
                        style={styles.quickTicket}
                        onPress={() => setQrInput(b.qrCodeToken)}
                      >
                        <View>
                          <Text style={styles.quickTitle}>
                            {b.court.name} • {b.startTime}
                          </Text>
                          <Text style={styles.quickSub}>{b.qrCodeToken}</Text>
                        </View>
                        <Text style={[styles.badge, isDone && styles.badgeDone]}>
                          {isDone ? 'Đã Check-in' : 'Chờ Check-in'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
              </View>
            )}

            {activeTab === 'walkin' && (
              <View>
                <Text style={styles.label}>Tên khách vãng lai / Zalo:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="VD: Anh Minh (Zalo)"
                  placeholderTextColor={COLORS.textMuted}
                  value={guestName}
                  onChangeText={setGuestName}
                />

                <Text style={styles.label}>Số điện thoại:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="090xxxxxxx"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                  value={guestPhone}
                  onChangeText={setGuestPhone}
                />

                <Text style={styles.label}>Chọn chi nhánh ({court.name}):</Text>
                <View style={styles.chipRow}>
                  {MOCK_CLUBS.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[styles.chip, clubId === c.id && styles.chipActive]}
                      onPress={() => setClubId(c.id)}
                    >
                      <Text style={[styles.chipText, clubId === c.id && styles.textWhite]}>
                        {c.city}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Khung giờ ({selectedDate}):</Text>
                <View style={styles.chipRow}>
                  {['17:00', '18:30', '20:00', '21:30'].map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.chip, selectedTime === t && styles.chipActive]}
                      onPress={() => setSelectedTime(t)}
                    >
                      <Text style={[styles.chipText, selectedTime === t && styles.textWhite]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity style={styles.primaryBtn} onPress={handleWalkInBooking}>
                  <UserPlus size={16} color="#FFF" />
                  <Text style={styles.primaryBtnText}>Đặt Hộ & Khóa Lịch Online</Text>
                </TouchableOpacity>
              </View>
            )}

            {activeTab === 'stats' && (
              <View style={styles.statsWrap}>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Tổng đơn hợp lệ</Text>
                  <Text style={styles.statVal}>{stats.totalCount} lượt</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Doanh thu ghi nhận</Text>
                  <Text style={[styles.statVal, { color: COLORS.emeraldLight }]}>
                    {formatVND(stats.totalRevenue)}
                  </Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Đã Check-in tại quầy</Text>
                  <Text style={[styles.statVal, { color: COLORS.padelOrange }]}>
                    {stats.checkedInCount} vé
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.cardBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingBottom: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.cardSecondary,
  },
  tabBtnActive: {
    backgroundColor: COLORS.emerald,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#FFF',
  },
  content: {
    padding: 20,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.cardSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 14,
  },
  primaryBtn: {
    backgroundColor: COLORS.emerald,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  quickTicket: {
    backgroundColor: COLORS.cardSecondary,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  quickSub: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  badge: {
    color: COLORS.padelOrange,
    fontSize: 11,
    fontWeight: '700',
  },
  badgeDone: {
    color: COLORS.emeraldLight,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.cardSecondary,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  chipActive: {
    backgroundColor: COLORS.emerald,
    borderColor: COLORS.emeraldLight,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  textWhite: {
    color: '#FFF',
  },
  statsWrap: {
    gap: 12,
  },
  statCard: {
    backgroundColor: COLORS.cardSecondary,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  statVal: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
});
