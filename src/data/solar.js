import { bodies, comet, star } from "./system";

// A visual model of Raja's stack, not a model of astronomical planets.
const arrangement = [
  { orbit: 160, radius: 22, phase: 3.4, symbol: "J" },
  { orbit: 270, radius: 30, phase: 5.4, symbol: "S" },
  { orbit: 385, radius: 29, phase: 2.3, symbol: "P" },
  { orbit: 505, radius: 22, phase: .55, symbol: "K" },
  { orbit: 620, radius: 32, phase: 4.1, symbol: "aws" },
];
export const technologyBodies = [
  ...bodies.map((body, index) => ({ ...body, ...arrangement[index], period: body.period * 4, ring: body.id === "aws" })),
  { ...comet, orbit: 575, radius: 20, phase: 1.3, period: 200, symbol: "R", ring: false },
];
export const technologyCore = star;
