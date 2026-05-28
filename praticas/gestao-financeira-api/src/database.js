import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const __dirname = dirname(fileURLToPath(import.meta.url));
const databaseDir = join(__dirname, "..", "data");
const databasePath = join(databaseDir, "gestao-financeira.sqlite");

mkdirSync(databaseDir, { recursive: true });

export const db = new DatabaseSync(databasePath);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    icon TEXT NOT NULL,
    background TEXT NOT NULL,
    is_income INTEGER NOT NULL DEFAULT 0,
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    value REAL NOT NULL CHECK(value > 0),
    date TEXT NOT NULL,
    category_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
  );
`);

const defaultCategories = [
  {
    id: "cat_income",
    name: "income",
    displayName: "Renda",
    icon: "work",
    background: "#DE9AC3",
    isIncome: true,
  },
  {
    id: "cat_food",
    name: "food",
    displayName: "Alimentação",
    icon: "fastfood",
    background: "#DEA17B",
    isIncome: false,
  },
  {
    id: "cat_house",
    name: "house",
    displayName: "Casa",
    icon: "home",
    background: "#E6E088",
    isIncome: false,
  },
  {
    id: "cat_education",
    name: "education",
    displayName: "Educação",
    icon: "book",
    background: "#AB8FBE",
    isIncome: false,
  },
  {
    id: "cat_travel",
    name: "travel",
    displayName: "Viagens",
    icon: "airplanemode-active",
    background: "#82C9DE",
    isIncome: false,
  },
];

const demoUser = {
  id: "user_demo",
  name: "Aluno IESB",
  email: "aluno@iesb.com.br",
  password: "123456",
};

function boolToSql(value) {
  return value ? 1 : 0;
}

const insertCategory = db.prepare(`
  INSERT OR IGNORE INTO categories (
    id,
    name,
    display_name,
    icon,
    background,
    is_income,
    is_default
  )
  VALUES (?, ?, ?, ?, ?, ?, 1)
`);

function seedDefaultCategories() {
  for (const category of defaultCategories) {
    insertCategory.run(
      category.id,
      category.name,
      category.displayName,
      category.icon,
      category.background,
      boolToSql(category.isIncome),
    );
  }
}

function seedDemoUser() {
  db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, password)
    VALUES (?, ?, ?, ?)
  `).run(demoUser.id, demoUser.name, demoUser.email, demoUser.password);
}

seedDefaultCategories();
seedDemoUser();

export function makeId(prefix) {
  return `${prefix}_${randomUUID()}`;
}

export function mapCategory(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    displayName: row.display_name,
    icon: row.icon,
    background: row.background,
    isIncome: Boolean(row.is_income),
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
  };
}

export function mapTransaction(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    description: row.description,
    value: row.value,
    date: row.date,
    categoryId: row.category_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category: mapCategory({
      id: row.category_id,
      name: row.category_name,
      display_name: row.category_display_name,
      icon: row.category_icon,
      background: row.category_background,
      is_income: row.category_is_income,
      is_default: row.category_is_default,
      created_at: row.category_created_at,
      updated_at: row.category_updated_at,
    }),
  };
}

export const transactionSelect = `
  SELECT
    t.id,
    t.description,
    t.value,
    t.date,
    t.category_id,
    t.created_at,
    t.updated_at,
    c.name AS category_name,
    c.display_name AS category_display_name,
    c.icon AS category_icon,
    c.background AS category_background,
    c.is_income AS category_is_income,
    c.is_default AS category_is_default,
    c.created_at AS category_created_at,
    c.updated_at AS category_updated_at
  FROM transactions t
  INNER JOIN categories c ON c.id = t.category_id
`;
