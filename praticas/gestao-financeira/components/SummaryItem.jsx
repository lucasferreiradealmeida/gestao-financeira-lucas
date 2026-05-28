import { StyleSheet, Text, View } from "react-native";
import CategoryItem from "./CategoryItem";
import { globalStyles } from "../styles/globalStyles";
import { formatCurrency } from "../utils/formatters";

export default function SummaryItem({ category, value }) {
  const valueStyle = category.isIncome
    ? globalStyles.positiveText
    : globalStyles.negativeText;

  return (
    <View style={styles.itemContainer}>
      <CategoryItem category={category} />
      <View style={styles.textContainer}>
        <Text style={globalStyles.primaryText}>{category.displayName}</Text>
        <Text style={valueStyle}>{formatCurrency(value)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 4,
  },
  textContainer: {
    display: "flex",
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginLeft: 12,
    gap: 12,
  },
});
