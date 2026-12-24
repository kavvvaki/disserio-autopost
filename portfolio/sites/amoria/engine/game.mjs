// "Ten years together": each year a scene, each answer moves love, money and calm. Words are in content/<locale>.mjs.
export const STATS = ['love', 'money', 'calm'];
export const SCENES = {
  dishes: [[6, 0, -4], [-8, 0, -6], [4, -10, 8]], mother: [[4, 0, -10], [2, -10, 6], [-8, -4, 4]], holiday: [[-2, -8, 4], [4, -8, -2], [-4, 8, -2]],
  dog: [[10, -8, -4], [-6, 0, 2], [-2, -2, 4]], anniversary: [[6, -10, -6], [8, -2, 2], [-10, 0, -4]], job: [[8, 6, -10], [-4, 8, -6], [-12, -4, 2]],
  mortgage: [[6, -14, -6], [2, 4, 6], [-10, 12, -12]], friends: [[4, -4, -8], [-2, 0, 6], [-8, 0, 4]], kids: [[10, -14, -10], [-2, 6, 4], [4, -6, 2]],
  phone: [[6, 0, 4], [-6, 0, -2], [4, 0, 2]], money: [[2, 4, 2], [-4, -14, 4], [8, -6, 4]], snoring: [[4, -2, -4], [-4, 0, 10], [-2, 0, 2]],
  renovation: [[-6, 6, -12], [4, -14, 6], [2, 4, 2]], ex: [[4, 0, 2], [-6, 0, -4], [6, 0, -2]], burnout: [[6, 0, 10], [-6, 6, -12], [-2, -16, 8]],
  lottery: [[10, -4, 6], [2, 12, 4], [-10, 8, -4]],
};
export const SCENE_KEYS = Object.keys(SCENES);
export function ending(s, years) {
  if (years < 10) return s.love <= 0 ? 'love' : s.money <= 0 ? 'money' : 'calm';
  if (s.love >= 70 && s.calm >= 50) return 'golden';
  if (s.money >= 75) return 'rich';
  if (s.calm >= 75) return 'zen';
  return 'fine';
}
