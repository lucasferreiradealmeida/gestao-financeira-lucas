const currencyFormatOptions = {
  style: "currency",
  currency: "BRL",
};

function twoDigits(value) {
  return String(value).padStart(2, "0");
}

export function formatCurrency(value) {
  return Number(value ?? 0).toLocaleString("pt-BR", currencyFormatOptions);
}

export function toISODate(date) {
  const parsedDate = date instanceof Date ? date : new Date(date);
  const year = parsedDate.getFullYear();
  const month = twoDigits(parsedDate.getMonth() + 1);
  const day = twoDigits(parsedDate.getDate());

  return `${year}-${month}-${day}`;
}

export function parseISODate(value) {
  if (!value) {
    return new Date();
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(value) {
  return parseISODate(value).toLocaleDateString("pt-BR");
}

export function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}
