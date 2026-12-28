# Цепочки снимков: каждая идёт на своём сервере, следующий снимок может опираться на предыдущий (ref).
HANG = "Photorealistic e-commerce product photograph, {g}, hanging on a slim light wooden hanger with a thin steel hook, straight front view, the whole garment visible from hook to hem with empty space around it, fabric falls naturally with real folds, soft even studio light, plain light grey seamless background, no person, no mannequin, no text, no logo, 85mm lens, extremely sharp fabric detail"
BACK = "The same garment on the same wooden hanger photographed from behind: back view of {g}, plain back without front details, same fabric and colour, same framing, plain light grey seamless background, photorealistic product photograph"
G = {
 "dress": "a champagne silk satin bias-cut slip dress, midi length, thin straps, soft V neckline",
 "linenshirt": "an oversized off-white linen button-up shirt with a chest pocket, slightly crumpled",
 "linentrousers": "a pair of wide-leg sand linen trousers clipped by the waistband to a hanger with two metal clips",
 "tank": "a fine ribbed black knitted tank top",
 "skirt": "a moss green satin midi skirt clipped by the waistband to a hanger with two metal clips",
 "suede": "a short cognac brown suede jacket with a zip and a small collar",
 "trench": "a classic long beige cotton trench coat, double-breasted, with a belt",
 "cashmere": "an oatmeal cashmere crew-neck sweater, relaxed fit",
 "trousers": "a pair of charcoal grey pleated wool trousers clipped by the waistband to a hanger with two metal clips",
 "turtleneck": "a chunky ivory cable-knit turtleneck sweater",
 "coat": "a long camel double-breasted wool coat with wide lapels",
 "puffer": "a long dark chocolate brown quilted down puffer coat with a high collar",
}
MODEL = "Full-length photorealistic fashion photograph of an adult woman around thirty with shoulder-length dark brown hair and natural skin, standing relaxed facing the camera, arms down at her sides, calm expression, wearing {w}, whole body visible from head to shoes with space above the head and below the feet, soft even daylight, plain light grey seamless studio background, 70mm lens, sharp fabric detail, no text"
SWAP = "The same woman with the same face, hair, pose and framing, now wearing {w}. Full body from head to shoes, plain light grey seamless studio background, soft even daylight, photorealistic fashion photograph"
W = {"hot": "a champagne silk satin slip dress of midi length and flat leather sandals", "warm": "an oversized off-white linen shirt, wide-leg sand linen trousers and leather loafers", "cool": "a classic long beige trench coat worn open over an oatmeal cashmere sweater, dark blue straight jeans and brown leather ankle boots", "cold": "a long camel double-breasted wool coat over an ivory turtleneck sweater, charcoal wool trousers and black leather boots", "frost": "a long dark chocolate brown quilted down puffer coat, an ivory knitted beanie, a thick ivory scarf, dark trousers and winter boots"}
STREET = "Photorealistic wide photograph at eye level of a quiet elegant European city street with pale limestone buildings, tall windows, plane trees along the pavement and wet-look stone paving in the foreground, empty, no people, no cars, no text, {s}, 35mm lens, shallow depth of field, cinematic natural colour"
S = {"hot": "in blazing midsummer sunshine, deep green leaves, crisp leaf shadows on the walls", "warm": "on a mild late spring morning with soft golden light and fresh leaves", "cool": "on a windy autumn day with amber leaves on the trees and on the ground, bright overcast sky", "cold": "in light rain on a grey November afternoon, bare trees, glossy wet paving, warm lit windows", "frost": "during quiet heavy snowfall in winter, snow on the pavement, branches and window ledges, blue hour light with warm lit windows"}
RESTREET = "Exactly the same street from the same camera position with the same buildings, {s}. Empty, no people, photorealistic photograph"
def chains():
    C = [[(f"g/{k}", HANG.format(g=v), 768, 1152, None), (f"g/{k}-back", BACK.format(g=v), 768, 1152, f"g/{k}")] for k, v in G.items()]
    C.insert(0, [("m/warm", MODEL.format(w=W["warm"]), 768, 1344, None)] + [(f"m/{k}", SWAP.format(w=W[k]), 768, 1344, "m/warm") for k in ("hot", "cool", "cold", "frost")])
    C.insert(1, [("s/warm", STREET.format(s=S["warm"]), 1344, 896, None)] + [(f"s/{k}", RESTREET.format(s=S[k]), 1344, 896, "s/warm") for k in ("hot", "cool", "cold", "frost")])
    C.append([("o/bag", "Photorealistic product photograph of an empty premium matte ivory paper shopping bag standing upright, plain without any print, two dark cotton rope handles, straight front view, plain light grey seamless background, soft studio light", 768, 896, None), ("o/linen", "Extreme macro photograph of natural off-white linen weave, fills the whole frame, raking light", 768, 768, None), ("o/wool", "Extreme macro photograph of camel wool coat cloth, brushed fibres, fills the whole frame, raking light", 768, 768, None), ("o/knit", "Extreme macro photograph of chunky ivory cable knit, fills the whole frame, raking light", 768, 768, None), ("o/satin", "Extreme macro photograph of champagne silk satin with a soft fold, fills the whole frame, raking light", 768, 768, None)])
    return C
