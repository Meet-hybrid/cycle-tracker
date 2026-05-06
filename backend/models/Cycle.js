const mongoose = require("mongoose");

const cycleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,  
      ref: "User",                           
      required: true,
    },
    lastPeriodDate: {
      type: Date,
      required: true,                        
    },
    cycleLength: {
      type: Number,
      required: true,
      default: 28,                           
      min: 21,                               
      max: 45,                               
    },
    periodLength: {
      type: Number,
      default: 5,                            
      min: 2,
      max: 10,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cycle", cycleSchema);