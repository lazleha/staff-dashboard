import { calculateProjectFinances } from './calculations.js';

export const UI = {
    // Отрисовка таблицы проектов
    renderProjects(projects, assignments, employees) {
        const container = document.getElementById('tableWrapper');
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Компания</th>
                        <th>Проект</th>
                        <th>Бюджет</th>
                        <th>Мощность</th>
                        <th>Доход</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
        `;

        projects.forEach(project => {
            const finances = calculateProjectFinances(project, assignments, employees);
            const incomeClass = finances.profit >= 0 ? 'income-pos' : 'income-neg';

            html += `
                <tr>
                    <td>${project.company}</td>
                    <td>${project.name}</td>
                    <td>${project.budget} $</td>
                    <td>${finances.totalCapacity.toFixed(2)} / ${project.targetCapacity}</td>
                    <td class="${incomeClass}">${finances.profit.toFixed(2)} $</td>
                    <td>
                        <button class="btn-del" onclick="window.app.deleteProject('${project.id}')">🗑️</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        container.innerHTML = html;
        document.getElementById('viewTitle').innerText = 'Проекты';
    },

    // Отрисовка таблицы сотрудников
    renderEmployees(employees) {
        const container = document.getElementById('tableWrapper');
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Имя</th>
                        <th>Позиция</th>
                        <th>Зарплата</th>
                        <th>Отпуск</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
        `;

        employees.forEach(emp => {
            html += `
                <tr>
                    <td>${emp.name}</td>
                    <td>${emp.position}</td>
                    <td>${emp.salary} $</td>
                    <td>
                        <button class="btn-vacation" onclick="window.app.openVacationModal('${emp.id}')">📅 Календарь</button>
                    </td>
                    <td>
                        <button class="btn-del" onclick="window.app.deleteEmployee('${emp.id}')">🗑️</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        container.innerHTML = html;
        document.getElementById('viewTitle').innerText = 'Сотрудники';
    },

    // Управление боковой панелью (Side Panel)
    togglePanel(isOpen, title = '', formHtml = '') {
        const panel = document.getElementById('sidePanel');
        if (isOpen) {
            document.getElementById('panelTitle').innerText = title;
            document.getElementById('mainForm').innerHTML = formHtml;
            panel.classList.add('open');
        } else {
            panel.classList.remove('open');
        }
    }
};