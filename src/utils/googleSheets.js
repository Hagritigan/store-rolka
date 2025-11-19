const GOOGLE_SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';

/**
 * Fetches raw values from a Google Sheet via the Sheets API.
 *
 * @param {Object} params
 * @param {string} params.spreadsheetId - ID of the Google Spreadsheet.
 * @param {string} [params.range='A:Z'] - A1-notation range to request (e.g. 'Sheet1!A1:D500').
 * @param {string} [params.apiKey] - Optional API key; defaults to VITE_GOOGLE_API_KEY env value.
 * @returns {Promise<string[][]>} Two-dimensional array with cell values.
 */
export const fetchGoogleSheetValues = async ({ spreadsheetId, range = 'A:Z', apiKey }) => {
  if (!spreadsheetId) {
    throw new Error('fetchGoogleSheetValues: "spreadsheetId" is required');
  }
  

  const resolvedApiKey = 'AIzaSyBnf7XUEpqBLsIRGUuoJn-DhTs2MMwDJZ0';

  if (!resolvedApiKey) {
    throw new Error('fetchGoogleSheetValues: Google API key not provided');
  }

  const encodedRange = encodeURIComponent(range);
  const requestUrl = `${GOOGLE_SHEETS_API}/${spreadsheetId}/values/${encodedRange}?key=${resolvedApiKey}`;

  const response = await fetch(requestUrl);

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => response.statusText);
    throw new Error(`fetchGoogleSheetValues: Request failed (${response.status}) ${errorPayload}`);
  }

  const data = await response.json();
  return data.values ?? [];
};

/**
 * Writes values to a Google Sheet via the Sheets API.
 * ⚠️ ВАЖНО: Для записи требуется OAuth 2.0 токен доступа, API ключ не работает!
 * 
 * Варианты решения:
 * 1. OAuth 2.0 - требует авторизацию пользователя
 * 2. Google Apps Script - создать веб-приложение, которое принимает POST запросы
 * 3. Серверный прокси - запросы через ваш бэкенд с сервисным аккаунтом
 *
 * @param {Object} params
 * @param {string} params.spreadsheetId - ID of the Google Spreadsheet.
 * @param {string} params.range - A1-notation range (e.g. 'Sheet1!A1').
 * @param {string[][]} params.values - Two-dimensional array with cell values to write.
 * @param {string} params.accessToken - OAuth 2.0 access token (required for write operations).
 * @param {string} [params.valueInputOption='RAW'] - How input data should be interpreted ('RAW' or 'USER_ENTERED').
 * @returns {Promise<Object>} Response from Google Sheets API.
 */
export const writeGoogleSheetValues = async ({ 
  spreadsheetId, 
  range, 
  values, 
  accessToken,
  valueInputOption = 'RAW' 
}) => {
  if (!spreadsheetId) {
    throw new Error('writeGoogleSheetValues: "spreadsheetId" is required');
  }
  if (!range) {
    throw new Error('writeGoogleSheetValues: "range" is required');
  }
  if (!values || !Array.isArray(values)) {
    throw new Error('writeGoogleSheetValues: "values" must be a 2D array');
  }
  if (!accessToken) {
    throw new Error('writeGoogleSheetValues: "accessToken" is required. API key cannot be used for write operations.');
  }

  const encodedRange = encodeURIComponent(range);
  const requestUrl = `${GOOGLE_SHEETS_API}/${spreadsheetId}/values/${encodedRange}?valueInputOption=${valueInputOption}`;

  const response = await fetch(requestUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: values,
    }),
  });

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => response.statusText);
    throw new Error(`writeGoogleSheetValues: Request failed (${response.status}) ${errorPayload}`);
  }

  return await response.json();
};

/**
 * Writes values to Google Sheet via Google Apps Script Web App.
 * Это альтернативный метод, который не требует OAuth на клиенте.
 * 
 * Для использования:
 * 1. Создайте Google Apps Script проект
 * 2. Разверните как веб-приложение с доступом "Anyone"
 * 3. Передайте URL веб-приложения в этот метод
 * 
 * Пример Apps Script кода:
 * ```
 * function doPost(e) {
 *   const sheet = SpreadsheetApp.openById('YOUR_SPREADSHEET_ID').getActiveSheet();
 *   const data = JSON.parse(e.postData.contents);
 *   const range = sheet.getRange(data.range);
 *   range.setValues(data.values);
 *   return ContentService.createTextOutput(JSON.stringify({success: true}));
 * }
 * ```
 *
 * @param {Object} params
 * @param {string} params.webAppUrl - URL вашего Google Apps Script веб-приложения.
 * @param {string} params.range - A1-notation range (e.g. 'Sheet1!A1').
 * @param {string[][]} params.values - Two-dimensional array with cell values to write.
 * @returns {Promise<Object>} Response from Apps Script.
 */
export const writeGoogleSheetViaAppsScript = async ({ 
  webAppUrl, 
  range, 
  values 
}) => {
  if (!webAppUrl) {
    throw new Error('writeGoogleSheetViaAppsScript: "webAppUrl" is required');
  }
  if (!range) {
    throw new Error('writeGoogleSheetViaAppsScript: "range" is required');
  }
  if (!values || !Array.isArray(values)) {
    throw new Error('writeGoogleSheetViaAppsScript: "values" must be a 2D array');
  }

  const response = await fetch(webAppUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      range: range,
      values: values,
    }),
  });

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => response.statusText);
    throw new Error(`writeGoogleSheetViaAppsScript: Request failed (${response.status}) ${errorPayload}`);
  }

  return await response.json();
};

/**
 * Fetches values with hyperlinks from a Google Sheet via the Sheets API.
 * This function uses the /get endpoint with includeGridData=true to retrieve
 * cell data including hyperlinks that are hidden behind text.
 *
 * @param {Object} params
 * @param {string} params.spreadsheetId - ID of the Google Spreadsheet.
 * @param {string} [params.range='A:Z'] - A1-notation range to request (e.g. 'Sheet1!A1:D500').
 * @param {string} [params.apiKey] - Optional API key; defaults to VITE_GOOGLE_API_KEY env value.
 * @returns {Promise<Array<Array<{value: string, link: string|null}>>>} Two-dimensional array with cell values and links.
 */
export const fetchGoogleSheetWithLinks = async ({ spreadsheetId, range = 'A:Z', apiKey }) => {
  if (!spreadsheetId) {
    throw new Error('fetchGoogleSheetWithLinks: "spreadsheetId" is required');
  }

  const resolvedApiKey = 'AIzaSyBnf7XUEpqBLsIRGUuoJn-DhTs2MMwDJZ0';

  if (!resolvedApiKey) {
    throw new Error('fetchGoogleSheetWithLinks: Google API key not provided');
  }

  const encodedRange = encodeURIComponent(range);
  const requestUrl = `${GOOGLE_SHEETS_API}/${spreadsheetId}?ranges=${encodedRange}&includeGridData=true&key=${resolvedApiKey}`;

  const response = await fetch(requestUrl);

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => response.statusText);
    throw new Error(`fetchGoogleSheetWithLinks: Request failed (${response.status}) ${errorPayload}`);
  }

  const data = await response.json();
  
  // Парсим структуру ответа Google Sheets API
  const result = [];
  
  if (data.sheets && data.sheets.length > 0) {
    const sheet = data.sheets[0];
    if (sheet.data && sheet.data.length > 0) {
      const sheetData = sheet.data[0];
      if (sheetData.rowData) {
        for (const row of sheetData.rowData) {
          const rowValues = [];
          if (row.values) {
            for (const cell of row.values) {
              // Получаем значение ячейки
              const value = cell.formattedValue || 
                           (cell.effectiveValue?.stringValue) ||
                           (cell.effectiveValue?.numberValue?.toString()) ||
                           (cell.effectiveValue?.boolValue?.toString()) ||
                           '';
              
              // Получаем гиперссылку, если она есть
              // Гиперссылка может быть в разных местах структуры API
              let link = null;
              if (cell.hyperlink) {
                link = cell.hyperlink;
              } else if (cell.userEnteredValue?.hyperlink) {
                link = cell.userEnteredValue.hyperlink;
              } else if (cell.effectiveValue?.hyperlink) {
                link = cell.effectiveValue.hyperlink;
              }
              
              rowValues.push({ value, link });
            }
          } else {
            // Если строка пустая, добавляем пустой массив
            rowValues.push({ value: '', link: null });
          }
          result.push(rowValues);
        }
      }
    }
  }
  
  return result;
};

