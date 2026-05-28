import { z } from "zod";

const isoDateSchema = z
  .string({ required_error: "Data obrigatoria" })
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD")
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00`)), {
    message: "Data invalida",
  });

const hasAtLeastOneField = (value) => Object.keys(value).length > 0;

function toValidationDetails(error) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

function sendValidationError(response, error) {
  return response.status(400).json({
    error: "Dados inválidos",
    details: toValidationDetails(error),
  });
}

export const loginSchema = z.object({
  email: z.string().email("E-mail invalido"),
  password: z.string().min(1, "Senha obrigatoria"),
});

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .regex(/^[a-z0-9_-]+$/, "Use apenas letras minusculas, numeros, _ ou -"),
  displayName: z.string().trim().min(2, "Nome de exibicao obrigatorio"),
  icon: z.string().trim().min(2, "Icone obrigatorio"),
  background: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Cor deve estar no formato hexadecimal"),
  isIncome: z.boolean({ required_error: "Informe se e uma receita" }),
});

export const updateCategorySchema = createCategorySchema.partial().refine(
  hasAtLeastOneField,
  "Informe pelo menos um campo para atualizar",
);

export const createTransactionSchema = z.object({
  description: z.string().trim().min(1, "Descricao obrigatoria"),
  value: z.coerce.number().positive("Valor deve ser maior que zero"),
  date: isoDateSchema,
  categoryId: z.string().trim().min(1, "Categoria obrigatoria"),
});

export const updateTransactionSchema = createTransactionSchema.partial().refine(
  hasAtLeastOneField,
  "Informe pelo menos um campo para atualizar",
);

export const transactionFilterSchema = z.object({
  month: z
    .string()
    .optional()
    .transform((value) => (value ? value.padStart(2, "0") : undefined))
    .refine(
      (value) => !value || /^(0[1-9]|1[0-2])$/.test(value),
      "Mes deve estar entre 1 e 12",
    ),
  year: z
    .string()
    .optional()
    .refine((value) => !value || /^\d{4}$/.test(value), "Ano invalido"),
});

export function validateBody(schema) {
  return (request, response, next) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      return sendValidationError(response, result.error);
    }

    request.body = result.data;
    return next();
  };
}

export function validateQuery(schema, request, response) {
  const result = schema.safeParse(request.query);

  if (!result.success) {
    sendValidationError(response, result.error);
    return null;
  }

  return result.data;
}
