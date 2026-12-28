HANG = "Luxury fashion house lookbook photograph, medium format, of {g}. It hangs on a slim matte black metal hanger, straight front view, complete garment from hook to hem with empty space around it. Impeccable tailoring, expensive heavy fabric with true weight, crisp intentional folds, refined proportions, soft directional daylight from the left with gentle shadows, plain light grey seamless paper background. No person, no text, no label, no logo. Extremely fine fabric texture, true-to-life colour"
BACK = "The same garment on the same black hanger photographed from behind: back view of {g}, clean back without front details, same fabric, colour, light and framing, plain light grey seamless paper background, luxury lookbook photograph"
G = {
 "dress": "a butter-yellow silk satin halter dress, floor-skimming midi length, softly draped cowl neckline, bias cut that flares gently at the hem",
 "tank": "a fitted sleeveless knit top in black and ecru horizontal stripes, high neck, fine-gauge silk knit",
 "linenshirt": "an oversized sky-blue and white fine-striped cotton poplin shirt with a sharp pointed collar, dropped shoulders, deep cuffs and a curved hem",
 "linentrousers": "ecru high-waisted wide-leg linen trousers with double front pleats and sharp creases, clipped by the waistband to the hanger",
 "skirt": "a cherry-red silk satin bias-cut maxi skirt with liquid shine, clipped by the waistband to the hanger",
 "suede": "a cropped dark chocolate suede bomber jacket with a neat collar, boxy cut, hidden zip and ribbed hem",
 "trench": "an oversized stone-coloured gabardine trench coat with a storm flap, wide lapels, epaulettes and a long loosely knotted belt",
 "cashmere": "a pale butter-cream cashmere cardigan with a V-neck, slightly cropped, with small round gold buttons fastened",
 "trousers": "black high-waisted wide-leg tailored wool trousers with pressed creases, clipped by the waistband to the hanger",
 "turtleneck": "a chunky ecru alpaca turtleneck sweater with a tall folded collar, thick ribbing and voluminous sleeves",
 "coat": "a long dark chocolate double-faced wool wrap coat with a dramatic wide shawl collar and a tie belt, fluid drape, ankle length",
 "puffer": "a long sculptural ivory down puffer coat with wide smooth quilted panels, a tall funnel collar and a matte silky shell",
}
MODEL = "Editorial street-style photograph on 35mm film, Kodak Portra 400, visible film grain: a real 26-year-old Scandinavian woman, tall and slim, natural imperfect face with freckles, slightly crooked smile, bare skin with visible pores, messy dark blonde hair in a loose low bun with strands falling out, no retouching, weight on one leg, one hand in the pocket, the other arm relaxed, {w}. Whole body from the top of the head to the shoes, space above and below, plain light grey seamless paper background, soft window daylight from the left"
W = {"warm": "wearing an oversized sky-blue striped poplin shirt with rolled sleeves half tucked into ecru high-waisted wide-leg linen trousers, thin black belt, black leather loafers"}
def chains():
    C = [[(f"g/{k}", HANG.format(g=v), 768, 1152, None, 7), (f"g/{k}-back", BACK.format(g=v), 768, 1152, f"g/{k}", 7)] for k, v in G.items()]
    C += [[(f"m/warm{i}", MODEL.format(w=W["warm"]), 704, 1280, None, i * 31 + 5)] for i in (1, 2, 3)]
    C[-1].append(("o/satin", "Extreme macro photograph of cherry-red silk satin with a soft fold, fills the whole frame, raking light", 768, 768, None, 3))
    return C
