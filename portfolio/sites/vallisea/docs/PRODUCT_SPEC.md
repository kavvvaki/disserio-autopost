# Vallisea (was AquaSpace)
Tank builder with a live 3D aquarium, a compatibility check with named reasons, calculators, a water diary and 57 species pages.
- Data: `data/species.mjs`, curated from English and German Wikipedia (December 2026). A missing value stays empty and is not checked. FishBase is not used (non-commercial licence).
- Own rules, named as such on `/how/`: length at least five bodies, stocking 1 cm per litre with a size factor, predator three times longer, no shrimps with fish from 8 cm.
- Plants, stones and wood in the scene are decoration.
- Pictures: `node tools/vallisea/pictures.mjs`, then build, then `pictures.mjs og`, then build again. Check: `node tools/vallisea/check.mjs`.
- Later: 38 languages, paid plan (several tanks, history), one native ad block, shop links. Nothing is sold now.
