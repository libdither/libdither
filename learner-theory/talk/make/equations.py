# The deck's equations, set by LaTeX and written as SVG (glyphs as paths, so no fonts needed). Run from talk/:
#   python make/equations.py          # needs latex and dvisvgm (TeX Live)
import os
import subprocess
import tempfile

BLUE = "8FC1FF"
ORANGE = "F2A541"
WHITE = "FFFFFF"

EQ = {
    "consensus": (WHITE, r"p = \lambda\,\sigma\!\big(\kappa(p - \tfrac12)\big) + (1-\lambda)\,\pi"),
    "lagrangian": (BLUE, r"\mathcal{L} = \sum_i f_i(x_i) + \lambda^{\top}\Big(\sum_i A_i x_i - b\Big)"),
    "discount": (WHITE, r"\gamma = \frac{\text{bid}}{\text{bid} + \text{tax}}"),
    "nuisance": (ORANGE, r"\nu^{*} = \frac{2\tau}{\kappa\,x}"),
    "blackhole": (WHITE, r"s > \frac{Z}{1 - e^{-1/\ell}}"),
    "lob": (BLUE, r"\Box(\Box P \to P) \to \Box P"),
    "landauer": (WHITE, r"Q \;\ge\; k T \ln 2 \ \text{ per bit erased}"),
    "lockin": (WHITE, r"\frac{dS_i}{dt} = F\,\frac{a_i S_i^{\gamma}}{\sum_j a_j S_j^{\gamma}} - \delta S_i + \beta"),
    "gstar": (ORANGE, r"\gamma^{*} = \frac{(1 + \beta N/F)\,(1 + D/\delta)}{1 - \kappa}"),
    "fixedshare": (BLUE, r"w_i \leftarrow (1-f)\,\frac{w_i r_i}{Z} + \frac{f}{N}"),
}

DOC = r"""\documentclass[border=1pt]{standalone}
\usepackage{amsmath,amssymb,xcolor}
\begin{document}
\color[HTML]{%s}$\displaystyle %s$
\end{document}
"""

with tempfile.TemporaryDirectory() as tmp:
    for name, (color, tex) in EQ.items():
        with open(f"{tmp}/{name}.tex", "w") as f:
            f.write(DOC % (color, tex))
        subprocess.run(["latex", "-interaction=nonstopmode", f"{name}.tex"], cwd=tmp, check=True, capture_output=True)
        out = os.path.abspath(f"img/math-{name}.svg")
        subprocess.run(["dvisvgm", "--no-fonts", "--exact-bbox", "-o", out, f"{tmp}/{name}.dvi"], check=True, capture_output=True)
        print(f"img/math-{name}.svg")
