import { Panel, PanelHeader, Header, Button, Group, Cell, Div, Avatar, Card, Text } from '@vkontakte/vkui';
import { useRouteNavigator } from '@vkontakte/vk-mini-apps-router';
import PropTypes from 'prop-types';
import { fetchGoogleSheetValues } from '../utils';
import './App.css';

let goods = [];
let fields = [];
let goodsData = [];

const fetchGoogleSheetValuesExample = async () => {
  const response = await fetchGoogleSheetValues({
    spreadsheetId: '1W31yYdoB0WLY79YaqUguHXNUXjtllAXkvGZL6QteblA',
    range: 'A:Z',
    });

  return response;
};

fields = await fetchGoogleSheetValuesExample().then(response => response[0].slice(1));
const rawGoods = await fetchGoogleSheetValuesExample().then(response => response.slice(1));

rawGoods.forEach(row => {
  goodsData.push(row.slice(1));
});

goodsData.forEach(row => {
  goods.push({
    name: row[0] || '',
    description: row[1] || '',
    restrictions: row[2] || '',
    packaging: row[3] || '',
    price: row[4] || '',
    amount: row[5] || '',
    category: row[6] || '',
    maki: row[7] || '',
    image: row[8] || '',
  });
});

goods = goods.filter(good => good.name !== '');

export const Home = ({ id, fetchedUser }) => {
  const routeNavigator = useRouteNavigator();


  const renderGoods = () => {
    // Маппинг ключей goods на индексы fields
    const fieldKeys = ['name', 'description', 'restrictions', 'packaging', 'price', 'amount', 'category', 'maki', 'image'];
    
    return goods.map((good, index) => {
      const goodFields = fieldKeys.map((key, idx) => ({
        label: fields[idx] || key,
        value: good[key] || '',
        key: key,
      })).filter(field => field.value !== '' && field.key !== 'image'); // Показываем только заполненные поля, кроме изображения

      const nameField = goodFields.find(f => f.key === 'name');
      const priceField = goodFields.find(f => f.key === 'price');
      const otherFields = goodFields.filter(f => f.key !== 'name' && f.key !== 'price');

      return (
        <Card key={good.name || index} style={{ marginBottom: 16, width: 'calc(100% / 3 - 16px)' }}>
          <Div>
            {good.image && (
              <div style={{ marginBottom: 12, textAlign: 'center' }}>
                <img 
                  src={good.image} 
                  alt={good.name}
                  style={{ 
                    maxWidth: '100%', 
                    maxHeight: '200px', 
                    borderRadius: '8px',
                    objectFit: 'cover',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                />
              </div>
            )}
            {nameField && (
              <Div style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: '14px', color: '#818c99', marginBottom: '4px' }}>
                  {nameField.label}
                </Text>
                <Text weight="2" style={{ fontSize: '20px', lineHeight: '24px' }}>
                  {nameField.value}
                </Text>
              </Div>
            )}
            {priceField && (
              <Div style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: '14px', color: '#818c99', marginBottom: '4px' }}>
                  {priceField.label}
                </Text>
                <Text weight="2" style={{ fontSize: '18px', color: '#2688eb' }}>
                  {priceField.value}.000.000 белли
                </Text>
              </Div>
            )}
            {otherFields.map((field, fieldIndex) => (
              <Div key={fieldIndex} style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: '14px', color: '#818c99', marginBottom: '4px' }}>
                  {field.label}
                </Text>
                <Text style={{ fontSize: '15px', lineHeight: '20px' }}>
                  {field.value}
                </Text>
              </Div>
            ))}
          </Div>
        </Card>
      );
    });
  };

  return (
    <Panel id={id}>
      <PanelHeader>Главная</PanelHeader>
      <Group header={<Header size="s">Goods</Header>}>
        <div className="goods-container">
          {renderGoods()}
          <Button onClick={() => routeNavigator.go('/kartoteka')}>На главную</Button>
        </div>
      </Group>
    </Panel>
  );
};
