/**
 * The shot list. The page marks elements with data-shot="name"; the camera rests on that
 * shot while the element is on screen and travels to the next one between them.
 *
 * side is a lens shift: 1 puts the subject right of frame (copy on the left), -1 the reverse.
 * key is where the warm practical light hangs, dawn is how far the sky has turned (0–1).
 */
export type Shot = {
  pos: [number, number, number];
  look: [number, number, number];
  side: number;
  key: [number, number, number];
  power: number;
  dawn: number;
  /** Portrait screens only: how far up the frame the subject sits. */
  lift?: number;
};

export const SHOTS: Record<string, Shot> = {
  hero: { pos: [0, 2.6, 19], look: [0, 3.7, 0], side: 0, key: [-2.3, 5.5, 1.6], power: 80, dawn: 0 },
  work: { pos: [3.5, 6.4, -27], look: [-6.4, 3, -54], side: 0.9, key: [-3, 7, -44], power: 110, dawn: 0.02 },
  rag: { pos: [0.6, 2.9, -39], look: [-7, 3.5, -52], side: 1, key: [2, 8.5, -36], power: 130, dawn: 0.04 },
  agents: { pos: [-0.8, 4.6, -71.5], look: [7, 2.9, -86], side: -1, key: [7, 6.6, -80], power: 110, dawn: 0.06, lift: 0.235 },
  finetune: { pos: [1.2, 4.4, -106], look: [-7, 3, -120], side: 1, key: [-4, 6.6, -113], power: 170, dawn: 0.1, lift: 0.2 },
  mlops: { pos: [-2.8, 4.8, -134.5], look: [6.9, 2.7, -154], side: -1, key: [5, 7, -147], power: 170, dawn: 0.18 },
  ask: { pos: [-0.6, 4.8, -152], look: [0, 3.6, -192], side: 0, key: [0, 7, -176], power: 170, dawn: 0.24 },
  skills: { pos: [0, 3.2, -168], look: [0, 3.5, -192], side: 1.1, key: [0, 7, -182], power: 170, dawn: 0.28, lift: 0.215 },
  hall: { pos: [0.7, 1.9, -217], look: [0, 2.3, -260], side: 0.8, key: [0, 4.2, -230], power: 90, dawn: 0.12 },
  numbers: { pos: [-0.7, 2.5, -242], look: [0, 2.3, -280], side: -0.8, key: [0, 4.2, -254], power: 90, dawn: 0.24 },
  role0: { pos: [0, 2.4, -263], look: [0, 3.5, -280], side: 1, key: [2.5, 4, -276], power: 150, dawn: 0.38 },
  role1: { pos: [0, 2.4, -283], look: [0, 3.5, -300], side: 1, key: [2.5, 4, -296], power: 150, dawn: 0.46 },
  role2: { pos: [0, 2.4, -303], look: [0, 3.5, -320], side: 1, key: [2.5, 4, -316], power: 150, dawn: 0.54 },
  role3: { pos: [0, 2.4, -323], look: [0, 3.5, -340], side: 1, key: [2.5, 4, -336], power: 150, dawn: 0.62 },
  role4: { pos: [0, 2.4, -343], look: [0, 3.5, -360], side: 1, key: [2.5, 4, -356], power: 150, dawn: 0.7 },
  credentials: { pos: [0, 7.4, -370], look: [0, 4.6, -418], side: 0, key: [0, 6, -390], power: 60, dawn: 0.82 },
  contact: { pos: [0, 2.4, -390], look: [0, 6.4, -448], side: 0.9, key: [0, 5, -406], power: 45, dawn: 1 },
};
