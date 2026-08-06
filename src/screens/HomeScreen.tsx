import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import SafeScreen from '../components/SafeScreen';
import {
  Menu,
  Wallet,
  Play,
  Download,
  User,
  Banknote,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Trophy,
  Star,
} from 'lucide-react-native';
import {COLORS} from '../constants/colors';
import {DUMMY_LIVE_RESULTS} from '../constants/dummyData';
import {useGetDPBossLiveQuery, useGetBalanceQuery} from '../services/api';

const HomeScreen = ({navigation}: any) => {
  const {data: liveResults, isLoading, isError, refetch} = useGetDPBossLiveQuery(
    undefined,
    {pollingInterval: 60000},
  );
  const {data: walletData, refetch: refetchWallet} = useGetBalanceQuery(undefined);
  const [refreshing, setRefreshing] = React.useState(false);

  const displayResults =
    isLoading || isError || !liveResults?.length ? DUMMY_LIVE_RESULTS : liveResults;

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchWallet()]);
    setRefreshing(false);
  };

  const balance = walletData?.balance ?? 0;

  return (
    <SafeScreen style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="light-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }>
        <View style={styles.headerShell}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.iconButton} onPress={() => navigation.openDrawer()}>
              <Menu size={22} color={COLORS.white} />
            </TouchableOpacity>
            <View style={styles.titleGroup}>
              <Text style={styles.kicker}>Premium Matka Panel</Text>
              <Text style={styles.logoText}>Matka Bro</Text>
            </View>
            <TouchableOpacity style={styles.walletChip}>
              <Wallet size={16} color={COLORS.white} />
              <Text style={styles.walletText}>₹{balance.toLocaleString()}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View style={styles.livePill}>
                <Sparkles size={12} color={COLORS.primary} />
                <Text style={styles.livePillText}>Live in real time</Text>
              </View>
              <View style={styles.securityPill}>
                <ShieldCheck size={12} color={COLORS.white} />
                <Text style={styles.securityPillText}>Secure access</Text>
              </View>
            </View>

            <Text style={styles.heroTitle}>Fast results, clean UI, and a smoother betting flow.</Text>
            <Text style={styles.heroSubtitle}>
              Daily markets, live updates, and instant wallet actions in one premium dashboard.
            </Text>

            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Trophy size={16} color={COLORS.primary} />
                <Text style={styles.heroStatValue}>24</Text>
                <Text style={styles.heroStatLabel}>Markets</Text>
              </View>
              <View style={styles.heroStat}>
                <Star size={16} color={COLORS.primary} />
                <Text style={styles.heroStatValue}>99%</Text>
                <Text style={styles.heroStatLabel}>Uptime</Text>
              </View>
              <View style={styles.heroStat}>
                <Banknote size={16} color={COLORS.primary} />
                <Text style={styles.heroStatValue}>₹{balance.toLocaleString()}</Text>
                <Text style={styles.heroStatLabel}>Balance</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.actionGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Funds', {screen: 'AddFunds'})}>
            <View style={styles.actionIconWrap}>
              <Wallet size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionTitle}>Add Fund</Text>
            <Text style={styles.actionSubtitle}>Instant wallet top-up</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Funds', {screen: 'Withdraw'})}>
            <View style={styles.actionIconWrap}>
              <Download size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionTitle}>Withdraw</Text>
            <Text style={styles.actionSubtitle}>Fast payout flow</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.openDrawer()}>
            <View style={styles.actionIconWrap}>
              <User size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionTitle}>Profile</Text>
            <Text style={styles.actionSubtitle}>Account details</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <View style={styles.actionIconWrap}>
              <Banknote size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionTitle}>Game Rate</Text>
            <Text style={styles.actionSubtitle}>See market rates</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.whatsappButton}>
          <View style={styles.whatsappIconWrap}>
            <MessageCircle size={18} color={COLORS.white} />
          </View>
          <View style={styles.whatsappTextGroup}>
            <Text style={styles.whatsappLabel}>24x7 Support</Text>
            <Text style={styles.whatsappText}>+919876543210</Text>
          </View>
          <ChevronRight size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Live Results</Text>
          <Text style={styles.sectionHint}>Updated every 60 seconds</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading results...</Text>
          </View>
        ) : (
          displayResults.map((result: any) => (
            <View key={result._id} style={styles.gameCard}>
              <View style={styles.gameHeaderRow}>
                <View>
                  <Text style={styles.gameName}>{result.market}</Text>
                  <Text style={styles.gameDate}>{result.date}</Text>
                </View>
                <View style={styles.resultBadge}>
                  <Text style={styles.resultBadgeLabel}>Result</Text>
                  <Text style={styles.gameResult}>{result.result || '---'}</Text>
                </View>
              </View>

              <View style={styles.timeRow}>
                <View style={styles.timeChip}>
                  <Text style={styles.timeLabel}>Open</Text>
                  <Text style={styles.timeValue}>{result.openTime ? result.openTime : 'Bids'}</Text>
                </View>
                <View style={styles.timeChip}>
                  <Text style={styles.timeLabel}>Close</Text>
                  <Text style={styles.timeValue}>{result.closeTime ? result.closeTime : 'Bids'}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.playButton}>
                <Play size={16} color={COLORS.white} />
                <Text style={styles.playButtonText}>Play Game</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <View style={{height: 96}} />
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  scroll: {flex: 1},
  scrollContent: {paddingBottom: 24},
  headerShell: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
  },
  headerRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  titleGroup: {flex: 1},
  kicker: {
    color: COLORS.textTertiary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  logoText: {color: COLORS.white, fontSize: 22, fontWeight: '900', marginTop: 2},
  walletChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },
  walletText: {color: COLORS.white, fontSize: 13, fontWeight: '800'},
  heroCard: {
    marginTop: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 28,
    padding: 18,
    shadowColor: COLORS.black,
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: {width: 0, height: 10},
    elevation: 12,
  },
  heroTopRow: {flexDirection: 'row', justifyContent: 'space-between', gap: 10},
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  livePillText: {color: COLORS.primary, fontSize: 11, fontWeight: '800'},
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  securityPillText: {color: COLORS.white, fontSize: 11, fontWeight: '800'},
  heroTitle: {
    color: COLORS.textPrimary,
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '900',
    marginTop: 14,
  },
  heroSubtitle: {color: COLORS.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 10},
  heroStats: {flexDirection: 'row', gap: 10, marginTop: 16},
  heroStat: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  heroStatValue: {color: COLORS.textPrimary, fontSize: 18, fontWeight: '900', marginTop: 8},
  heroStatLabel: {color: COLORS.textSecondary, fontSize: 11, fontWeight: '700', marginTop: 2},
  actionGrid: {
    paddingHorizontal: 16,
    paddingTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  actionCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 16,
    marginBottom: 2,
    shadowColor: COLORS.black,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
  },
  actionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight,
    marginBottom: 12,
  },
  actionTitle: {color: COLORS.textPrimary, fontSize: 15, fontWeight: '800'},
  actionSubtitle: {color: COLORS.textSecondary, fontSize: 12, marginTop: 4},
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 22,
    padding: 14,
    gap: 12,
    shadowColor: COLORS.black,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
  },
  whatsappIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green,
  },
  whatsappTextGroup: {flex: 1},
  whatsappLabel: {
    color: COLORS.textTertiary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  whatsappText: {fontSize: 15, fontWeight: '900', color: COLORS.textPrimary, marginTop: 2},
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {fontSize: 18, fontWeight: '900', color: COLORS.white},
  sectionHint: {fontSize: 12, color: COLORS.textTertiary},
  gameCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 24,
    padding: 16,
    shadowColor: COLORS.black,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
  },
  gameHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  gameName: {fontSize: 18, fontWeight: '900', color: COLORS.textPrimary},
  gameDate: {fontSize: 12, color: COLORS.textSecondary, marginTop: 4},
  resultBadge: {
    minWidth: 92,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
  },
  resultBadgeLabel: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  gameResult: {fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, marginTop: 2},
  timeRow: {flexDirection: 'row', gap: 10, marginTop: 14},
  timeChip: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  timeLabel: {
    fontSize: 11,
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  timeValue: {marginTop: 4, fontSize: 14, fontWeight: '800', color: COLORS.textPrimary},
  playButton: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 18,
    gap: 8,
  },
  playButtonText: {color: COLORS.white, fontSize: 14, fontWeight: '900'},
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});

export default HomeScreen;
