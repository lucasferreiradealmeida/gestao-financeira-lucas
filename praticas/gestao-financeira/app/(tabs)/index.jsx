import { useContext, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import MonthYearFilter from "../../components/MonthYearFilter";
import TransactionEditorModal from "../../components/TransactionEditorModal";
import TransactionItem from "../../components/TransactionItem";
import { colors } from "../../constants/colors";
import { MoneyContext } from "../../contexts/GlobalState";
import { globalStyles } from "../../styles/globalStyles";

export default function Transactions() {
  const {
    user,
    categories,
    transactions,
    filters,
    setFilters,
    refreshData,
    updateTransaction,
    deleteTransaction,
  } = useContext(MoneyContext);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    try {
      setRefreshing(true);
      await refreshData();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <View style={globalStyles.screenContainer}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.welcome}>Bem-vindo, {user?.name}</Text>
            <MonthYearFilter filters={filters} setFilters={setFilters} />
          </View>
        }
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            onLongPress={() => setSelectedTransaction(item)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Ainda não há nenhum item!</Text>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      <TransactionEditorModal
        visible={Boolean(selectedTransaction)}
        transaction={selectedTransaction}
        categories={categories}
        onClose={() => setSelectedTransaction(null)}
        onSave={updateTransaction}
        onDelete={deleteTransaction}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 12,
    marginBottom: 12,
  },
  welcome: {
    color: colors.primaryText,
    fontSize: 20,
    fontWeight: "700",
  },
  listContent: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  emptyText: {
    color: colors.secondaryText,
    textAlign: "center",
    marginTop: 24,
  },
});
