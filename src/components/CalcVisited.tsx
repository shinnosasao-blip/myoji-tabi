import { type Spot } from "../data/spots";

export const calcVisited = (
  results: Spot[],
  succeedId: (number | string)[],
) => {
  let count: number = 0;
  for (const result of results) {
    for (const id of succeedId) {
      if (result.id === id) {
        count++;
      }
    }
  }
  return count;
};
