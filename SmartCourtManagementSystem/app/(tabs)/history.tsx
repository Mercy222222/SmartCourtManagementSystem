import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ticket, QrCode, MapPin, Calendar, Clock, CheckCircle2, Award, X } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';
import { useBookingStore } from '../../stores/useBookingStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useLanguageStore } from '../../stores/useLanguageStore';
import { apiService } from '../../services/api';
import { QRCodeModal } from '../../components/QRCodeModal';
import { showConfirm, showNotice } from '../../utils/dialog';
import { Booking, CoachingBooking } from '../../types';

export default function HistoryScreen() {
  const { bookings, coachingBookings, cancelBooking } = useBookingStore();
  const { updateWallet } = useAuthStore();
  const { addNotification } = useNotificationStore();
  const { t } = useLanguageStore();

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [activeTab, setActiveTab] = useState<'court' | 'coach'>('court');

  const formatVND = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const handleCancelBooking = (item: Booking) => {
    showConfirm(
      'Xác Nhận Hủy Sân',
      `Chính sách hoàn tiền Smart Court:\n• Trước > 6 giờ: Hoàn 100%\n• Trước 2 – 6 giờ: Hoàn 50%\n• Dưới 2 giờ: Không hoàn tiền\n\nBạn chắc chắn muốn hủy lịch ${item.court.name} (${item.startTime} - ${item.endTime})?`,
      async () => {
        const { refundAmount, refundPercent } = cancelBooking(item.id);
        try {
          await apiService.cancelBooking(item.id);
        } catch {
          // Local state already updated as offline fallback
        }
        if (refundAmount > 0) {
          updateWallet(
            refundAmount,
            `Hoàn ${refundPercent}% hủy sân ${item.court.name} (#${item.id})`,
            'Ví Smart Court'
          );
        }
        addNotification({
          title: 'Đã Hủy Lịch Đặt Sân',
          titleEn: 'Booking Cancelled',
          message:
            refundAmount > 0
              ? `Đã hủy lịch ${item.court.name} và hoàn ${formatVND(refundAmount)} (${refundPercent}%) vào ví.`
              : `Đã hủy lịch ${item.court.name}. Không áp dụng hoàn tiền do dưới 2 giờ trước giờ chơi.`,
          messageEn: `Cancelled booking at ${item.court.name}. Refund: ${formatVND(refundAmount)}.`,
          type: 'system',
        });
        showNotice(
          'Đã Hủy Thành Công',
          refundAmount > 0
            ? `Đã hoàn ${formatVND(refundAmount)} (${refundPercent}%) vào ví thành viên của bạn.`
            : 'Lịch đặt sân đã được hủy (không hoàn tiền do sát giờ chơi).'
        );
      },
      'Hủy Sân',
      'Giữ Lịch',
      true
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.ticketsTitle}</Text>
        <Text style={styles.subtitle}>{t.ticketsSubtitle}</Text>

        {/* Tab Filter */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'court' && styles.tabBtnActive]}
            onPress={() => setActiveTab('court')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'court' && styles.tabBtnTextActive]}>
              Vé Đặt Sân ({bookings.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'coach' && styles.tabBtnActive]}
            onPress={() => setActiveTab('coach')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'coach' && styles.tabBtnTextActive]}>
              Lịch Học HLV ({coachingBookings.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'court' ? (
          bookings.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ticket size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>{t.noTickets}</Text>
            </View>
          ) : (
            bookings.map((item) => (
              <View key={item.id} style={styles.ticketCard}>
                <View style={styles.ticketHeader}>
                  <View style={styles.statusRow}>
                    {item.paymentStatus === 'paid' ? (
                      <>
                        <CheckCircle2 size={14} color={COLORS.emerald} />
                        <Text style={styles.statusText}>{t.statusPaidValid}</Text>
                      </>
                    ) : (
                      <>
                        <X size={14} color="#EF4444" />
                        <Text style={[styles.statusText, { color: '#EF4444' }]}>
                          {item.paymentStatus === 'refunded' ? 'ĐÃ HỦY & HOÀN TIỀN' : 'ĐÃ HỦY'}
                        </Text>
                      </>
                    )}
                  </View>
                  <Text style={styles.ticketId}>#{item.id}</Text>
                </View>

                <Text style={styles.courtName}>{item.court.name}</Text>

                <View style={styles.clubLocRow}>
                  <MapPin size={13} color={COLORS.textSecondary} />
                  <Text style={styles.clubName}>{item.club.name}</Text>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.tag}>
                    <Calendar size={13} color={COLORS.emeraldLight} />
                    <Text style={styles.tagText}>{item.date}</Text>
                  </View>
                  <View style={styles.tag}>
                    <Clock size={13} color={COLORS.emeraldLight} />
                    <Text style={styles.tagText}>{item.startTime} - {item.endTime}</Text>
                  </View>
                </View>

                <View style={styles.ticketFooter}>
                  <View>
                    <Text style={styles.priceLabel}>Tổng tiền:</Text>
                    <Text style={styles.priceVal}>{formatVND(item.totalPrice)}</Text>
                  </View>

                  {item.paymentStatus === 'paid' && (
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity
                        style={[styles.qrBtn, { backgroundColor: 'rgba(239, 68, 68, 0.15)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.4)' }]}
                        onPress={() => handleCancelBooking(item)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.qrBtnText, { color: '#EF4444' }]}>Hủy Sân</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.qrBtn}
                        onPress={() => setSelectedBooking(item)}
                        activeOpacity={0.8}
                      >
                        <QrCode size={16} color="#FFF" />
                        <Text style={styles.qrBtnText}>{t.openQrBtn}</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            ))
          )
        ) : (
          /* Coaching Sessions History */
          coachingBookings.length === 0 ? (
            <View style={styles.emptyBox}>
              <Award size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>Chưa có buổi học HLV nào được đặt</Text>
            </View>
          ) : (
            coachingBookings.map((cBooking) => (
              <View key={cBooking.id} style={styles.ticketCard}>
                <View style={styles.ticketHeader}>
                  <View style={styles.statusRow}>
                    <CheckCircle2 size={14} color={COLORS.padelOrange} />
                    <Text style={[styles.statusText, { color: COLORS.padelOrange }]}>
                      LỊCH HỌC HLV ĐÃ XÁC NHẬN
                    </Text>
                  </View>
                  <Text style={styles.ticketId}>#{cBooking.id}</Text>
                </View>

                <Text style={styles.courtName}>{cBooking.coach.name}</Text>
                <Text style={styles.coachTitleSub}>{cBooking.coach.title}</Text>

                <View style={styles.clubLocRow}>
                  <MapPin size={13} color={COLORS.textSecondary} />
                  <Text style={styles.clubName}>{cBooking.club.name}</Text>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.tag}>
                    <Calendar size={13} color={COLORS.emeraldLight} />
                    <Text style={styles.tagText}>{cBooking.date}</Text>
                  </View>
                  <View style={styles.tag}>
                    <Clock size={13} color={COLORS.emeraldLight} />
                    <Text style={styles.tagText}>{cBooking.timeSlot}</Text>
                  </View>
                </View>

                <View style={styles.ticketFooter}>
                  <View>
                    <Text style={styles.priceLabel}>Học phí HLV:</Text>
                    <Text style={styles.priceVal}>{formatVND(cBooking.totalPrice)}</Text>
                  </View>

                  <View style={styles.hotlineTag}>
                    <Text style={styles.hotlineTagText}>Hotline: {cBooking.coach.phone}</Text>
                  </View>
                </View>
              </View>
            ))
          )
        )}
      </ScrollView>

      {/* QR Code Modal Check-in Pass */}
      <QRCodeModal
        visible={!!selectedBooking}
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 10,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.emerald,
  },
  tabBtnText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  tabBtnTextActive: {
    color: '#FFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 8,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  ticketCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    color: COLORS.emeraldLight,
    fontSize: 11,
    fontWeight: '800',
  },
  ticketId: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  courtName: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 2,
  },
  coachTitleSub: {
    color: COLORS.emeraldLight,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  clubLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  clubName: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.cardSecondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.cardSecondary,
    paddingTop: 12,
  },
  priceLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  priceVal: {
    color: COLORS.emeraldLight,
    fontSize: 16,
    fontWeight: '800',
  },
  qrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.emerald,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  qrBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  hotlineTag: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  hotlineTagText: {
    color: COLORS.padelOrange,
    fontSize: 11,
    fontWeight: '700',
  },
});
