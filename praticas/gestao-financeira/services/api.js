import Constants from "expo-constants";
import { Platform } from "react-native";

const defaultBaseUrl = Platform.select({
  android: "http://10.0.2.2:3000",
  default: "http://localhost:3000",
});

const baseUrl = Constants.expoConfig?.extra?.apiBaseUrl ?? defaultBaseUrl;

const filterFields = ["month", "year"];

function jsonBody(method, payload) {
  return {
    method,
    body: JSON.stringify(payload),
  };
}

function requestMethod(method) {
  return { method };
}

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const error = new Error(data?.error ?? "Erro ao acessar a API");
    error.details = data?.details ?? [];
    error.status = response.status;
    throw error;
  }

  return data;
}

function buildQuery(filters = {}) {
  const params = new URLSearchParams();

  for (const field of filterFields) {
    if (filters[field]) {
      params.set(field, filters[field]);
    }
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export const api = {
  baseUrl,
  health: () => request("/"),
  login: (credentials) =>
    request("/auth/login", jsonBody("POST", credentials)),
  getCategories: () => request("/categories"),
  createCategory: (category) =>
    request("/categories", jsonBody("POST", category)),
  updateCategory: (id, category) =>
    request(`/categories/${id}`, jsonBody("PUT", category)),
  deleteCategory: (id) =>
    request(`/categories/${id}`, requestMethod("DELETE")),
  getTransactions: (filters) => request(`/transactions${buildQuery(filters)}`),
  createTransaction: (transaction) =>
    request("/transactions", jsonBody("POST", transaction)),
  updateTransaction: (id, transaction) =>
    request(`/transactions/${id}`, jsonBody("PUT", transaction)),
  deleteTransaction: (id) =>
    request(`/transactions/${id}`, requestMethod("DELETE")),
};
