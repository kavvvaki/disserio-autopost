// Reference facts for the observatory. Physical: NASA Planetary Fact Sheet. Orbital elements: JPL "Approximate Positions
// of the Planets" (J2000). Moons: NASA/JPL satellite physical parameters. Missions: NASA/ESA mission pages.
export const ORDER = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
// rKm mean radius; g m/s²; t mean °C; year days; dayH solar day hours; el = [a AU, e, i°]; c accent colour
export const P = {
  mercury: { rKm: 2439.7, g: 3.7, t: 167, year: 87.97, dayH: 4222.6, el: [0.38709927, 0.20563593, 7.00497902], c: '#c2b6a8' },
  venus: { rKm: 6051.8, g: 8.9, t: 464, year: 224.7, dayH: 2802, el: [0.72333566, 0.00677672, 3.39467605], c: '#e9c47c' },
  earth: { rKm: 6371, g: 9.8, t: 15, year: 365.26, dayH: 24, el: [1.00000261, 0.01671123, -0.00001531], c: '#8cbcff' },
  mars: { rKm: 3389.5, g: 3.7, t: -65, year: 686.98, dayH: 24.66, el: [1.52371034, 0.0933941, 1.84969142], c: '#e3794b' },
  jupiter: { rKm: 69911, g: 23.1, t: -110, year: 4332.6, dayH: 9.93, el: [5.202887, 0.04838624, 1.30439695], c: '#dcaa78' },
  saturn: { rKm: 58232, g: 9.0, t: -140, year: 10759, dayH: 10.56, el: [9.53667594, 0.05386179, 2.48599187], c: '#e8d29c' },
  uranus: { rKm: 25362, g: 8.7, t: -195, year: 30687, dayH: 17.24, el: [19.18916464, 0.04725744, 0.77263783], c: '#a3e3e6' },
  neptune: { rKm: 24622, g: 11.0, t: -200, year: 60190, dayH: 16.11, el: [30.06992276, 0.00859048, 1.77004347], c: '#7690ff' },
};
// [name, orbit radius km, diameter km]
export const MOONS = {
  earth: [['Moon', 384400, 3474]],
  mars: [['Phobos', 9376, 22.5], ['Deimos', 23463, 12.4]],
  jupiter: [['Io', 421700, 3643], ['Europa', 671034, 3122], ['Ganymede', 1070412, 5268], ['Callisto', 1882709, 4821]],
  saturn: [['Enceladus', 237948, 504], ['Tethys', 294619, 1062], ['Dione', 377396, 1123], ['Rhea', 527108, 1527], ['Titan', 1221870, 5150], ['Iapetus', 3560820, 1469]],
  uranus: [['Miranda', 129390, 472], ['Ariel', 191020, 1158], ['Umbriel', 266000, 1169], ['Titania', 436300, 1577], ['Oberon', 583520, 1523]],
  neptune: [['Triton', 354759, 2707]],
};
// [mission, years, note key]
export const MISSIONS = {
  mercury: [['Mariner 10', '1974–1975', 'flyby'], ['MESSENGER', '2011–2015', 'orbit'], ['BepiColombo', '2018–', 'enroute']],
  venus: [['Venera 7', '1970', 'lander'], ['Magellan', '1990–1994', 'orbit'], ['Venus Express', '2006–2014', 'orbit']],
  earth: [['Apollo 8', '1968', 'flyby'], ['DSCOVR', '2015–', 'orbit'], ['ISS', '1998–', 'orbit']],
  mars: [['Viking 1', '1976', 'lander'], ['Curiosity', '2012–', 'rover'], ['Perseverance', '2021–', 'rover']],
  jupiter: [['Galileo', '1995–2003', 'orbit'], ['Juno', '2016–', 'orbit'], ['JUICE', '2023–', 'enroute']],
  saturn: [['Pioneer 11', '1979', 'flyby'], ['Voyager 1, 2', '1980–1981', 'flyby'], ['Cassini–Huygens', '2004–2017', 'orbit']],
  uranus: [['Voyager 2', '1986', 'flyby']],
  neptune: [['Voyager 2', '1989', 'flyby']],
};
// [name, lat°, lon° east] — verify against a coordinate grid before adding more
export const FEATURES = {
  mars: [['Olympus Mons', 18.65, -133.8], ['Valles Marineris', -13.9, -59.2], ['Hellas Planitia', -42.4, 70.5], ['Gale crater · Curiosity', -5.4, 137.8], ['Jezero crater · Perseverance', 18.4, 77.5]],
};
