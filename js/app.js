import { Storage } from "./storage.js";
import { UI } from "./ui.js";
import { Calcs } from "./calculations.js";

// Делаем функции доступными глобально для onclick в HTML
window.UI = UI;

const App = {
  state: {
    year: 2026,
    month: 0,
    view: "projects",
    editingEmployeeId: null,
    mode: "edit",
  },

  init() {
    this.renderMonthSelector();
    this.bindEvents();
    this.render();
  },

  renderMonthSelector() {
    const mSelect = document.getElementById("monthSelect");
    const months = [
      "Январь",
      "Февраль",
      "Март",
      "Апрель",
      "Май",
      "Июнь",
      "Июль",
      "Август",
      "Сентябрь",
      "Октябрь",
      "Ноябрь",
      "Декабрь",
    ];
    mSelect.innerHTML = months
      .map((n, i) => `<option value="${i}">${n}</option>`)
      .join("");
    mSelect.value = this.state.month;
  },

  bindEvents() {
    document.getElementById("monthSelect").onchange = (e) => {
      this.state.month = parseInt(e.target.value);
      this.render();
    };
    document.getElementById("yearSelect").onchange = (e) => {
      this.state.year = parseInt(e.target.value);
      this.render();
    };

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.onclick = () => {
        this.state.view = btn.dataset.tab;
        document
          .querySelectorAll(".nav-item")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.render();
      };
    });

    document.getElementById("addItemBtn").onclick = () => {
      this.state.mode = "edit";
      this.state.editingEmployeeId = null;
      UI.toggleSidePanel(true);
      this.renderForm();
    };

    document.getElementById("closePanel").onclick = () =>
      UI.toggleSidePanel(false);
    document.getElementById("modalOverlay").onclick = () =>
      UI.toggleSidePanel(false);

    document.getElementById("mainForm").onsubmit = (e) => {
      e.preventDefault();
      this.handleFormSubmit(e.target);
    };

    // Глобальные методы для UI
    window.openVacations = (id) => {
      this.state.mode = "vacation";
      this.state.editingEmployeeId = id;
      UI.toggleSidePanel(true);
      this.renderForm();
    };
    window.saveVacations = () => this.handleVacationSave();
    window.deleteItem = (id) => {
      if (confirm("Удалить?")) this.deleteItem(id);
    };
  },

  render() {
    const data = Storage.getMonthData(this.state.year, this.state.month);
    const container = document.getElementById("tableWrapper");
    document.getElementById("viewTitle").textContent =
      this.state.view === "projects" ? "Проекты" : "Сотрудники";

    if (this.state.view === "projects") {
      UI.renderProjects(
        data.projects,
        data.employees,
        container,
        this.state.year,
        this.state.month,
        Calcs,
      );
    } else {
      UI.renderEmployees(data.employees, container);
    }
  },

  renderForm() {
    const form = document.getElementById("mainForm");
    const data = Storage.getMonthData(this.state.year, this.state.month);
    document.getElementById("panelTitle").textContent =
      this.state.mode === "vacation" ? "Календарь отпусков" : "Редактирование";

    if (this.state.mode === "vacation") {
      const emp = data.employees.find(
        (e) => e.id === this.state.editingEmployeeId,
      );
      UI.renderVacationCalendar(emp, this.state.year, this.state.month, form);
    } else if (this.state.editingEmployeeId) {
      const emp = data.employees.find(
        (e) => e.id === this.state.editingEmployeeId,
      );
      UI.renderAssignmentForm(emp, data.projects, form);
    } else {
      this.state.view === "projects"
        ? this.renderProjectFields(form)
        : this.renderEmployeeFields(form);
    }
  },

  handleFormSubmit(formElement) {
    const data = Storage.getMonthData(this.state.year, this.state.month);
    const formData = new FormData(formElement);

    if (this.state.editingEmployeeId && this.state.mode === "edit") {
      const emp = data.employees.find(
        (e) => e.id === this.state.editingEmployeeId,
      );
      const selectedProjectIds = formData.getAll("projectId");
      emp.assignments = selectedProjectIds.map((id) => ({
        projectId: id,
        capacity: parseFloat(formData.get(`cap_${id}`)) || 0,
        fit: parseFloat(formData.get(`fit_${id}`)) || 1,
      }));
    } else {
      const newItem = {
        id: Date.now().toString(),
        ...Object.fromEntries(formData.entries()),
        assignments: [],
        vacations: [],
      };
      if (this.state.view === "projects") {
        newItem.budget = parseFloat(newItem.budget);
        newItem.capacity = parseFloat(newItem.capacity);
        data.projects.push(newItem);
      } else {
        newItem.salary = parseFloat(newItem.salary);
        data.employees.push(newItem);
      }
    }

    Storage.saveMonthData(this.state.year, this.state.month, data);
    UI.toggleSidePanel(false);
    this.render();
  },

  handleVacationSave() {
    const data = Storage.getMonthData(this.state.year, this.state.month);
    const emp = data.employees.find(
      (e) => e.id === this.state.editingEmployeeId,
    );
    emp.vacations = Array.from(
      document.querySelectorAll(".calendar-day.selected"),
    ).map((el) => parseInt(el.dataset.day));
    Storage.saveMonthData(this.state.year, this.state.month, data);
    UI.toggleSidePanel(false);
    this.render();
  },

  deleteItem(id) {
    const data = Storage.getMonthData(this.state.year, this.state.month);
    data.projects = data.projects.filter((p) => p.id !== id);
    data.employees = data.employees.filter((e) => e.id !== id);
    Storage.saveMonthData(this.state.year, this.state.month, data);
    this.render();
  },

  renderProjectFields(f) {
    f.innerHTML = `
        <input name="name" placeholder="Название" required>
        <input name="company" placeholder="Компания" required>
        <input name="budget" type="number" placeholder="Бюджет" required>
        <input name="capacity" type="number" step="0.1" placeholder="Целевая мощность" required>
        <button type="submit" class="btn-add">Создать проект</button>`;
  },

  renderEmployeeFields(f) {
    f.innerHTML = `
        <input name="name" placeholder="Имя" required>
        <input name="surname" placeholder="Фамилия" required>
        <select name="position">
            <option>Junior</option>
            <option>Middle</option>
            <option>Senior</option>
        </select>
        <input name="salary" type="number" placeholder="Зарплата" required>
        <button type="submit" class="btn-add">Добавить сотрудника</button>`;
  },
};

App.init();
