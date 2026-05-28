import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

export const MoneyContext = createContext();

const userStorageKey = "@gestao-financeira:user";
const initialFilters = { month: "", year: "" };

async function getStoredUser() {
  const storedUser = await AsyncStorage.getItem(userStorageKey);
  return storedUser ? JSON.parse(storedUser) : null;
}

async function storeUser(user) {
  await AsyncStorage.setItem(userStorageKey, JSON.stringify(user));
}

export default function GlobalState({ children }) {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const loadCategories = useCallback(async () => {
    const data = await api.getCategories();
    setCategories(data);
    return data;
  }, []);

  const loadTransactions = useCallback(async (nextFilters = filters) => {
    const data = await api.getTransactions(nextFilters);
    setTransactions(data);
    return data;
  }, [filters]);

  const refreshData = useCallback(async () => {
    setApiError("");
    await Promise.all([loadCategories(), loadTransactions(filters)]);
  }, [filters, loadCategories, loadTransactions]);

  useEffect(() => {
    async function bootstrap() {
      try {
        const storedUser = await getStoredUser();

        if (storedUser) {
          setUser(storedUser);
        }

        await refreshData();
      } catch (error) {
        setApiError(error.message);
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    loadTransactions(filters).catch((error) => setApiError(error.message));
  }, [filters.month, filters.year]);

  async function login(credentials) {
    const data = await api.login(credentials);
    setUser(data.user);
    await storeUser(data.user);
    return data.user;
  }

  async function logout() {
    setUser(null);
    await AsyncStorage.removeItem(userStorageKey);
  }

  async function createCategory(category) {
    const created = await api.createCategory(category);
    await loadCategories();
    return created;
  }

  async function createTransaction(transaction) {
    const created = await api.createTransaction(transaction);
    await loadTransactions(filters);
    return created;
  }

  async function updateTransaction(id, transaction) {
    const updated = await api.updateTransaction(id, transaction);
    await loadTransactions(filters);
    return updated;
  }

  async function deleteTransaction(id) {
    await api.deleteTransaction(id);
    await loadTransactions(filters);
  }

  const value = useMemo(
    () => ({
      user,
      categories,
      transactions,
      filters,
      loading,
      apiError,
      login,
      logout,
      setFilters,
      refreshData,
      createCategory,
      createTransaction,
      updateTransaction,
      deleteTransaction,
    }),
    [user, categories, transactions, filters, loading, apiError, refreshData],
  );

  return (
    <MoneyContext.Provider value={value}>{children}</MoneyContext.Provider>
  );
}
