import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CategoryItem from "./CategoryItem";
import { globalStyles } from "../styles/globalStyles";
import { formatCurrency, formatDate } from "../utils/formatters";

export default function TransactionItem({ transaction, onLongPress }) {
  const valueStyle = transaction.category?.isIncome
    ? globalStyles.positiveText
    : globalStyles.negativeText;

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.75}
        onLongPress={onLongPress}
        delayLongPress={350}
      >
        <View style={styles.itemContainer}>
          <CategoryItem category={transaction.category} />
          <View style={styles.textContainer}>
            <Text style={globalStyles.secondaryText}>
              {formatDate(transaction.date)}
            </Text>
            <View style={styles.bottomLineContainer}>
              <Text style={globalStyles.primaryText} numberOfLines={1}>
                {transaction.description}
              </Text>
              <Text style={valueStyle}>{formatCurrency(transaction.value)}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
      <View style={globalStyles.line} />
    </>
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
    flexDirection: "column",
    marginLeft: 12,
    paddingVertical: 8,
    gap: 2,
  },
  bottomLineContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
});
