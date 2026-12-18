import aws from "../java/aws/lessons.json";
import catalog from "./catalog.json";
import { CONCEPTS } from "../java/data";
import { PROBLEMS } from "../dsa/data";
import { LESSONS as GUIDE } from "../java-guide/content";
import { LESSONS as SIMULATOR } from "../java/simulator/lessons";
import { LESSONS as GATE } from "../gate/curriculum";

test("the lightweight progress catalog follows the full courses in teaching order", () => {
  const summary = ({ id, title }) => ({ id, title });
  expect(catalog).toEqual({
    AWS: aws.map(({ id, title, href }) => ({ id, title, href })),
    CONCEPTS: CONCEPTS.map(({ id, title, world }) => ({ id, title, world })),
    PROBLEMS: PROBLEMS.map(({ slug, title }) => ({ slug, title })),
    GUIDE: GUIDE.map(summary),
    SIMULATOR: SIMULATOR.map(summary),
    GATE: GATE.map(summary),
  });
});
