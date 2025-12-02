const API_URL = 'http://localhost:8080/api';

// === КОНФИГУРАЦИЯ СУЩНОСТЕЙ ===
// Здесь мы описываем, как отображать и редактировать каждую таблицу
const ENTITIES = {
    shops: {
        label: 'Магазины',
        url: '/shops',
        columns: [
            { key: 'id', name: 'ID' },
            { key: 'shopName', name: 'Название' },
            { key: 'address', name: 'Адрес' }
        ],
        fields: [
            { name: 'shopName', label: 'Название', type: 'text' },
            { name: 'address', label: 'Адрес', type: 'text' }
        ]
    },
    products: {
        label: 'Продукты',
        url: '/products',
        columns: [
            { key: 'id', name: 'ID' },
            { key: 'prodName', name: 'Название' },
            { key: 'unit', name: 'Ед. изм.' }
        ],
        fields: [
            { name: 'prodName', label: 'Название', type: 'text' },
            { name: 'unit', label: 'Ед. измерения', type: 'text' }
        ]
    },
    departments: {
        label: 'Паспортные столы',
        url: '/departments',
        columns: [
            { key: 'id', name: 'ID' },
            { key: 'departName', name: 'Название' }
        ],
        fields: [
            { name: 'departName', label: 'Название', type: 'text' }
        ]
    },
    passports: {
        label: 'Паспорта',
        url: '/passports',
        columns: [
            { key: 'id', name: 'ID' },
            { key: 'passportNum', name: 'Номер' },
            { key: 'issueDate', name: 'Дата выдачи' },
            { key: 'departmentName', name: 'Отдел' }
        ],
        fields: [
            { name: 'passportNum', label: 'Номер', type: 'text' },
            { name: 'issueDate', label: 'Дата выдачи', type: 'date' },
            // Поле типа select подгружает данные из другой таблицы
            { name: 'departmentId', label: 'Отдел', type: 'select', source: 'departments', display: 'departName' }
        ]
    },
    employees: {
        label: 'Сотрудники',
        url: '/employees',
        columns: [
            { key: 'id', name: 'ID' },
            { key: 'lastName', name: 'Фамилия' },
            { key: 'firstName', name: 'Имя' },
            { key: 'shopName', name: 'Магазин' },
            { key: 'passportNum', name: 'Паспорт' }
        ],
        fields: [
            { name: 'lastName', label: 'Фамилия', type: 'text' },
            { name: 'firstName', label: 'Имя', type: 'text' },
            { name: 'middleName', label: 'Отчество', type: 'text' },
            { name: 'address', label: 'Адрес', type: 'text' },
            { name: 'birthDate', label: 'Дата рождения', type: 'date' },
            { name: 'shopId', label: 'Магазин', type: 'select', source: 'shops', display: 'shopName' },
            { name: 'passportId', label: 'Паспорт', type: 'select', source: 'passports', display: 'passportNum' }
        ]
    },
    inventory: {
        label: 'Склад',
        url: '/inventory',
        columns: [
            { key: 'id', name: 'ID' },
            { key: 'shopName', name: 'Магазин' },
            { key: 'productName', name: 'Товар' },
            { key: 'quantity', name: 'Кол-во' },
            { key: 'price', name: 'Цена' }
        ],
        fields: [
            { name: 'quantity', label: 'Количество', type: 'number' },
            { name: 'price', label: 'Цена', type: 'number' },
            { name: 'shopId', label: 'Магазин', type: 'select', source: 'shops', display: 'shopName' },
            { name: 'productId', label: 'Продукт', type: 'select', source: 'products', display: 'prodName' }
        ]
    },
    sales: {
        label: 'Продажи',
        url: '/sales',
        columns: [
            { key: 'id', name: 'ID' },
            { key: 'saleDateTimestamp', name: 'Дата' }, // Можно отформатировать
            { key: 'productName', name: 'Товар' },
            { key: 'quantitySold', name: 'Продано' },
            { key: 'employeeFullName', name: 'Продавец' }
        ],
        fields: [
            { name: 'quantitySold', label: 'Количество', type: 'number' },
            { name: 'shopId', label: 'Магазин', type: 'select', source: 'shops', display: 'shopName' },
            { name: 'productId', label: 'Продукт', type: 'select', source: 'products', display: 'prodName' },
            // Хитрость: для вывода имени продавца склеиваем имя и фамилию в селекте
            { name: 'employeeId', label: 'Продавец', type: 'select', source: 'employees', display: item => `${item.lastName} ${item.firstName}` }
        ]
    }
};

// === ГЛОБАЛЬНОЕ СОСТОЯНИЕ ===
let currentEntityKey = null;
let currentEditId = null;

// === ИНИЦИАЛИЗАЦИЯ ===
document.addEventListener('DOMContentLoaded', () => {
    initMenu();
    setupEventListeners();
});

function initMenu() {
    const nav = document.getElementById('nav-menu');
    Object.keys(ENTITIES).forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'nav-btn';
        btn.textContent = ENTITIES[key].label;
        btn.onclick = () => loadEntity(key);
        nav.appendChild(btn);
    });
}

function setupEventListeners() {
    // Поиск
    document.getElementById('search-btn').onclick = () => {
        const query = document.getElementById('search-input').value;
        loadData(query);
    };

    // Открытие модалки добавления
    document.getElementById('add-btn').onclick = () => openModal();

    // Закрытие модалки
    document.getElementById('close-modal').onclick = closeModal;
    document.getElementById('cancel-modal').onclick = closeModal;

    // Сабмит формы
    document.getElementById('modal-form').onsubmit = handleFormSubmit;
}

// === ЛОГИКА ЗАГРУЗКИ ДАННЫХ ===

function loadEntity(key) {
    currentEntityKey = key;
    document.getElementById('page-title').textContent = ENTITIES[key].label;
    document.getElementById('toolbar').classList.remove('hidden');
    document.getElementById('search-input').value = '';
    
    // Подсветка активной кнопки
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    // (тут можно добавить логику поиска кнопки, но для простоты пропустим)

    loadData();
}

async function loadData(searchQuery = '') {
    const config = ENTITIES[currentEntityKey];
    const container = document.getElementById('data-container');
    container.innerHTML = 'Загрузка...';

    try {
        let url = API_URL + config.url;
        if (searchQuery) {
            url += `/search?keyword=${encodeURIComponent(searchQuery)}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('Ошибка сети');
        const data = await response.json();

        renderTable(data, config);
    } catch (error) {
        container.innerHTML = `<p style="color:red">Ошибка: ${error.message}</p>`;
    }
}

// === ОТРИСОВКА ТАБЛИЦЫ ===

function renderTable(data, config) {
    const container = document.getElementById('data-container');
    if (data.length === 0) {
        container.innerHTML = '<p>Нет данных.</p>';
        return;
    }

    let html = '<table><thead><tr>';
    // Заголовки
    config.columns.forEach(col => {
        html += `<th>${col.name}</th>`;
    });
    html += '<th>Действия</th></tr></thead><tbody>';

    // Строки
    data.forEach(item => {
        html += '<tr>';
        config.columns.forEach(col => {
            let val = item[col.key];
            if (val === null || val === undefined) val = '';
            html += `<td>${val}</td>`;
        });
        // Кнопки действий
        html += `
            <td>
                <button class="btn primary" onclick="editItem(${item.id})">✎</button>
                <button class="btn danger" onclick="deleteItem(${item.id})">🗑</button>
            </td>
        </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// === УДАЛЕНИЕ ===
window.deleteItem = async (id) => {
    if (!confirm('Вы уверены?')) return;
    try {
        const config = ENTITIES[currentEntityKey];
        const response = await fetch(`${API_URL}${config.url}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadData();
        } else {
            alert('Ошибка удаления');
        }
    } catch (e) {
        alert(e.message);
    }
};

// === РЕДАКТИРОВАНИЕ / СОЗДАНИЕ ===

window.editItem = async (id) => {
    // Загружаем актуальные данные объекта перед редактированием
    const config = ENTITIES[currentEntityKey];
    try {
        const response = await fetch(`${API_URL}${config.url}/${id}`);
        const item = await response.json();
        openModal(item);
    } catch (e) {
        alert('Ошибка загрузки данных: ' + e.message);
    }
};

async function openModal(item = null) {
    currentEditId = item ? item.id : null;
    const config = ENTITIES[currentEntityKey];
    const title = document.getElementById('modal-title');
    const formContainer = document.getElementById('form-fields');
    
    title.textContent = item ? `Редактирование: ${config.label}` : `Добавление: ${config.label}`;
    formContainer.innerHTML = 'Загрузка полей...';
    
    document.getElementById('modal').classList.remove('hidden');

    // Генерация полей формы
    let html = '';
    for (const field of config.fields) {
        const value = item ? (item[field.name] || '') : '';
        
        html += `<div class="form-group"><label>${field.label}</label>`;

        if (field.type === 'select') {
            // Если это селект, нужно загрузить данные для него
            html += `<select name="${field.name}" id="field-${field.name}">
                        <option value="">Загрузка...</option>
                     </select>`;
            // Асинхронная подгрузка опций
            loadOptions(field, value);
        } else {
            html += `<input type="${field.type}" name="${field.name}" value="${value}" required>`;
        }
        
        html += `</div>`;
    }
    formContainer.innerHTML = html;
}

async function loadOptions(fieldConfig, selectedValue) {
    // Получаем данные для выпадающего списка (например, список магазинов)
    const sourceEntity = ENTITIES[fieldConfig.source]; // 'shops' -> config
    try {
        const response = await fetch(`${API_URL}${sourceEntity.url}`);
        const data = await response.json();
        
        const select = document.getElementById(`field-${fieldConfig.name}`);
        if (!select) return;

        let optionsHtml = '<option value="0">Не выбрано</option>';
        data.forEach(opt => {
            const isSelected = (opt.id == selectedValue) ? 'selected' : '';
            // Определяем, что показывать в тексте опции
            let text = '';
            if (typeof fieldConfig.display === 'function') {
                text = fieldConfig.display(opt);
            } else {
                text = opt[fieldConfig.display];
            }
            
            optionsHtml += `<option value="${opt.id}" ${isSelected}>${text}</option>`;
        });
        select.innerHTML = optionsHtml;
    } catch (e) {
        console.error(e);
    }
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
}

async function handleFormSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = {};
    
    // Преобразуем FormData в JSON объект
    formData.forEach((value, key) => {
        // Если поле числовое (или ID), преобразуем
        if (key.endsWith('Id') || key === 'quantity' || key === 'price' || key === 'quantitySold') {
             data[key] = value ? Number(value) : 0;
        } else {
             data[key] = value;
        }
    });

    const config = ENTITIES[currentEntityKey];
    const method = currentEditId ? 'PUT' : 'POST';
    const url = currentEditId 
        ? `${API_URL}${config.url}/${currentEditId}`
        : `${API_URL}${config.url}`;

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            // Пытаемся прочитать ошибку от сервера
            const errorText = await response.text(); 
            // Часто Spring возвращает JSON с ошибкой, но может и stacktrace
            throw new Error(errorText || 'Ошибка сохранения');
        }

        closeModal();
        loadData(); // Обновить таблицу
    } catch (e) {
        alert('Ошибка: ' + e.message);
        console.error(e);
    }
}