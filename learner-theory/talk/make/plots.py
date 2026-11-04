# The deck's plots, in matplotlib's default look. Run from talk/:
#   uv run --with matplotlib --with numpy python make/plots.py
# Each model is the one the earlier version of this talk ran in the browser (git history, talk/models.js).
import json
import math

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

OUT = "img/"
# notes on the plots are set in the deck's Latin Modern, in the video's blue
matplotlib.font_manager.fontManager.addfont("fonts/lmroman10-regular.otf")
matplotlib.rcParams["mathtext.fontset"] = "cm"
NOTE = dict(color="#2f7fe0", fontsize=15, family="Latin Modern Roman", arrowprops=dict(arrowstyle="->", color="#2f7fe0", lw=1.6))


def save(fig, name):
    fig.tight_layout()
    fig.savefig(OUT + name + ".png", dpi=150)
    plt.close(fig)


def fixed_points(f, lo=0.0, hi=1.0, n=4000):
    xs = np.linspace(lo, hi, n + 1)
    g = np.array([f(x) - x for x in xs])
    out = []
    for i in range(n):
        if g[i] == 0 or g[i] * g[i + 1] < 0:
            a, b = xs[i], xs[i + 1]
            for _ in range(60):
                m = (a + b) / 2
                if (f(a) - a) * (f(m) - m) <= 0:
                    b = m
                else:
                    a = m
            out.append((a + b) / 2)
    return out


def slope(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)


# Copying the consensus (Dither stack, chapter 5): p = λ·σ(κ(p − ½)) + (1 − λ)·π, κ = 8, π = 0.3.
def dark_room():
    kappa, pi = 8, 0.3
    stable, unstable = [], []
    for lam in np.linspace(0, 1, 801):
        f = lambda p, lam=lam: lam / (1 + math.exp(-kappa * (p - 0.5))) + (1 - lam) * pi
        for p in fixed_points(f):
            (stable if abs(slope(f, p)) < 1 else unstable).append((lam, p))
    fig, ax = plt.subplots(figsize=(6.4, 4.4))
    s, u = np.array(stable), np.array(unstable)
    ax.plot(s[:, 0], s[:, 1], ".", ms=2, label="stable answer")
    ax.plot(u[:, 0], u[:, 1], ".", ms=1, color="tab:red", label="unstable")
    ax.axhline(pi, ls="--", color="gray", lw=1, label="honest forecast π")
    ax.set_xlabel("copying λ")
    ax.set_ylabel("forecast p")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.legend(loc="lower left")
    fold = s[s[:, 1] > 0.5][:, 0].min()
    pf = s[(s[:, 1] > 0.5) & (s[:, 0] == fold)][0, 1]
    ax.annotate(f"a second stable answer, from $\\lambda \\approx {fold:.2f}$", (fold, pf), xytext=(0.04, 0.88), **NOTE)
    p4 = s[np.isclose(s[:, 0], 0.4)][0, 1]
    ax.annotate(f"{p4:.2f} at $\\lambda = 0.4$:\none answer, but not $\\pi$", (0.4, p4), xytext=(0.45, 0.38), **NOTE)
    save(fig, "plot-darkroom")


# An equal entrant against a settled incumbent, grip γ = 1.15: at rest x = S2/S1 solves
# x = (y + p(1 + y)) / (1 + p(1 + y)), y = x^γ; the entrant rests at the lowest fixed point below parity.
def entrant():
    g = 1.15
    ps = np.linspace(0.001, 0.1, 400)
    rest = []
    for p in ps:
        xs = np.linspace(1e-6, 1, 200001)
        y = xs**g
        h = (y + p * (1 + y)) / (1 + p * (1 + y)) - xs
        idx = np.nonzero(h <= 0)[0]
        rest.append(xs[idx[0]] if len(idx) and xs[idx[0]] < 0.999 else 1.0)
    fig, ax = plt.subplots(figsize=(6.4, 4.4))
    ax.plot(ps * 100, rest, label="entrant / incumbent at rest")
    ax.set_xlabel("floor β, % of the flow")
    ax.set_ylabel("entrant's size / incumbent's")
    ax.set_ylim(0, 1.05)
    ax.legend(loc="upper left")
    r5 = np.interp(5, ps * 100, rest)
    ax.annotate(f"5%: rests at {r5:.2f}", (5, r5), xytext=(1.2, 0.5), **NOTE)
    ax.annotate("draws level at 7.5%", (7.5, 1.0), xytext=(2.6, 0.86), **NOTE)
    save(fig, "plot-entrant")
    return {round(p * 100, 2): r for p, r in zip(ps, rest)}


# Fixed share at four churn rates (the earlier talk's FORGET table, 400,000 steps each, seed 1).
FORGET_GRID = [1e-6, 3e-6, 1e-5, 3e-5, 1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, 1e-1, 3e-1]
FORGET = {
    0.001: [0.16983, 0.17077, 0.17181, 0.17274, 0.17372, 0.1745, 0.17493, 0.17411, 0.16891, 0.15195, 0.09125, -0.02191],
    0.003: [0.14776, 0.15027, 0.15306, 0.15563, 0.15844, 0.16093, 0.16329, 0.16428, 0.16115, 0.14625, 0.08837, -0.022],
    0.01: [0.08835, 0.09382, 0.1001, 0.10612, 0.11304, 0.11955, 0.12664, 0.13228, 0.13476, 0.12574, 0.07647, -0.02368],
    0.03: [0.00622, 0.01259, 0.02042, 0.02839, 0.03812, 0.04794, 0.05971, 0.07093, 0.08138, 0.08235, 0.05041, -0.02722],
}


def forget():
    fig, ax = plt.subplots(figsize=(6.4, 4.4))
    for churn, ys in FORGET.items():
        line = ax.plot(FORGET_GRID, ys, marker="o", ms=3, label=f"churn {churn}")[0]
        ax.axvline(churn, color=line.get_color(), ls=":", lw=1)
        best = int(np.argmax(ys))
        ax.plot(FORGET_GRID[best], ys[best], "o", ms=11, color=line.get_color(), mfc="none", mec="#e3261b", mew=2)
    ax.annotate("best rate = the churn", (0.03, 0.08235), xytext=(2e-6, -0.015), bbox=dict(fc="white", ec="none", pad=1), zorder=5, **NOTE)
    ax.set_xscale("log")
    ax.set_xlabel("forgetting rate f")
    ax.set_ylabel("log growth per step")
    ax.legend(loc="center left", bbox_to_anchor=(1.01, 0.5))
    save(fig, "plot-forget")


# When things happened, from the dates in the repo's logs and docs.
LANES = ["Dither docs", "learner theory", "disp", "side threads"]
EVENTS = [
    ("2026-06-13", 0, "stack v1"), ("2026-06-15", 0, None), ("2026-06-19", 0, None), ("2026-07-05", 0, "v4: the learning loop"),
    ("2026-07-26", 0, None), ("2026-08-04", 0, None),
    ("2026-09-24", 1, "play-dough"), ("2026-09-25", 1, None), ("2026-09-26", 1, None), ("2026-10-01", 1, "learners"),
    ("2026-10-07", 1, "downtown"), ("2026-10-30", 1, "capital"),
    ("2026-06-28", 2, None), ("2026-08-17", 2, None), ("2026-09-16", 2, None), ("2026-09-27", 2, None), ("2026-10-03", 2, "lattice"),
    ("2026-10-10", 2, None), ("2026-10-13", 2, "physics"), ("2026-10-14", 2, None), ("2026-10-17", 2, "Löb"), ("2026-10-21", 2, None),
    ("2026-10-28", 2, None), ("2026-11-02", 2, None),
    ("2026-10-09", 3, None), ("2026-10-10", 3, None), ("2026-10-15", 3, None), ("2026-10-18", 3, None), ("2026-10-19", 3, None),
    ("2026-10-20", 3, None), ("2026-10-29", 3, None), ("2026-11-03", 3, None),
]


def timeline():
    import datetime as dt

    fig, ax = plt.subplots(figsize=(9.6, 3.6))
    for d, lane, label in EVENTS:
        t = dt.date.fromisoformat(d)
        ax.plot(t, lane, "o", color=f"C{lane}", ms=7 if label else 4)
        if label:
            up = label not in ("learners", "Löb")
            ha = {"play-dough": "right", "downtown": "left"}.get(label, "center")
            ax.annotate(label, (t, lane), xytext=(0, 9 if up else -15), textcoords="offset points", ha=ha, fontsize=9)
    ax.set_yticks(range(len(LANES)), LANES)
    ax.set_ylim(-0.6, len(LANES) - 0.4)
    ax.invert_yaxis()
    ax.set_xlabel("2026")
    save(fig, "plot-timeline")


if __name__ == "__main__":
    dark_room()
    rest = entrant()
    forget()
    timeline()
    near = lambda q: min(rest, key=lambda k: abs(k - q))
    print(json.dumps({"rest at 5%": rest[near(5)], "rest at 7.5%": rest[near(7.5)]}))
