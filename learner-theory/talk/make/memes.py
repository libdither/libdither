# The deck's memes: imgflip's blank templates with our captions. Run from talk/:
#   uv run --with pillow python make/memes.py
# Needs a network connection the first time (templates are cached in /tmp/talk-memes) and the Anton font
# (OFL, github.com/google/fonts/tree/main/ofl/anton) at $ANTON, default /tmp/talk-memes/Anton.ttf.
import os
import subprocess

from PIL import Image, ImageDraw, ImageFont

CACHE = "/tmp/talk-memes"
ANTON = os.environ.get("ANTON", f"{CACHE}/Anton.ttf")
SANS = "/run/current-system/sw/share/X11/fonts/DejaVuSans-Bold.ttf"
os.makedirs(CACHE, exist_ok=True)

IMPACT = dict(font="anton", fill="white", stroke="black", upper=True)
BOARD = dict(font="sans", fill="black", stroke=None, upper=False)

# name: (template url, [(text, (x0, y0, x1, y1) as fractions of the template, style)])
MEMES = {
    "gru": ("https://i.imgflip.com/26jxvz.jpg", [
        ("Put a prediction market at the root", (.285, .06, .475, .46), BOARD),
        ("Forecasters partly copy the shown consensus", (.785, .06, .975, .46), BOARD),
        ("Truth is the unique equilibrium", (.285, .55, .475, .96), BOARD),
        ("Truth is the unique equilibrium", (.785, .55, .975, .96), BOARD),
    ]),
    "pigeon": ("https://i.imgflip.com/1o00in.jpg", [
        ("me, watching a play-dough video about height limits", (.0, .64, .5, .8), IMPACT),
        ("parcels, rent, a height cap", (.55, .25, 1, .4), IMPACT),
        ("is this a neural network?", (.03, .85, .97, .99), IMPACT),
    ]),
    "drake": ("https://i.imgflip.com/30b1gx.jpg", [
        ("Gradient descent is a central planner", (.52, .04, .98, .46), BOARD),
        ("Backprop's signals are Lagrange multipliers (LeCun 1988)", (.52, .54, .98, .96), BOARD),
    ]),
    "samepicture": ("https://i.imgflip.com/2za3u1.jpg", [
        ("rent", (.06, .06, .4, .27), BOARD),
        ("a Lagrange multiplier", (.53, .11, .94, .32), BOARD),
    ]),
    "handshake": ("https://i.imgflip.com/28j0te.jpg", [
        ("cities", (.0, .62, .38, .82), IMPACT),
        ("neural nets", (.62, .62, 1, .82), IMPACT),
        ("one model, two readings", (.25, .02, .75, .2), IMPACT),
    ]),
    "brain": ("https://i.imgflip.com/1jwhww.jpg", [
        ("Rules bid for control (a Hayek economy)", (.02, .02, .49, .23), BOARD),
        ("Vickrey auction with clones (Q-learning)", (.02, .27, .49, .48), BOARD),
        ("Bids pass down the chain (TD(0))", (.02, .52, .49, .72), BOARD),
        ("Exact prices, every example (backprop)", (.02, .77, .49, .98), BOARD),
    ]),
    "anakin": ("https://i.imgflip.com/5c7lwq.png", [
        ("Prices make learning local", (.02, .32, .48, .49), IMPACT),
        ("so each hidden unit just needs one price, right?", (.52, .3, .98, .49), IMPACT),
        ("one price, right?", (.52, .82, .98, .99), IMPACT),
    ]),
    "always": ("https://i.imgflip.com/46e43q.png", [
        ("wait, the downtown is the output of other neurons?", (.02, .0, .7, .2), IMPACT),
        ("always has been", (.6, .82, .99, .99), IMPACT),
    ]),
    "zerodays": ("https://i.imgflip.com/72epa9.png", [
        ("A CORRECTION", (.62, .2, .98, .34), dict(BOARD, font="anton")),
        ("Sep 24 to Oct 7: 27 of them", (.02, .84, .98, .99), IMPACT),
    ]),
    "scooby": ("https://i.imgflip.com/2eeunw.jpg", [
        ("the black hole at pull 5", (.04, .36, .56, .5), IMPACT),
        ("the solver hopping", (.04, .86, .56, .99), IMPACT),
    ]),
    "spiderman": ("https://i.imgflip.com/1tkjq9.jpg", [
        ("an agent", (.02, .8, .45, .98), IMPACT),
        ("its successor", (.52, .8, .98, .98), IMPACT),
        ("\"I trust all your proofs\"", (.22, .0, .98, .13), IMPACT),
    ]),
    "everywhere": ("https://i.imgflip.com/1ihzfe.jpg", [
        ("copies", (.02, .0, .98, .14), IMPACT),
        ("copies everywhere", (.02, .85, .98, 1), IMPACT),
    ]),
    "trade": ("https://i.imgflip.com/54hjww.jpg", [
        ("the whole flow", (.02, .26, .47, .42), IMPACT),
        ("a 5% floor", (.53, .26, .98, .42), IMPACT),
    ]),
    "charlie": ("https://i.imgflip.com/1itoun.jpg", [
        ("me explaining how a play-dough city", (.02, .0, .98, .16), IMPACT),
        ("leads to Löb's theorem", (.02, .84, .98, .99), IMPACT),
    ]),
    "changemymind": ("https://i.imgflip.com/24y43o.jpg", [
        ("rent moves to whatever doesn't rust", (.48, .6, .86, .79), BOARD),
    ]),
    "bernie": ("https://i.imgflip.com/3oevdk.jpg", [
        ("what plays land in a transformer?", (.02, .87, .98, .99), IMPACT),
    ]),
}


def template(url):
    path = f"{CACHE}/{url.rsplit('/', 1)[1]}"
    if not os.path.exists(path):
        subprocess.run(["curl", "-sfL", "-o", path, url], check=True)
    img = Image.open(path).convert("RGB")
    if img.width < 1000:  # small templates: upscale so the captions render crisply
        k = 1000 / img.width
        img = img.resize((1000, round(img.height * k)), Image.LANCZOS)
    return img


def wrap(draw, text, font, width):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=font) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def caption(img, text, box, style):
    draw = ImageDraw.Draw(img)
    W, H = img.size
    x0, y0, x1, y1 = box[0] * W, box[1] * H, box[2] * W, box[3] * H
    if style["upper"]:
        text = text.upper()
    path = ANTON if style["font"] == "anton" else SANS
    for size in range(int(y1 - y0), 8, -1):
        font = ImageFont.truetype(path, size)
        lines = wrap(draw, text, font, x1 - x0)
        lh = size * 1.12
        if all(draw.textlength(l, font=font) <= x1 - x0 for l in lines) and lh * len(lines) <= y1 - y0:
            break
    y = y0 + ((y1 - y0) - lh * len(lines)) / 2
    for l in lines:
        w = draw.textlength(l, font=font)
        sw = max(2, size // 12) if style["stroke"] else 0
        draw.text((x0 + (x1 - x0 - w) / 2, y), l, font=font, fill=style["fill"], stroke_width=sw, stroke_fill=style["stroke"])
        y += lh


if __name__ == "__main__":
    for name, (url, caps) in MEMES.items():
        img = template(url)
        for text, box, style in caps:
            caption(img, text, box, style)
        img.thumbnail((900, 900))
        img.save(f"img/meme-{name}.webp", quality=82)
        print(f"img/meme-{name}.webp")
