let programs = [];

// Загрузка списка программ
async function loadPrograms() {
    try {
        const response = await fetch('programs.json');
        const data = await response.json();
        programs = data.programs;
        renderPrograms(programs);
        updateCounter(programs.length);
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        document.getElementById('programList').innerHTML = `
            <div class="empty-state">
                <div class="big-icon">❌</div>
                <p>Не удалось загрузить список программ</p>
                <button onclick="loadPrograms()" style="margin-top:15px;padding:10px 25px;border:none;border-radius:10px;background:#00d2ff;color:#1a1a2e;cursor:pointer;font-weight:600;">Попробовать снова</button>
            </div>
        `;
    }
}

// Отображение списка
function renderPrograms(programsList) {
    const container = document.getElementById('programList');
    
    if (!programsList || programsList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="big-icon">🔍</div>
                <p>Ничего не найдено</p>
            </div>
        `;
        return;
    }

    // Группируем по первой букве
    const grouped = {};
    programsList.forEach(program => {
        const firstLetter = program.name.charAt(0).toUpperCase();
        if (!grouped[firstLetter]) {
            grouped[firstLetter] = [];
        }
        grouped[firstLetter].push(program);
    });

    // Сортируем буквы
    const sortedLetters = Object.keys(grouped).sort();

    let html = '';
    sortedLetters.forEach(letter => {
        html += `<div class="category-divider">${letter}</div>`;
        grouped[letter].forEach(program => {
            html += `
                <a href="${program.url}" target="_blank" class="program-item" title="Перейти на официальный сайт">
                    <div class="icon">${program.icon || '📄'}</div>
                    <div class="info">
                        <div class="name">${program.name}</div>
                        <div class="description">${program.description || ''}</div>
                    </div>
                    <span class="badge">Скачать</span>
                    <span class="arrow">→</span>
                </a>
            `;
        });
    });

    container.innerHTML = html;
}

// Обновление счетчика
function updateCounter(count) {
    document.getElementById('counter').textContent = `Всего программ: ${count}`;
}

// Поиск
function searchPrograms() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (!query) {
        renderPrograms(programs);
        updateCounter(programs.length);
        return;
    }

    const filtered = programs.filter(program => 
        program.name.toLowerCase().includes(query) || 
        (program.description && program.description.toLowerCase().includes(query))
    );
    
    renderPrograms(filtered);
    updateCounter(filtered.length);
}

// Запуск
loadPrograms();