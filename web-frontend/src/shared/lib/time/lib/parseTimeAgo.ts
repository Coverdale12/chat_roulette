


// Функция для парсинга времени из строки
export default function parseTimeFromString(date: string) {
  // Парсим строку даты (учитываем, что это может быть не ISO-формат)
  const cleanDateStr = date.replace(" ", "T"); // Превращаем "2025-08-31 01:19:22.307316" → "2025-08-31T01:19:22.307316"
  return new Date(cleanDateStr);
}