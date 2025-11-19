export { Home } from './Home';
export { Kartoteka } from './Kartoteka';
import bridge from '@vkontakte/vk-bridge';

// Отправляет событие инициализации нативному клиенту
bridge.send("VKWebAppInit");