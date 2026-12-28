B = "Flat top-down macro photograph of {g}, filling the whole frame edge to edge, perfectly even diffuse light, no shadows, no objects, no text, no seams, sharp fine detail, material texture reference"
T = [("walnut", "a dark walnut wood veneer board with straight horizontal grain, matte oil finish"), ("hide", "black pebbled leather with fine even grain"), ("weave", "light grey woven acoustic speaker fabric with a fine tight basket weave"), ("kraft", "plain brown corrugated cardboard box surface, smooth kraft paper with tiny fibres")]
def chains():
    return [[("z/tex-" + n, B.format(g=g), 1024, 1024, None, 9)] for n, g in T]
