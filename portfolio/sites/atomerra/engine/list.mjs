// Molecules of the site by group. The key is the address of the page.
export const GROUPS = {
  smell: ['geosmin', 'vanillin', 'menthol', 'limonene', 'cinnamaldehyde', 'eugenol', 'allicin', 'isoamyl-acetate', 'benzaldehyde', 'linalool', 'camphor'],
  food: ['caffeine', 'capsaicin', 'theobromine', 'theanine', 'quinine', 'glucose', 'sucrose', 'aspartame', 'saccharin', 'acetic-acid', 'citric-acid', 'lactic-acid', 'ascorbic-acid', 'oleic-acid', 'beta-carotene', 'curcumin'],
  air: ['water', 'oxygen', 'nitrogen', 'ozone', 'carbon-dioxide', 'carbon-monoxide', 'methane', 'nitrous-oxide', 'hydrogen-sulfide'],
  home: ['ethanol', 'methanol', 'acetone', 'ammonia', 'hydrogen-peroxide', 'propane', 'butane', 'glycerol', 'naphthalene', 'indigo', 'benzene', 'ethylene', 'acetylene', 'formaldehyde', 'sulfuric-acid', 'hydrogen-chloride'],
  body: ['adrenaline', 'dopamine', 'serotonin', 'melatonin', 'histamine', 'testosterone', 'estradiol', 'cortisol', 'cholesterol', 'adenosine-triphosphate', 'adenine', 'glycine', 'tryptophan', 'urea', 'retinol', 'cholecalciferol'],
  medicine: ['aspirin', 'paracetamol', 'ibuprofen', 'penicillin-g', 'nicotine'],
};
export const SLUGS = Object.values(GROUPS).flat();
/** Six molecules of the first screen with the colour of the page. */
export const HERO = [['geosmin', '#2fd0bf'], ['caffeine', '#e3b48c'], ['capsaicin', '#ff9d85'], ['menthol', '#a5efc9'], ['allicin', '#b8a6ff'], ['vanillin', '#ffe08f']];
/** What to build, from two atoms to a ring. */
export const GOALS = ['water', 'methane', 'ammonia', 'oxygen', 'carbon-dioxide', 'nitrogen', 'hydrogen-peroxide', 'ethanol', 'formaldehyde', 'ethylene', 'acetylene', 'acetone', 'acetic-acid', 'urea', 'glycine', 'lactic-acid', 'glycerol', 'benzene', 'benzaldehyde'];
