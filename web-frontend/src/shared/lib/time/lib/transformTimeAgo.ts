

// Функция для преобразования объекта Date в читаемый вид прошедшего времени
export default function transformDateAgo(date: Date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);


  if (diffInSeconds < 60) {
    return "Только что";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} мин назад`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    if (diffInHours === 1) return `час назад`
    if (diffInHours !== 1 && diffInHours < 5) return `${diffInHours} часа назад`
    if (diffInHours >= 5) return `${diffInHours} часов назад`
    return `${diffInHours} час`;
  }

  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInDays === 1) return "Вчера"
  if (diffInDays !== 1 && diffInHours < 5) return `${diffInDays} дня назад`
  if (diffInDays >= 5) return `${diffInDays} дней назад`

}