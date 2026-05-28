import { useContext, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import MonthYearFilter from "../../components/MonthYearFilter";
import PieChart from "../../components/PieChart";
import SummaryItem from "../../components/SummaryItem";
import { colors } from "../../constants/colors";
import { MoneyContext } from "../../contexts/GlobalState";
import { globalStyles } from "../../styles/globalStyles";
import { formatCurrency } from "../../utils/formatters";

function calculateTotals(categories, transactions) {
  const byCategory = {};
  let sum = 0;

  for (const category of categories) {
    byCategory[category.id] = 0;
  }

  for (const transaction of transactions) {
    const category = transaction.category;

    if (!category) {
      continue;
    }

    byCategory[category.id] = (byCategory[category.id] ?? 0) + transaction.value;
    sum += category.isIncome ? transaction.value : -transaction.value;
  }

  return { byCategory, sum };
}

function getExpenseChartData(categories, totals) {
  return categories
    .filter(
      (category) => !category.isIncome && totals.byCategory[category.id] > 0,
    )
    .map((category) => ({
      category,
      value: totals.byCategory[category.id],
    }));
}

export default function Summary() {
  const { categories, transactions, filters, setFilters } =
    useContext(MoneyContext);

  const totals = useMemo(
    () => calculateTotals(categories, transactions),
    [categories, transactions],
  );
  const expenseChartData = getExpenseChartData(categories, totals);

  const valueStyle =
    totals.sum >= 0 ? globalStyles.positiveText : globalStyles.negativeText;

  return (
    <View style={globalStyles.screenContainer}>
      <ScrollView contentContainerStyle={globalStyles.content}>
        <MonthYearFilter filters={filters} setFilters={setFilters} />

        <View style={styles.chartSection}>
          <Text style={globalStyles.sectionTitle}>Despesas por categoria</Text>
          <PieChart data={expenseChartData} />
        </View>

        <View style={styles.summaryList}>
          {categories.map((category) => (
            <SummaryItem
              key={category.id}
              category={category}
              value={totals.byCategory[category.id] ?? 0}
            />
          ))}
        </View>

        <View style={globalStyles.line} />
        <View style={styles.balance}>
          <Text style={styles.balanceText}>Saldo</Text>
          <Text style={valueStyle}>{formatCurrency(totals.sum)}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chartSection: {
    gap: 12,
    marginVertical: 8,
  },
  summaryList: {
    gap: 8,
  },
  balance: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 24,
  },
  balanceText: {
    fontSize: 18,
    color: colors.primaryText,
    fontWeight: "800",
  },
});
