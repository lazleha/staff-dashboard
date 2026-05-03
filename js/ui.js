export const UI = {
  renderProjects(projects, allEmployees, container, year, month, Calcs) {
    let html = `
            <table>
                <thead>
                    <tr>
                        <th>Компания</th>
                        <th>Проект</th>
                        <th>Бюджет</th>
                        <th>Мощность</th>
                        <th>Прибыль</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
        `;

    projects.forEach((project) => {
      const finances = Calcs.calculateProjectFinances(
        project,
        allEmployees,
        year,
        month,
      );
      const incomeClass = finances.profit >= 0 ? "income-pos" : "income-neg";

      html += `
                <tr>
                    <td>${project.company}</td>
                    <td>${project.name}</td>
                    <td>${project.budget} $</td>
                    <td>${finances.usedCapacity} / ${project.capacity}</td>
                    <td class="${incomeClass}">${finances.profit.toFixed(2)} $</td>
                    <td>
                        <button class="btn-del" onclick="deleteItem('${project.id}')">🗑️</button>
                    </td>
                </tr>
            `;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;
  },

  renderEmployees(employees, container) {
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

    employees.forEach((emp) => {
      html += `
                <tr data-emp-id="${emp.id}" style="cursor:pointer">
                    <td>${emp.name} ${emp.surname || ""}</td>
                    <td>${emp.position}</td>
                    <td>${emp.salary} $</td>
                    <td>
                        <button class="btn-vacation" onclick="event.stopPropagation(); openVacations('${emp.id}')">📅 Календарь</button>
                    </td>
                    <td>
                        <button class="btn-del" onclick="event.stopPropagation(); deleteItem('${emp.id}')">🗑️</button>
                    </td>
                </tr>
            `;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;
  },

  toggleSidePanel(isOpen) {
    const panel = document.getElementById("sidePanel");
    panel.classList.toggle("open", isOpen);
    document.getElementById("modalOverlay").style.display = isOpen
      ? "block"
      : "none";
  },

  renderAssignmentForm(emp, projects, form) {
    let html = `<h3>Проекты для ${emp.name}</h3>`;
    projects.forEach((p) => {
      const asgn = emp.assignments?.find((a) => a.projectId === p.id) || {
        capacity: 0,
        fit: 1,
      };
      html += `
                <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
                    <label><input type="checkbox" name="projectId" value="${p.id}" ${emp.assignments?.some((a) => a.projectId === p.id) ? "checked" : ""}> ${p.name}</label>
                    <div style="display:flex; gap:10px; margin-top:5px;">
                        <input type="number" name="cap_${p.id}" step="0.1" placeholder="Мощность" value="${asgn.capacity}">
                        <input type="number" name="fit_${p.id}" step="0.1" placeholder="Fit" value="${asgn.fit}">
                    </div>
                </div>
            `;
    });
    html += `<button type="submit" class="btn-add">Сохранить</button>`;
    form.innerHTML = html;
  },

  renderVacationCalendar(emp, year, month, form) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let html = `<h3>Отпуск: ${emp.name}</h3><div class="calendar-grid" style="display:grid; grid-template-columns: repeat(7, 1fr); gap:5px;">`;

    for (let d = 1; d <= daysInMonth; d++) {
      const isSelected = emp.vacations?.includes(d);
      html += `<div class="calendar-day ${isSelected ? "selected" : ""}" 
                        data-day="${d}" 
                        onclick="this.classList.toggle('selected')"
                        style="padding:10px; border:1px solid #ccc; text-align:center; cursor:pointer; background:${isSelected ? "#2ecc71" : "white"}">
                        ${d}
                    </div>`;
    }
    html += `</div><button type="button" class="btn-add" onclick="saveVacations()" style="margin-top:15px;">Сохранить отпуск</button>`;
    form.innerHTML = html;
  },
};
