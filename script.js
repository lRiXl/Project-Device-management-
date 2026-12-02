
// 1. СОЗДАЁМ СПИСОК УСТРОЙСТВ

const defaultDevices = [
    {
        id: 1,
        name: "Camera-01",
        type: "Камера",
        online: true,
        version: "1.0",
        updateVersion: "1.1"
    },
    {
        id: 2,
        name: "Sensor-01",
        type: "Датчик температуры",
        online: true,
        version: "1.2",
        updateVersion: "1.2"
    },
    {
        id: 3,
        name: "Motion-01",
        type: "Датчик движения",
        online: false,
        version: "1.0",
        updateVersion: "1.1"
    },
    {
        id: 4,
        name: "Light-01",
        type: "Умная лампа",
        online: true,
        version: "1.0",
        updateVersion: "1.2"
    },
    {
        id: 5,
        name: "Gateway-01",
        type: "Шлюз",
        online: true,
        version: "2.0",
        updateVersion: "2.0"
    }
];

// 2. ЗАГРУЗКА СОХРАНЁННЫХ ДАННЫХ

let devices = JSON.parse(
    localStorage.getItem("devices")
) || defaultDevices;

let logs = JSON.parse(
    localStorage.getItem("logs")
) || [];

// Список устройств, которые сейчас обновляются
const updating = new Set();

// 3. СОХРАНЕНИЕ

function saveData() {
    localStorage.setItem(
        "devices",
        JSON.stringify(devices)
    );

    localStorage.setItem(
        "logs",
        JSON.stringify(logs)
    );
}

// 4. ЖУРНАЛ СОБЫТИЙ

function addLog(message) {
    const time = new Date().toLocaleString("ru-RU");

    logs.unshift({
        message: message,
        time: time
    });

    saveData();
    renderLogs();
}

// 5. СТАТИСТИКА

function renderStats() {
    const online = devices.filter(
        device => device.online
    ).length;

    document.getElementById("total-count").textContent =
        devices.length;

    document.getElementById("online-count").textContent =
        online;

    document.getElementById("offline-count").textContent =
        devices.length - online;
}

// 6. ОТОБРАЖЕНИЕ ТАБЛИЦЫ

function renderTable() {
    const list = document.getElementById("device-list");

    list.innerHTML = devices.map(device => `
        <tr>
            <td>${device.name}</td>
            <td>${device.type}</td>
            <td>
                <span class="status ${device.online ? "online" : "offline"}">
                    ${device.online ? "Online" : "Offline"}
                </span>
            </td>
            <td>${device.version}</td>
            <td>
                <button class="action-btn"
                    onclick="toggleDevice(${device.id})">
                    ${device.online ? "Выключить" : "Включить"}
                </button>
            </td>
        </tr>
    `).join("");
}

// 7. КАРТОЧКИ УСТРОЙСТВ

function renderDevices() {
    const container = document.getElementById("device-cards");

    container.innerHTML = devices.map(device => `
        <div class="device-card">
            <h3>${device.name}</h3>
            <p>Тип: ${device.type}</p>
            <p>Версия ПО: ${device.version}</p>

            <span class="status ${device.online ? "online" : "offline"}">
                ${device.online ? "Online" : "Offline"}
            </span>

            <br><br>

            <button class="action-btn"
                onclick="toggleDevice(${device.id})">
                ${device.online ? "Выключить" : "Включить"}
            </button>

            <button class="action-btn"
                onclick="renameDevice(${device.id})">
                Переименовать
            </button>
        </div>
    `).join("");
}

// 8. ВКЛЮЧЕНИЕ И ВЫКЛЮЧЕНИЕ

function toggleDevice(id) {
    const device = devices.find(d => d.id === id);

    if (!device) return;

    if (updating.has(id)) return;

    device.online = !device.online;

    addLog(
        `${device.name}: ${
            device.online ? "устройство включено" : "устройство выключено"
        }`
    );

    renderAll();
}

// 9. ИЗМЕНЕНИЕ НАЗВАНИЯ

function renameDevice(id) {
    const device = devices.find(d => d.id === id);

    if (!device) return;

    const newName = prompt(
        "Введите новое название устройства:",
        device.name
    );

    if (newName && newName.trim()) {
        const oldName = device.name;

        device.name = newName.trim();

        addLog(
            `Устройство ${oldName} переименовано в ${device.name}`
        );

        renderAll();
    }
}

// 10. СПИСОК ОБНОВЛЕНИЙ

function renderUpdates() {
    const container = document.getElementById("update-list");

    container.innerHTML = devices.map(device => {
        const hasUpdate = device.version !== device.updateVersion;
        const isUpdating = updating.has(device.id);

        return `
            <div class="update-item">
                <h3>${device.name}</h3>

                <p>Текущая версия: ${device.version}</p>

                <p>Доступная версия: ${device.updateVersion}</p>

                <div class="progress">
                    <div class="progress-bar"
                        id="progress-${device.id}">
                    </div>
                </div>

                <p id="update-status-${device.id}">
                    ${isUpdating ? "Установка..." :
                    hasUpdate ? "Доступно обновление" :
                    "Обновления не требуются"}
                </p>

                <button class="action-btn"
                    ${!hasUpdate || !device.online || isUpdating ? "disabled" : ""}
                    onclick="updateDevice(${device.id})">
                    Установить обновление
                </button>
            </div>
        `;
    }).join("");
}

// 11. ИМИТАЦИЯ ОБНОВЛЕНИЯ ПО

function updateDevice(id) {
    const device = devices.find(d => d.id === id);

    if (!device || !device.online || updating.has(id)) return;

    if (device.version === device.updateVersion) return;

    updating.add(id);

    renderUpdates();

    addLog(`Начато обновление ${device.name}`);

    let progress = 0;

    const interval = setInterval(() => {
        progress += 10;

        const bar = document.getElementById(`progress-${id}`);

        if (bar) {
            bar.style.width = progress + "%";
        }

        if (progress >= 100) {
            clearInterval(interval);

            device.version = device.updateVersion;

            updating.delete(id);

            addLog(`Обновление ${device.name} завершено`);

            renderAll();
        }
    }, 200);
}

// 12. ОТОБРАЖЕНИЕ ЖУРНАЛА

function renderLogs() {
    const container = document.getElementById("event-list");

    if (logs.length === 0) {
        container.innerHTML = "<p>Событий пока нет.</p>";
        return;
    }

    container.innerHTML = logs.map(log => `
        <div class="event">
            ${log.message}
            <small>${log.time}</small>
        </div>
    `).join("");
}

// 13. ПЕРЕКЛЮЧЕНИЕ РАЗДЕЛОВ

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {

        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelectorAll(".page").forEach(page => {
            page.classList.remove("active");
        });

        button.classList.add("active");

        const pageId = button.dataset.page;

        document.getElementById(pageId).classList.add("active");

        const titles = {
            dashboard: "Главная панель",
            devices: "Устройства",
            updates: "Обновления ПО",
            logs: "Журнал событий"
        };

        document.getElementById("page-title").textContent =
            titles[pageId];
    });
});

// 14. ОБНОВЛЕНИЕ ВСЕГО ИНТЕРФЕЙСА

function renderAll() {
    saveData();
    renderStats();
    renderTable();
    renderDevices();
    renderUpdates();
    renderLogs();
}

// ЗАПУСК ПРИ ОТКРЫТИИ СТРАНИЦЫ

renderAll();
