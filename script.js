// ===== Лабораторная работа №8. To-Do List: DOM, localStorage, фильтр =====

// 1. Находим нужные элементы страницы по id
const taskInput = document.getElementById('taskInput');           // поле ввода
const addTaskBtn = document.getElementById('addTaskBtn');         // кнопка «Добавить»
const taskList = document.getElementById('taskList');             // список <ul>
const filterButtons = {                                           // кнопки фильтра
    all: document.getElementById('filterAll'),
    completed: document.getElementById('filterCompleted'),
    uncompleted: document.getElementById('filterUncompleted')
};

// 2. Состояние приложения
const STORAGE_KEY = 'todo_tasks';     // ключ, под которым список хранится в браузере
let tasks = loadTasks();              // массив задач: { id, text, completed }
let currentFilter = 'all';            // текущий фильтр: all | completed | uncompleted

// 3. Сохранение и загрузка (localStorage)
function loadTasks() {
    try {
        // из хранилища приходит строка JSON, превращаем её обратно в массив
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
        return [];                    // если данные повреждены, начинаем с пустого списка
    }
}

function saveTasks() {
    // localStorage хранит только строки, поэтому массив превращаем в JSON
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// 4. Отрисовка списка: строим <li> заново из массива tasks с учётом фильтра
function renderTasks() {
    taskList.innerHTML = '';          // очищаем список

    // оставляем только те задачи, которые подходят под выбранный фильтр
    const visible = tasks.filter(function (task) {
        if (currentFilter === 'completed') return task.completed;
        if (currentFilter === 'uncompleted') return !task.completed;
        return true;                  // «Все»
    });

    visible.forEach(function (task) {
        const li = document.createElement('li');             // строка списка
        if (task.completed) {
            li.classList.add('completed');                   // выполненная: зачёркнута (CSS)
        }

        const span = document.createElement('span');         // текст задачи
        span.textContent = task.text;                        // textContent вставляет текст безопасно
        span.title = 'Нажмите, чтобы отметить выполненной';

        const deleteBtn = document.createElement('button');  // кнопка удаления
        deleteBtn.textContent = 'Удалить';

        li.appendChild(span);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);

        // Клик по тексту: меняем статус задачи, сохраняем и перерисовываем
        span.addEventListener('click', function () {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        });

        // Клик по кнопке: удаляем задачу из массива, сохраняем и перерисовываем
        deleteBtn.addEventListener('click', function () {
            tasks = tasks.filter(function (t) {
                return t.id !== task.id;                     // оставляем все задачи, кроме удаляемой
            });
            saveTasks();
            renderTasks();
        });
    });
}

// 5. Добавление новой задачи
function addTask() {
    const text = taskInput.value.trim();     // берём текст и убираем пробелы по краям

    // Проверка: поле не должно быть пустым
    if (text === '') {
        taskInput.classList.add('error');    // подсвечиваем поле красным
        taskInput.focus();
        return;                              // задачу не добавляем
    }

    tasks.push({
        id: Date.now() + Math.random(),      // уникальный номер задачи
        text: text,
        completed: false
    });
    saveTasks();                             // сохраняем в localStorage
    renderTasks();                           // обновляем список на странице

    taskInput.value = '';
    taskInput.focus();
}

// 6. Фильтр: подсвечиваем активную кнопку и перерисовываем список
function setFilter(name) {
    currentFilter = name;
    Object.keys(filterButtons).forEach(function (key) {
        // класс active получает только кнопка выбранного фильтра
        filterButtons[key].classList.toggle('active', key === name);
    });
    renderTasks();
}

// 7. Обработчики событий
addTaskBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {             // Enter в поле = нажатие «Добавить»
        addTask();
    }
});

taskInput.addEventListener('input', function () {
    taskInput.classList.remove('error');     // начали вводить: убираем красную подсветку
});

filterButtons.all.addEventListener('click', function () { setFilter('all'); });
filterButtons.completed.addEventListener('click', function () { setFilter('completed'); });
filterButtons.uncompleted.addEventListener('click', function () { setFilter('uncompleted'); });

// 8. При открытии страницы показываем сохранённые задачи
renderTasks();
