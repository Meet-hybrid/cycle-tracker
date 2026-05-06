const calculateCycleData = (lastPeriodDate, cycleLength, periodLength) => {

  const today = new Date();
  const lastPeriod = new Date(lastPeriodDate);

  const diffTime = today - lastPeriod;               // Difference in milliseconds
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); // Convert to days

  const currentCycleDay = (diffDays % cycleLength) + 1;

  const cyclesPassed = Math.floor(diffDays / cycleLength);
  const nextPeriodDate = new Date(lastPeriod);
  nextPeriodDate.setDate(lastPeriod.getDate() + (cyclesPassed + 1) * cycleLength);

  const daysUntilNextPeriod = Math.ceil((nextPeriodDate - today) / (1000 * 60 * 60 * 24));

  let phase;
  let phaseDescription;

  if (currentCycleDay <= periodLength) {
    phase = "menstrual";
    phaseDescription = "Your period is active. Rest and take care of yourself.";
  } else if (currentCycleDay <= 13) {
    phase = "follicular";
    phaseDescription = "Energy is building. Good time for new projects and socializing.";
  } else if (currentCycleDay <= 16) {
    phase = "ovulation";
    phaseDescription = "Peak energy and confidence. You may feel your best now.";
  } else {
    phase = "luteal";
    phaseDescription = "Energy slowing down. Prioritize rest and self-care.";
  }

  const ovulationDate = new Date(lastPeriod);
  ovulationDate.setDate(lastPeriod.getDate() + cyclesPassed * cycleLength + 13);

  return {
    currentCycleDay,
    cycleLength,
    nextPeriodDate: nextPeriodDate.toISOString().split("T")[0],  // Format: YYYY-MM-DD
    daysUntilNextPeriod,
    ovulationDate: ovulationDate.toISOString().split("T")[0],
    phase,
    phaseDescription,
    lastPeriodDate: lastPeriod.toISOString().split("T")[0],
  };
};

module.exports = calculateCycleData;