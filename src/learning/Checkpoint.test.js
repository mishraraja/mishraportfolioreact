import { PATTERNS } from "../dsa/data/patterns";
import { WORLDS } from "../java/data/worlds";
import challenges from "../dsa/challenges.json";
import experiments from "../java/experiments.json";

test("every pattern and world has a complete prediction challenge",()=>{
  for (const [group,items] of [[PATTERNS,challenges],[WORLDS,experiments]]) {
    expect(Object.keys(items).sort()).toEqual(group.map(x=>x.id).sort());
    for(const {steps,options,answer,why} of Object.values(items)){
      expect(steps).toHaveLength(3);
      expect(new Set(options).size).toBe(2);
      expect(options[answer]).toBeTruthy();
      expect(why.length).toBeGreaterThan(50);
    }
  }
  for(const {variant} of Object.values(experiments)){
    expect(variant.steps).toHaveLength(3);
    expect(variant.reason).toBeTruthy();
  }
});
