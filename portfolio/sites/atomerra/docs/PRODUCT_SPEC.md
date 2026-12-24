# Atomerra

Address: https://atomerra.disserio.com. New name of Moleculab. Free now; a paid plan with teacher tasks is planned.

## What a visitor can do
- Pull a real 3D molecule by its atoms on the first screen (six molecules, the page takes the colour of each).
- Build a molecule from H, C, N, O, S, Cl: 19 tasks and free building. The site recognises 73 molecules, explains isomers, keeps a collection in the browser.
- Read about 73 molecules: shape, formula, molar mass, atoms, systematic name, link to PubChem.
- Watch seven pairs turn into each other.

## Data
`data/molecules.json`: PubChem computed 3D conformers (coordinates, bonds, mass, IUPAC name), turned to their main axes. `data/pairs.json`: the second molecule of each pair laid over the first. Texts are our own; facts are general knowledge and were not checked one by one against sources.

## Simplified
- The builder uses fixed numbers of bonds (sulfur 2) and springs, no quantum chemistry. It does not judge stability.
- Mirror images and double bond geometry are not compared.
- PubChem has no computed 3D shape for lycopene, oxytocin, baking soda and monosodium glutamate, so they are left out.

## Safety
No recipes and no amounts. The terms page says not to mix or taste chemicals.

## Checks
`node --test tests/atomerra-*.test.mjs`, `node tools/atomerra/check.mjs [folder]` (1440, 1280, 820, 390; builds water, ethylene, an isomer, keyboard, search, all 73 pages).

## Left
38 languages, teacher tasks and paid plan, one native ad block (no pop-up).
