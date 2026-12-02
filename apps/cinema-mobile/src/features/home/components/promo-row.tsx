import { FlatList, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { PublicPromotion } from "@/features/promotions/types/promotion.types";
import {
  describeCondition,
  describeDiscount,
} from "@/features/promotions/utils/describe-promotion";
import { colors, radius, spacing } from "@/theme/colors";

/** Mã giảm giá đang áp dụng (dữ liệu thật từ GET /promotions/public) */
export function PromoRow({ promos }: { promos: PublicPromotion[] }) {
  return (
    <FlatList
      data={promos}
      keyExtractor={(p) => String(p.id)}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.top}>
            <Ionicons name="pricetag" size={16} color={colors.primary} />
            <Text style={styles.code} selectable>
              {item.code}
            </Text>
          </View>
          <Text style={styles.title}>{describeDiscount(item)}</Text>
          <Text style={styles.desc} numberOfLines={2}>
            {describeCondition(item)}
          </Text>
          <Text style={styles.until}>
            HSD: {new Date(item.endDate).toLocaleDateString("vi-VN")}
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.lg, gap: spacing.md },
  card: {
    width: 220,
    gap: 6,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  top: { flexDirection: "row", alignItems: "center", gap: 6 },
  code: { color: colors.text, fontSize: 13, fontWeight: "800", letterSpacing: 1 },
  title: { color: colors.success, fontSize: 16, fontWeight: "800" },
  desc: { color: colors.muted, fontSize: 12, lineHeight: 16 },
  until: { color: colors.subtle, fontSize: 11 },
});
