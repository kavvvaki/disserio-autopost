// Miller cylindrical projection: the whole world without huge poles. World is 1 wide, y goes down.
const R = Math.PI / 180, TOP = 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * 84 * R)), BOT = 1.25 * Math.log(Math.tan(Math.PI / 4 - .4 * 78 * R)); export const TALL = (TOP - BOT) / (2 * Math.PI);
export const toXY = (la, lo) => [(lo + 180) / 360, (TOP - 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * Math.max(-89, Math.min(89, la)) * R))) / (2 * Math.PI)], toGeo = (x, y) => [(Math.atan(Math.exp((TOP - y * 2 * Math.PI) / 1.25)) - Math.PI / 4) / (.4 * R), (((x % 1) + 1) % 1) * 360 - 180];
