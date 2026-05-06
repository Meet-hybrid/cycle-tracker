const express = require("express");
const Cycle = require("../models/Cycle");
const protect = require("../middleware/auth");
const calculateCycleData = require("../utils/cycleLogic");

const router = express.Router();

router.post("/save", protect, async (req, res) => {
  try {
    const { lastPeriodDate, cycleLength, periodLength } = req.body;
    const userId = req.user.userId;          // Comes from JWT token via protect middleware

    let cycle = await Cycle.findOne({ userId });

    if (cycle) {
      cycle.lastPeriodDate = lastPeriodDate;
      cycle.cycleLength = cycleLength || 28;
      cycle.periodLength = periodLength || 5;
      await cycle.save();
    } else {
      cycle = new Cycle({
        userId,
        lastPeriodDate,
        cycleLength: cycleLength || 28,
        periodLength: periodLength || 5,
      });
      await cycle.save();
    }

    const predictions = calculateCycleData(
      cycle.lastPeriodDate,
      cycle.cycleLength,
      cycle.periodLength
    );

    res.status(200).json({
      message: "Cycle data saved",
      cycle: predictions,
    });

  } catch (err) {
    console.error("Save cycle error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/predict", protect, async (req, res) => {
  try {
    const userId = req.user.userId;

    const cycle = await Cycle.findOne({ userId });

    if (!cycle) {
      return res.status(404).json({
        message: "No cycle data found. Please save your cycle data first.",
      });
    }

    const predictions = calculateCycleData(
      cycle.lastPeriodDate,
      cycle.cycleLength,
      cycle.periodLength
    );

    res.status(200).json({ cycle: predictions });

  } catch (err) {
    console.error("Predict error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;