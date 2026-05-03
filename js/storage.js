export const Storage = {
  getKey(year, month) {
    return `${year}-${month}`;
  },

  loadAll() {
    return JSON.parse(localStorage.getItem("monthlyData")) || {};
  },

  getMonthData(year, month) {
    const allData = this.loadAll();
    const key = this.getKey(year, month);
    return allData[key] || { employees: [], projects: [] };
  },

  saveMonthData(year, month, data) {
    const allData = this.loadAll();
    const key = this.getKey(year, month);
    allData[key] = data;
    localStorage.setItem("monthlyData", JSON.stringify(allData));
  },

  findLastAvailableData() {
    const keys = Object.keys(localStorage)
      .filter((k) => k.startsWith("data_"))
      .sort()
      .reverse();

    if (keys.length > 0) {
      return JSON.parse(localStorage.getItem(keys[0]));
    }
    return null;
  },
};
