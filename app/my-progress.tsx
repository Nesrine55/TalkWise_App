import { StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const screenWidth = Dimensions.get('window').width;

export default function ProgressDashboardScreen() {
  // Mock data - replace with actual user data
  const empathyScore = 85;
  const weeklyData = [
    { day: 'Mon', score: 75 },
    { day: 'Tue', score: 78 },
    { day: 'Wed', score: 82 },
    { day: 'Thu', score: 80 },
    { day: 'Fri', score: 85 },
    { day: 'Sat', score: 88 },
    { day: 'Sun', score: 85 },
  ];

  const aiTips = [
    {
      icon: 'lightbulb-o',
      color: '#FFD56B',
      title: 'Active Listening',
      tip: 'Try to understand the other person\'s perspective before responding. This shows respect and builds trust.',
    },
    {
      icon: 'heart',
      color: '#FF8B94',
      title: 'Express Gratitude',
      tip: 'Thank people for their time and help. A simple "thank you" can make someone\'s day better!',
    },
    {
      icon: 'comments',
      color: '#95E1A5',
      title: 'Ask Questions',
      tip: 'Show interest by asking thoughtful questions. It demonstrates that you care about what others are saying.',
    },
  ];

  const maxScore = Math.max(...weeklyData.map(d => d.score));

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>My Progress 📊</Text>
          <Text style={styles.subtitle}>
            Track your communication skills journey
          </Text>
        </View>

        {/* Empathy Score Card */}
        <View style={styles.scoreCard}>
          <View style={styles.scoreHeader}>
            <FontAwesome name="star" size={24} color="#FFD56B" />
            <Text style={styles.scoreTitle}>Empathy Score</Text>
          </View>
          <View style={styles.scoreContent}>
            <Text style={styles.scoreValue}>{empathyScore}</Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${empathyScore}%` }]} />
          </View>
          <Text style={styles.scoreMessage}>
            {empathyScore >= 80 ? '🎉 Excellent work!' : empathyScore >= 60 ? '👍 Great progress!' : '💪 Keep practicing!'}
          </Text>
        </View>

        {/* Weekly Progress Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <FontAwesome name="line-chart" size={20} color="#6B9BFF" />
            <Text style={styles.chartTitle}>Weekly Progress</Text>
          </View>
          <View style={styles.chart}>
            {weeklyData.map((data, index) => (
              <View key={index} style={styles.chartBar}>
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      { height: `${(data.score / maxScore) * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.dayLabel}>{data.day}</Text>
                <Text style={styles.scoreLabel}>{data.score}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* AI Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>AI Tips for You 💡</Text>
          {aiTips.map((tip, index) => (
            <View key={index} style={styles.tipCard}>
              <View style={[styles.tipIcon, { backgroundColor: tip.color }]}>
                <FontAwesome name={tip.icon as any} size={24} color="#fff" />
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipText}>{tip.tip}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#E8F4FF' }]}>
            <FontAwesome name="gamepad" size={28} color="#6B9BFF" />
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Scenarios Completed</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#FFF5E8' }]}>
            <FontAwesome name="check-circle" size={28} color="#FFD56B" />
            <Text style={styles.statValue}>8</Text>
            <Text style={styles.statLabel}>Perfect Responses</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginTop: 10,
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  scoreCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  scoreTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  scoreContent: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 16,
  },
  scoreValue: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#6B9BFF',
  },
  scoreMax: {
    fontSize: 24,
    color: '#999',
    marginLeft: 4,
  },
  progressBar: {
    height: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6B9BFF',
    borderRadius: 6,
  },
  scoreMessage: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 180,
    paddingBottom: 40,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barContainer: {
    width: '80%',
    height: 120,
    justifyContent: 'flex-end',
  },
  bar: {
    backgroundColor: '#6B9BFF',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    minHeight: 10,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
    color: '#666',
  },
  scoreLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  tipsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  tipCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  tipIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
    color: '#666',
  },
});
