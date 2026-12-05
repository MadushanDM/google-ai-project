import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/styles';

const URGENCY_FILTERS = ['All', 'High', 'Medium', 'Standard'];

const URGENCY_STYLES = {
  High: {
    badgeBg: COLORS.dangerLight,
    badgeBorder: COLORS.danger,
    textColor: COLORS.danger,
    label: 'High Urgency',
  },
  Medium: {
    badgeBg: '#FEF3DF',
    badgeBorder: COLORS.accent,
    textColor: '#9A5B09',
    label: 'Medium Urgency',
  },
  Standard: {
    badgeBg: COLORS.lightGreen,
    badgeBorder: COLORS.primary,
    textColor: COLORS.primary,
    label: 'Standard Priority',
  },
};

function buildSampleRecommendations(items = []) {
  if (!items || items.length === 0) {
    return [
      {
        id: 'sample-rec-1',
        produceName: 'Surplus Leafy Greens (Sample)',
        location: 'Nuwara Eliya',
        urgency: 'High',
        suggestedCategories: ['Restaurants & Cafes', 'Local Markets'],
        reason:
          'Leafy greens have a short shelf life and sample listings marked Surplus Rescue benefit from same-day bulk pickup.',
        rescueActions: [
          'Offer a 15% same-day bundle for local kitchens',
          'Notify nearby market vendors for morning collection',
        ],
        categoryTag: 'Vegetables',
      },
      {
        id: 'sample-rec-2',
        produceName: 'Ripe Seasonal Fruits (Sample)',
        location: 'Colombo',
        urgency: 'Medium',
        suggestedCategories: ['Households', 'Juice & Smoothie Bars'],
        reason:
          'Ripening fruit harvests sell faster when split into family-sized 2–5 kg rescue packs.',
        rescueActions: [
          'Highlight harvest date and sweetness in listing notes',
          'Group into 3 kg household rescue packs',
        ],
        categoryTag: 'Fruits',
      },
    ];
  }

  return items.slice(0, 4).map((item, idx) => {
    const isSurplus = item.qualityGrade === 'Surplus Rescue';
    const isMediumQty = Number(item.quantityKg) >= 40;
    const urgency = isSurplus ? 'High' : isMediumQty ? 'Medium' : 'Standard';

    const suggestedCategories =
      item.category === 'Vegetables'
        ? ['Restaurants & Cafes', 'Local Markets', 'Households']
        : item.category === 'Fruits'
          ? ['Juice & Smoothie Bars', 'Households', 'Community Kitchens']
          : ['Local Grocers', 'Wholesalers', 'Community Pantries'];

    const reason = isSurplus
      ? `Sample listing "${item.name}" (${item.quantityKg} kg in ${item.location}) is tagged Surplus Rescue and available until ${item.availableUntil}.`
      : `Sample listing "${item.name}" (${item.quantityKg} kg in ${item.location}) has steady volume suited for neighborhood and vendor distribution.`;

    const rescueActions = isSurplus
      ? [
          `Prioritize outreach to ${suggestedCategories[0]} near ${item.location}`,
          'Offer same-day pickup window before expiry date',
        ]
      : [
          `Feature "${item.name}" in ${item.category} marketplace search`,
          `Bundle with complementary produce from ${item.location}`,
        ];

    return {
      id: `rec-${item.id || idx}`,
      productId: item.id,
      produceName: item.name,
      location: item.location,
      urgency,
      suggestedCategories,
      reason,
      rescueActions,
      categoryTag: item.category,
    };
  });
}

/**
 * Sample AI food rescue recommendations screen showing suggested buyer categories,
 * reasons, urgency indicators, and actionable rescue steps.
 */
export default function AIRecommendations({
  userRole = 'Buyer',
  items = [],
  onBack,
  onApplyAction,
}) {
  const [selectedUrgency, setSelectedUrgency] = useState('All');
  const [appliedIds, setAppliedIds] = useState({});

  const recommendations = useMemo(
    () => buildSampleRecommendations(items),
    [items]
  );

  const filteredRecommendations = useMemo(() => {
    if (selectedUrgency === 'All') return recommendations;
    return recommendations.filter((rec) => rec.urgency === selectedUrgency);
  }, [recommendations, selectedUrgency]);

  const handleActionPress = (rec) => {
    setAppliedIds((prev) => ({ ...prev, [rec.id]: true }));
    if (onApplyAction) {
      onApplyAction(rec);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.headerTextWrap}>
          <Text style={TYPOGRAPHY.h2}>AI Recommendations</Text>
          <Text style={TYPOGRAPHY.caption}>
            Rule-based sample guidance until Gemini & Firebase are connected.
          </Text>
        </View>
      </View>

      {/* Clear Sample Data Notice */}
      <View style={styles.noticeBanner}>
        <Text style={styles.noticeTitle}>Sample Recommendation Preview</Text>
        <Text style={styles.noticeText}>
          These recommendations are generated locally from sample listing fields
          (quality grade, quantity, and availability dates)—no live AI model or
          cloud analytics are connected yet.
        </Text>
      </View>

      {/* Urgency Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {URGENCY_FILTERS.map((level) => {
          const isSelected = selectedUrgency === level;
          return (
            <TouchableOpacity
              key={level}
              activeOpacity={0.8}
              onPress={() => setSelectedUrgency(level)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Urgency ${level}`}
              style={[
                styles.filterChip,
                isSelected && styles.filterChipSelected,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  isSelected && styles.filterTextSelected,
                ]}
              >
                {level === 'All' ? 'All Urgencies' : `${level} Urgency`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Recommendation Cards */}
      {filteredRecommendations.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={TYPOGRAPHY.h3}>No recommendations for {selectedUrgency}</Text>
          <Text style={styles.emptySubtitle}>
            Switch back to All Urgencies to view all sample food rescue actions.
          </Text>
          <CustomButton
            title="Show All"
            variant="secondary"
            size="sm"
            fullWidth={false}
            onPress={() => setSelectedUrgency('All')}
          />
        </View>
      ) : (
        <View style={styles.cardsStack}>
          {filteredRecommendations.map((rec) => {
            const urgencyConfig =
              URGENCY_STYLES[rec.urgency] || URGENCY_STYLES.Standard;
            const isApplied = Boolean(appliedIds[rec.id]);

            return (
              <View key={rec.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={styles.titleCol}>
                    <Text style={TYPOGRAPHY.h3}>{rec.produceName}</Text>
                    <Text style={TYPOGRAPHY.caption}>📍 {rec.location}</Text>
                  </View>

                  <View
                    style={[
                      styles.urgencyBadge,
                      {
                        backgroundColor: urgencyConfig.badgeBg,
                        borderColor: urgencyConfig.badgeBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.urgencyText,
                        { color: urgencyConfig.textColor },
                      ]}
                    >
                      {urgencyConfig.label}
                    </Text>
                  </View>
                </View>

                {/* Suggested Buyer Categories */}
                <Text style={styles.sectionLabel}>Suggested Buyer Categories</Text>
                <View style={styles.categoriesRow}>
                  {rec.suggestedCategories.map((cat) => (
                    <View key={cat} style={styles.categoryPill}>
                      <Text style={styles.categoryPillText}>{cat}</Text>
                    </View>
                  ))}
                </View>

                {/* Reason */}
                <Text style={styles.sectionLabel}>Reason for Recommendation</Text>
                <Text style={styles.reasonText}>{rec.reason}</Text>

                {/* Suggested Food Rescue Actions */}
                <Text style={styles.sectionLabel}>
                  Suggested Food Rescue Actions
                </Text>
                <View style={styles.actionsList}>
                  {rec.rescueActions.map((action, index) => (
                    <Text key={index} style={styles.actionBullet}>
                      • {action}
                    </Text>
                  ))}
                </View>

                <CustomButton
                  title={
                    isApplied
                      ? 'Action Opened'
                      : userRole === 'Farmer'
                        ? 'Create Rescue Listing'
                        : 'View Produce in Marketplace'
                  }
                  variant={isApplied ? 'secondary' : 'primary'}
                  size="sm"
                  onPress={() => handleActionPress(rec)}
                  style={styles.cardButton}
                />
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.base,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.base,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  backIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerTextWrap: {
    flex: 1,
  },
  noticeBanner: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#C9E6CC',
    padding: SPACING.md,
    marginBottom: SPACING.base,
  },
  noticeTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    marginBottom: 2,
  },
  noticeText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    lineHeight: 17,
  },
  filterRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  filterChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextSelected: {
    color: COLORS.white,
  },
  emptyCard: {
    ...COMMON_STYLES.card,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.base,
  },
  cardsStack: {
    gap: SPACING.md,
  },
  card: {
    ...COMMON_STYLES.card,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  titleCol: {
    flex: 1,
  },
  urgencyBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
  },
  urgencyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  categoryPill: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  reasonText: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  actionsList: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    gap: 4,
    marginBottom: SPACING.md,
  },
  actionBullet: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  cardButton: {
    marginTop: SPACING.xs,
  },
});
