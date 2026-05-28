import { Router } from "express";
import { db, makeId, mapCategory } from "../database.js";
import {
  createCategorySchema,
  updateCategorySchema,
  validateBody,
} from "../validators.js";

const router = Router();

function findCategoryById(id) {
  return db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
}

function findCategoryByName(name) {
  return db.prepare("SELECT * FROM categories WHERE name = ?").get(name);
}

function categoryNameBelongsToAnother(name, currentId) {
  const categoryWithName = findCategoryByName(name);
  return categoryWithName && categoryWithName.id !== currentId;
}

function buildCategoryUpdate(body, category) {
  return {
    name: body.name ?? category.name,
    displayName: body.displayName ?? category.display_name,
    icon: body.icon ?? category.icon,
    background: body.background ?? category.background,
    isIncome:
      body.isIncome === undefined ? Boolean(category.is_income) : body.isIncome,
  };
}

router.get("/", (_request, response) => {
  const categories = db
    .prepare(
      "SELECT * FROM categories ORDER BY is_default DESC, display_name ASC",
    )
    .all()
    .map(mapCategory);

  return response.json(categories);
});

router.post("/", validateBody(createCategorySchema), (request, response) => {
  const { name, displayName, icon, background, isIncome } = request.body;

  if (findCategoryByName(name)) {
    return response.status(409).json({ error: "Categoria ja existe" });
  }

  const id = makeId("cat");
  db.prepare(`
    INSERT INTO categories (
      id,
      name,
      display_name,
      icon,
      background,
      is_income,
      is_default
    )
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `).run(id, name, displayName, icon, background, isIncome ? 1 : 0);

  return response.status(201).json(mapCategory(findCategoryById(id)));
});

router.put("/:id", validateBody(updateCategorySchema), (request, response) => {
  const category = findCategoryById(request.params.id);

  if (!category) {
    return response.status(404).json({ error: "Categoria nao encontrada" });
  }

  if (
    request.body.name &&
    categoryNameBelongsToAnother(request.body.name, category.id)
  ) {
    return response.status(409).json({ error: "Categoria ja existe" });
  }

  const updated = buildCategoryUpdate(request.body, category);

  db.prepare(`
    UPDATE categories
    SET
      name = ?,
      display_name = ?,
      icon = ?,
      background = ?,
      is_income = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    updated.name,
    updated.displayName,
    updated.icon,
    updated.background,
    updated.isIncome ? 1 : 0,
    category.id,
  );

  return response.json(mapCategory(findCategoryById(category.id)));
});

router.delete("/:id", (request, response) => {
  const category = findCategoryById(request.params.id);

  if (!category) {
    return response.status(404).json({ error: "Categoria nao encontrada" });
  }

  if (category.is_default) {
    return response
      .status(400)
      .json({ error: "Categorias padrão não podem ser excluídas" });
  }

  const usage = db
    .prepare("SELECT COUNT(*) AS total FROM transactions WHERE category_id = ?")
    .get(category.id);

  if (usage.total > 0) {
    return response
      .status(400)
      .json({ error: "Categoria possui transacoes vinculadas" });
  }

  db.prepare("DELETE FROM categories WHERE id = ?").run(category.id);
  return response.status(204).send();
});

export default router;
