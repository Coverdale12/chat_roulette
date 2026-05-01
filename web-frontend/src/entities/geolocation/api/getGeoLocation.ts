

const getGeoLocation = async () => {
  return new Promise<GeolocationCoordinates>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        resolve(position.coords)
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            console.log('Пользователь запретил доступ');
            break;
          case error.POSITION_UNAVAILABLE:
            console.log('Информация недоступна');
            break;
          case error.TIMEOUT:
            console.log('Таймаут получения позиции');
            break;
        }
        reject(new Error("Ошибка получения геопозиции!"))
      },
      {
        enableHighAccuracy: true,  // Высокая точность (GPS)
        timeout: 5000,             // Максимальное время ожидания (мс)
        maximumAge: 0              // Не использовать кэшированные данные
      }
    );
  })
}

export default getGeoLocation
