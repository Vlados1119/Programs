let programs = [];
let selectedPrograms = new Set();

// Загрузка списка программ
async function loadPrograms() {
    try {
        const response = await fetch('programs.json');
        const data = await response.json();
        programs = data.programs;
        renderPrograms();
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        document.getElementById('programList').innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>Ошибка загрузки списка программ</p>
                <button onclick="loadPrograms()" style="margin-top:10px;padding:8px 20px;border:none;border-radius:8px;background:#00d2ff;color:#1a1a2e;cursor:pointer;">Попробовать снова</button>
            </div>
        `;
    }
}

// Отображение списка
function renderPrograms() {
    const container = document.getElementById('programList');
    
    if (!programs || programs.length === 0) {
        container.innerHTML = '<div class="loading">Нет программ для отображения</div>';
        return;
    }

    container.innerHTML = programs.map((program, index) => `
        <div class="program-item" data-index="${index}">
            <input type="checkbox" id="check-${index}" onchange="toggleProgram(${index})">
            <div class="info">
                <div class="name">${program.icon || '📄'} ${program.name}</div>
                <div class="description">${program.description || ''}</div>
            </div>
            <div class="badges">
                ${program.winget ? '<span class="badge badge-winget">winget</span>' : ''}
                ${program.url ? '<span class="badge badge-url">Ссылка</span>' : ''}
            </div>
            <div class="actions">
                ${program.url ? `<button class="btn-site" onclick="openSite('${program.url}')">🌐 Сайт</button>` : ''}
                ${program.winget ? `<button class="btn-install-single" onclick="installWinget('${program.winget}', '${program.name}')">⚡ Установить</button>` : ''}
            </div>
        </div>
    `).join('');

    updateUI();
}

// Выбор программы
function toggleProgram(index) {
    const checkbox = document.getElementById(`check-${index}`);
    if (checkbox.checked) {
        selectedPrograms.add(index);
    } else {
        selectedPrograms.delete(index);
    }
    updateUI();
}

// Обновление интерфейса
function updateUI() {
    const count = selectedPrograms.size;
    const btn = document.getElementById('installBtn');
    btn.textContent = count > 0 ? `🚀 Установить выбранное (${count})` : '🚀 Установить выбранное';
    btn.disabled = count === 0;
}

// Выбрать все
document.getElementById('selectAllBtn').addEventListener('click', () => {
    programs.forEach((_, index) => {
        document.getElementById(`check-${index}`).checked = true;
        selectedPrograms.add(index);
    });
    updateUI();
});

// Снять все
document.getElementById('deselectAllBtn').addEventListener('click', () => {
    programs.forEach((_, index) => {
        document.getElementById(`check-${index}`).checked = false;
        selectedPrograms.delete(index);
    });
    updateUI();
});

// Открыть сайт
function openSite(url) {
    if (url) window.open(url, '_blank');
}

// Установка через winget
async function installWinget(wingetId, name) {
    const status = document.getElementById('status');
    status.className = 'status active';
    status.innerHTML = `<div>⏳ Установка <strong>${name}</strong>...</div><div class="log"></div>`;

    try {
        if (!window.installer) {
            throw new Error('Инсталлятор не доступен. Установите winget или используйте браузер с поддержкой API.');
        }
        
        const result = await window.installer.install(wingetId);
        
        if (result.success) {
            status.className = 'status active success';
            status.innerHTML = `<div>✅ <strong>${name}</strong> успешно установлен!</div>`;
        } else {
            status.className = 'status active error';
            status.innerHTML = `<div>❌ Ошибка установки <strong>${name}</strong>: ${result.error}</div>`;
        }
    } catch (error) {
        status.className = 'status active error';
        status.innerHTML = `<div>❌ Ошибка: ${error.message}</div>`;
    }
}

// Установка выбранных
document.getElementById('installBtn').addEventListener('click', async () => {
    if (selectedPrograms.size === 0) return;

    const status = document.getElementById('status');
    status.className = 'status active';
    status.innerHTML = '<div>⏳ Установка выбранных программ...</div><div class="log"></div>';

    const logDiv = status.querySelector('.log');
    let successCount = 0;
    let failCount = 0;

    for (const index of selectedPrograms) {
        const program = programs[index];
        logDiv.innerHTML += `⏳ Установка ${program.name}...\n`;

        if (program.winget) {
            try {
                if (!window.installer) {
                    throw new Error('Инсталлятор не доступен');
                }
                const result = await window.installer.install(program.winget);
                if (result.success) {
                    logDiv.innerHTML += `✅ ${program.name} установлен\n`;
                    successCount++;
                } else {
                    logDiv.innerHTML += `❌ ${program.name}: ${result.error}\n`;
                    failCount++;
                }
            } catch (error) {
                logDiv.innerHTML += `❌ ${program.name}: ${error.message}\n`;
                failCount++;
            }
        } else if (program.url) {
            logDiv.innerHTML += `🌐 Открываем страницу ${program.name}\n`;
            window.open(program.url, '_blank');
            successCount++;
        } else {
            logDiv.innerHTML += `❌ ${program.name}: нет способа установки\n`;
            failCount++;
        }

        // Прокрутка лога
        logDiv.scrollTop = logDiv.scrollHeight;
    }

    status.className = 'status active';
    const resultMsg = `📊 Готово! Успешно: ${successCount}, Ошибок: ${failCount}`;
    status.innerHTML = `<div>${resultMsg}</div><div class="log">${logDiv.innerHTML}</div>`;
});

// Запуск
loadPrograms();

// Интеграция с WinGet (через внешний интерфейс)
// Это будет работать только если вы используете Electron или Node.js
window.installer = {
    install: async (wingetId) => {
        // Для браузерной версии показываем сообщение
        return new Promise((resolve) => {
            resolve({
                success: false,
                error: 'Для установки через winget используйте десктопную версию приложения'
            });
        });
    }
};

// Для Electron/Desktop версии можно заменить на реальный вызов
console.log('💡 Для десктопной версии добавьте интеграцию с winget');