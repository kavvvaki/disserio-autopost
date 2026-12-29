B = "Luxury fashion campaign location photograph, empty set with nobody in it, shot on a medium format camera with a 50mm lens from waist height, the horizon a little below the middle of the frame, {s}. Wide clear empty stretch of ground in the foreground centre, foreground ground in focus, the background softly out of focus, light coming from the left, refined muted natural colours, realistic, no people, no text, no signs"
S = {
 "sea": "a pale limestone seaside promenade on the Italian Riviera, low stone balustrade, calm turquoise sea and hazy headland behind, two umbrella pines at the right edge, bright summer morning",
 "villa": "the courtyard of an old Mediterranean villa with cream plaster walls, olive trees in terracotta pots, tall green shutters, pale gravel and stone slabs, warm summer light with leaf shadows on the wall",
 "blossom": "an elegant Paris avenue in spring with rows of pink cherry trees in blossom, pale stone buildings, a few petals on pale stone paving, soft morning light",
 "night": "a grand European avenue at blue hour after rain, warm shop windows and rows of street lamps turning into large soft bokeh circles, dark wet paving with golden reflections",
 "hotel": "the entrance of a grand hotel in the evening, dark polished stone facade, brass revolving door glowing warm, clipped box trees in black planters, dark wet stone steps and pavement",
 "plaza": "a quiet modern plaza with pale travertine columns and a long shallow stair, sharp clean morning shadows, soft blue sky",
 "park": "a wide alley of a Paris park in late autumn morning mist, tall plane trees with golden leaves, pale gravel path covered with a few leaves, green iron benches far away",
 "snowpark": "a wide alley of a city park in winter, fresh clean snow, tall bare trees with snow on the branches, black iron street lamps, pale soft daylight, light mist in the distance",
}
def chains(): return [[(f"x/{k}", B.format(s=v), 1536, 1024, None, 21)] for k, v in S.items()]
