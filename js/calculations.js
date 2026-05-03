export const Calcs = {
  getVacationCoefficient(year, month, vacationDays = []) {
    const totalDaysInMonth = new Date(year, parseInt(month) + 1, 0).getDate();
    let workDays = 0;
    let vacWorkDays = 0;
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const date = new Date(year, month, d);
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workDays++;
        if (vacationDays.includes(d)) vacWorkDays++;
      }
    }
    return workDays === 0 ? 0 : (workDays - vacWorkDays) / workDays;
  },

  calculateProjectFinances(project, allEmployees, year, month) {
    let totalEffCap = 0;
    let totalCost = 0;

    allEmployees.forEach((emp) => {
      const asgn = emp.assignments?.find((a) => a.projectId === project.id);
      if (asgn) {
        const vCoeff = this.getVacationCoefficient(
          year,
          month,
          emp.vacations || [],
        );
        const effCap = asgn.capacity * asgn.fit * vCoeff;
        totalEffCap += effCap;
        totalCost += emp.salary * Math.max(0.5, asgn.capacity);
      }
    });

    const capForRev = Math.max(project.capacity, totalEffCap);
    const revPerCap = project.budget / (capForRev || 1);
    const totalRevenue = revPerCap * totalEffCap;

    return {
      usedCapacity: totalEffCap.toFixed(2),
      profit: totalRevenue - totalCost,
    };
  },
};
