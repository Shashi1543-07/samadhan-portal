// src/utils/emergencyNLP.js

/**
 * Heuristic NLP to classify priority & emergency tags.
 * Returns:
 *  - isEmergency: boolean
 *  - priority: "High" | "Medium" | "Normal"
 *  - priorityScore: number (higher = more urgent)
 *  - tags: string[] (matched keywords)
 *
 * You can extend/modify these lists anytime.
 */
export function analyzeEmergency(description = "", category = "") {
  const text = `${description} ${category}`.toLowerCase();

  const HIGH = [
    "fire",
    "short circuit",
    "electric shock",
    "smoke",
    "burning",
    "sparks",
    "gas leak",
    "major leak",
    "electrocution",
    "flooded",
    "medical emergency",
  ];

  const MEDIUM = [
    "leakage",
    "leaking",
    "pipe",
    "water issue",
    "flooding",
    "broken",
    "urgent",
    "no water",
    "no power",
    "power cut",
  ];

  const LOW = [
    "light",
    "bulb",
    "fan",
    "chair",
    "cleaning",
    "switch",
    "dust",
    "painting",
    "tap",
  ];

  let priority = "Normal";
  let priorityScore = 0;
  let isEmergency = false;
  const tags = [];

  const hit = (arr, weight, markEmergency = false) => {
    for (const k of arr) {
      if (text.includes(k)) {
        priorityScore += weight;
        tags.push(k);
        if (markEmergency) isEmergency = true;
      }
    }
  };

  hit(HIGH, 3, true);
  hit(MEDIUM, 2, false);
  hit(LOW, 1, false);

  if (priorityScore >= 3) priority = "High";
  else if (priorityScore >= 2) priority = "Medium";
  else priority = "Normal";

  // Hard bump: if certain words exist, force High emergency
  const hardHigh = ["fire", "short circuit", "electric shock", "medical emergency"];
  if (hardHigh.some((w) => text.includes(w))) {
    priority = "High";
    isEmergency = true;
  }

  return { isEmergency, priorityScore, priority, tags };
}
