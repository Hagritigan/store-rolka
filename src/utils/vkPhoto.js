import vkBridge from '@vkontakte/vk-bridge';

/**
 * Парсит ссылку на фото ВК и извлекает owner_id и photo_id
 * @param {string} photoUrl - Ссылка вида https://vk.com/photo-36291248_457265431
 * @returns {{ownerId: string, photoId: string}|null} - Объект с owner_id и photo_id или null
 */
export const parseVKPhotoUrl = (photoUrl) => {
  if (!photoUrl) return null;

  // Паттерн для ссылок вида: https://vk.com/photo-36291248_457265431
  // или просто: photo-36291248_457265431
  const match = photoUrl.match(/photo(-?\d+)_(\d+)/);
  
  if (match) {
    return {
      ownerId: match[1], // -36291248
      photoId: match[2]  // 457265431
    };
  }
  
  return null;
};

/**
 * Получает прямую ссылку на изображение из ссылки на фото ВК
 * Использует VK Bridge API для получения информации о фото
 * 
 * ⚠️ ВАЖНО: Для работы может потребоваться:
 * 1. Включить права доступа к photos в настройках мини-приложения
 * 2. Получить access token через VKWebAppGetAuthToken (если требуется)
 * 
 * @param {string} photoUrl - Ссылка вида https://vk.com/photo-36291248_457265431
 * @param {string} [size='x'] - Размер изображения: 's', 'm', 'x', 'y', 'z', 'w'
 * @returns {Promise<string|null>} - Прямая ссылка на изображение или null
 */
export const getVKPhotoUrl = async (photoUrl, size = 'x') => {
  try {
    const parsed = parseVKPhotoUrl(photoUrl);
    
    if (!parsed) {
      console.warn('Не удалось распарсить ссылку на фото:', photoUrl);
      return null;
    }

    // Используем VK Bridge для вызова API
    // Примечание: может потребоваться access token
    const response = await vkBridge.send('VKWebAppCallAPIMethod', {
      method: 'photos.getById',
      params: {
        photos: `${parsed.ownerId}_${parsed.photoId}`,
        photo_sizes: 1,
        v: '5.131'
      }
    });

    if (response && response.response && response.response.length > 0) {
      const photo = response.response[0];
      
      // Ищем нужный размер изображения
      if (photo.sizes && photo.sizes.length > 0) {
        // Сортируем по размеру (от большего к меньшему)
        const sortedSizes = photo.sizes.sort((a, b) => {
          const sizeOrder = { w: 0, z: 1, y: 2, x: 3, m: 4, s: 5 };
          return (sizeOrder[a.type] || 999) - (sizeOrder[b.type] || 999);
        });

        // Если указан конкретный размер, ищем его
        if (size) {
          const targetSize = sortedSizes.find(s => s.type === size);
          if (targetSize) {
            return targetSize.url;
          }
        }

        // Возвращаем самое большое доступное изображение
        return sortedSizes[0].url;
      }
    }

    return null;
  } catch (error) {
    console.error('Ошибка при получении URL фото ВК:', error);
    return null;
  }
};

/**
 * Альтернативный метод: пытается получить URL напрямую через VK API
 * Требует access token (можно получить через VK Bridge)
 * 
 * @param {string} photoUrl - Ссылка вида https://vk.com/photo-36291248_457265431
 * @param {string} accessToken - Access token для VK API
 * @param {string} [size='x'] - Размер изображения
 * @returns {Promise<string|null>} - Прямая ссылка на изображение или null
 */
export const getVKPhotoUrlDirect = async (photoUrl, accessToken, size = 'x') => {
  try {
    const parsed = parseVKPhotoUrl(photoUrl);
    
    if (!parsed) {
      return null;
    }

    const apiUrl = `https://api.vk.com/method/photos.getById?photos=${parsed.ownerId}_${parsed.photoId}&photo_sizes=1&access_token=${accessToken}&v=5.131`;
    
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.response && data.response.length > 0) {
      const photo = data.response[0];
      
      if (photo.sizes && photo.sizes.length > 0) {
        const sortedSizes = photo.sizes.sort((a, b) => {
          const sizeOrder = { w: 0, z: 1, y: 2, x: 3, m: 4, s: 5 };
          return (sizeOrder[a.type] || 999) - (sizeOrder[b.type] || 999);
        });

        if (size) {
          const targetSize = sortedSizes.find(s => s.type === size);
          if (targetSize) {
            return targetSize.url;
          }
        }

        return sortedSizes[0].url;
      }
    }

    return null;
  } catch (error) {
    console.error('Ошибка при получении URL фото ВК (direct):', error);
    return null;
  }
};

