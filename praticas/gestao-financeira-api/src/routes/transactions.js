import { Router } from "express";
import { db, makeId, mapTransaction, transactionSelect } from "../database.js";
import {
  createTransactionSchema,
  transactionFilterSchema,
  updateTransactionSchema,
  validateBody,
  validateQuery,
} from "../validators.js";

const router = Router();

const categoryNotFoundDetails = [
  { path: "categoryId", message: "Categoria nao encontrada" },
];

function findCategoryById(id) {
  return db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
}

function findTransactionById(id) {
  return db.prepare(`${transactionSelect} WHERE t.id = ?`).get(id);
}

function sendCategoryNotFound(response) {
  return response.status(400).json({
    error: "Dados inválidos",
    details: categoryNotFoundDetails,
  });
}

function buildTransactionUpdate(body, transaction) {
  return {
    description: body.description ?? transaction.description,
    value: body.value ?? transaction.value,
    date: body.date ?? transaction.date,
    categoryId: body.categoryId ?? transaction.categoryId,
  };
}

function buildFilter(query) {
  const conditions = [];
  const params = [];

  if (query.year) {
    conditions.push("strftime('%Y', t.date) = ?");
    params.push(query.year);
  }

  if (query.month) {
    conditions.push("strftime('%m', t.date) = ?");
    params.push(query.month);
  }

  return {
    where: conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

router.get("/", (request, response) => {
  const query = validateQuery(transactionFilterSchema, request, response);

  if (!query) {
    return;
  }

  const filter = buildFilter(query);
  const transactions = db
    .prepare(
      `${transactionSelect}${filter.where} ORDER BY t.date DESC, t.created_at DESC`,
    )
    .all(...filter.params)
    .map(mapTransaction);

  return response.json(transactions);
});

router.post("/", validateBody(createTransactionSchema), (request, response) => {
  const { description, value, date, categoryId } = request.body;

  if (!findCategoryById(categoryId)) {
    return sendCategoryNotFound(response);
  }

  const id = makeId("trx");

  db.prepare(`
    INSERT INTO transactions (id, description, value, date, category_id)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, description, value, date, categoryId);

  return response.status(201).json(mapTransaction(findTransactionById(id)));
});

router.put("/:id", validateBody(updateTransactionSchema), (request, response) => {
  const transaction = findTransactionById(request.params.id);

  if (!transaction) {
    return response.status(404).json({ error: "Transacao nao encontrada" });
  }

  if (request.body.categoryId && !findCategoryById(request.body.categoryId)) {
    return sendCategoryNotFound(response);
  }

  const updated = buildTransactionUpdate(request.body, transaction);

  db.prepare(`
    UPDATE transactions
    SET
      description = ?,
      value = ?,
      date = ?,
      category_id = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    updated.description,
    updated.value,
    updated.date,
    updated.categoryId,
    transaction.id,
  );

  return response.json(mapTransaction(findTransactionById(transaction.id)));
});

router.delete("/:id", (request, response) => {
  const transaction = findTransactionById(request.params.id);

  if (!transaction) {
    return response.status(404).json({ error: "Transacao nao encontrada" });
  }

  db.prepare("DELETE FROM transactions WHERE id = ?").run(transaction.id);
  return response.status(204).send();
});

export default router;
