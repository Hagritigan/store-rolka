import { useState, useEffect } from 'react';
import { Panel, PanelHeader, Header, Button, Group, Cell, Div, Avatar, Card, Text } from '@vkontakte/vkui';
import { useRouteNavigator } from '@vkontakte/vk-mini-apps-router';
import PropTypes from 'prop-types';
import { fetchGoogleSheetWithLinks, getVKPhotoUrl } from '../utils';
import './App.css';

let charactersFinal = [];
let fields = [];
let characters = [];

const fetchGoogleSheetValuesExample = async () => {
  const response = await fetchGoogleSheetWithLinks({
    spreadsheetId: '1dusDT6o-wpPtRTrEfELY09SwdUxSvls-3AIqQGkQMTM',
    range: 'A:Z',
    });

  return response;
};

// Получаем данные с гиперссылками
// response[0] - первая строка (заголовки), каждый элемент - {value, link}
fields = await fetchGoogleSheetValuesExample().then(response => 
  response[0]?.slice(1).map(cell => cell?.value || '') || []
);
const rawGoods = await fetchGoogleSheetValuesExample().then(response => response.slice(1));

// Преобразуем данные: каждая ячейка теперь объект {value, link}
rawGoods.forEach(row => {
  const rowData = row.slice(1).map(cell => ({
    value: cell?.value || '',
    link: cell?.link || null
  }));
  characters.push(rowData);
});

let cleanedCharacters = [];

characters.forEach(row => {
  const cleanedRow = row.filter(cell => cell.value != '');
  cleanedCharacters.push(cleanedRow);
});


fields = fields.filter(field => field != '');
characters = cleanedCharacters;

console.log(characters);
console.log(fields);

characters.forEach(row => {
  charactersFinal.push({
    player: row[0]?.value || '',
    name: row[1]?.value || '',
    personalFile: row[2]?.value || '',
    form: row[3]?.value || '',
    fruit: row[4]?.value || '',
    file: row[5] || { value: '', link: null }, // Сохраняем объект {value, link} для file
  });
});

console.log(charactersFinal);

// goods = goods.filter(good => good.name !== '');

// Вспомогательный компонент для отображения фото ВК
const VKPhotoImage = ({ photoUrl, alt, size = 'x', ...props }) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPhoto = async () => {
      if (!photoUrl) {
        setLoading(false);
        return;
      }

      // Проверяем, является ли это ссылкой на фото ВК
      if (photoUrl.includes('photo-') || photoUrl.includes('vk.com/photo')) {
        const url = await getVKPhotoUrl(photoUrl, size);
        setImageUrl(url);
      } else {
        // Если это уже прямая ссылка, используем её
        setImageUrl(photoUrl);
      }
      setLoading(false);
    };

    loadPhoto();
  }, [photoUrl, size]);

  if (loading) {
    return <Text>Загрузка изображения...</Text>;
  }

  if (!imageUrl) {
    return null;
  }

  return <img src={imageUrl} alt={alt} {...props} />;
};

export const Kartoteka = ({ id, fetchedUser }) => {
  const routeNavigator = useRouteNavigator();
  const [photoUrl, setPhotoUrl] = useState(null);

  // Пример получения прямой ссылки на изображение
  useEffect(() => {
    const loadPhotoUrl = async () => {
      const url = await getVKPhotoUrl('https://vk.com/photo-36291248_457265431');
      console.log(url);
      setPhotoUrl(url);
    };
    loadPhotoUrl();
  }, []);
  


//   const renderGoods = () => {
//     // Маппинг ключей goods на индексы fields
//     const fieldKeys = ['player', 'name', 'personalFile', 'form', 'fruit', 'file'];
    
//     return charactersFinal.map((character, index) => {
//       const characterFields = fieldKeys.map((key, idx) => ({
//         label: fields[idx] || key,
//         value: character[key] || '',
//         key: key,
//       })).filter(field => field.value !== '' && field.key !== 'image'); // Показываем только заполненные поля, кроме изображения

//       const nameField = characterFields.find(f => f.key === 'name');
//       const fileField = characterFields.find(f => f.key === 'file');
//       const otherFields = characterFields.filter(f => f.key !== 'name' && f.key !== 'price');

//       return (
//         <Card key={character.name || index} style={{ marginBottom: 16, width: 'calc(100% / 3 - 16px)' }}>
//           <Div>
//             {character.image && (
//               <div style={{ marginBottom: 12, textAlign: 'center' }}>
//                 <img 
//                   src={character.file} 
//                   alt={character.name}
//                   style={{ 
//                     maxWidth: '100%', 
//                     maxHeight: '200px', 
//                     borderRadius: '8px',
//                     objectFit: 'cover',
//                     boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
//                   }}
//                 />
//               </div>
//             )}
//           </Div>
//         </Card>
//       );
//     });
//   };

  return (
    <Panel id={id}>
      <PanelHeader>Главная1</PanelHeader>
      <Group header={<Header size="s">Goods</Header>}>
        <div className="goods-container">
          {/* {renderGoods()} */}
        </div>
        {/* Пример использования Avatar с парсингом ссылки ВК */}
        <Div>
          {photoUrl ? (
            <Avatar 
              size={100} 
              src={photoUrl} 
              alt="Пример изображения" 
            />
          ) : (
            <Text>Загрузка изображения...</Text>
          )}
        </Div>
        
        {/* Пример использования обычного img для больших изображений */}
        <Div>
          <img 
            src="https://vk.com/images/camera_200.png" 
            alt="Пример изображения"
            style={{
              maxWidth: '100%',
              borderRadius: '8px',
            }}
          />
        </Div>
        
        {/* Если в file есть прямая ссылка на изображение, используйте её так: */}
        {/* {charactersFinal[0]?.file?.link && (
          <img 
            src={charactersFinal[0].file.link} 
            alt={charactersFinal[0].name}
            style={{ maxWidth: '100%', borderRadius: '8px' }}
          />
        )} */}
        
        {/* Если в file есть ссылка на фото ВК (photo-...), используйте getVKPhotoUrl: */}
        {/* {charactersFinal[0]?.file?.value && charactersFinal[0].file.value.includes('photo-') && (
          <VKPhotoImage photoUrl={charactersFinal[0].file.value} alt={charactersFinal[0].name} />
        )} */}
        
        {/* Или используйте Avatar: */}
        {/* {charactersFinal[0]?.file?.link && (
          <Avatar 
            size={200} 
            src={charactersFinal[0].file.link} 
            alt={charactersFinal[0].name}
          />
        )} */}
        <Button onClick={() => routeNavigator.back()}>Назад</Button>
        <Button onClick={() => routeNavigator.go('/kartoteka')}>На главную</Button>
      </Group>
    </Panel>
  );
};
