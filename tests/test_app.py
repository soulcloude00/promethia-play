"""Promethia Play end-to-end tests (Playwright, Chrome). Usage: python3 tests/test_app.py [base_url]"""
import sys, json, datetime
from playwright.sync_api import sync_playwright
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8811/").rstrip('/') + '/'
URL = BASE + "?test=1"
results = []
def check(name, cond, extra=""):
    results.append((name, bool(cond))); print(("PASS " if cond else "FAIL ") + name + (f"  [{extra}]" if extra and not cond else ""), flush=True)

ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"]

def new_page(br, vp, perms=True):
    ctx = br.new_context(viewport=vp, is_mobile=True, has_touch=True, device_scale_factor=int(__import__("os").environ.get("DSF","2")), permissions=["microphone"] if perms else [])
    pg = ctx.new_page(); errs = []; ext = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e)))
    pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text))
    pg.on("request", lambda r: (not r.url.startswith(BASE.split('?')[0].rsplit('/', 1)[0]) and not r.url.startswith("data:") and not r.url.startswith("blob:")) and ext.append(r.url))
    return ctx, pg, errs, ext

PW = {"cur": "play4kids"}
def gate(pg):
    pg.wait_for_selector(".gate[data-mode]"); mode = pg.get_attribute(".gate[data-mode]", "data-mode")
    if mode == "set": pg.fill("#gatepw", PW["cur"]); pg.fill("#gatepw2", PW["cur"])
    else: pg.fill("#gatein", PW["cur"])
    pg.click("#gatego"); pg.wait_for_timeout(500)

def onboard(pg, shots=None, gate_checks=False, skip_limit=False):
    pg.goto(URL); pg.wait_for_selector("#ob-next"); pg.wait_for_timeout(1200)
    if shots: pg.screenshot(path=shots + "-onboard.png")
    pg.click("#ob-next"); pg.wait_for_timeout(300); pg.click("#ob-next"); pg.wait_for_timeout(700)
    if shots: pg.screenshot(path=shots + "-onboard-avatar.png")
    pg.click(".sw[data-k='hairStyle'][data-v='spiky']"); pg.click(".sw[data-k='shirt']:nth-child(3)"); pg.wait_for_timeout(200)
    pg.click("#ob-next"); pg.wait_for_timeout(300)
    if skip_limit:
        pg.click("#ob-done"); pg.wait_for_timeout(500)
        check("Start playing without a password opens set-password first", pg.locator(".gate[data-mode='set']").count() == 1 and pg.locator("#home:not([hidden])").count() == 0)
        pg.locator(".modal button", has_text="Cancel").click(); pg.wait_for_timeout(300)
        check("cancelling set-password keeps kid on the grown-up step", pg.locator("#onboard:not([hidden])").count() == 1 and not pg.evaluate("__pp.S().onboarded"))
        pg.click("#ob-done"); gate(pg)
        pg.wait_for_selector(".zlabel"); pg.wait_for_timeout(1500); return
    pg.click("[data-limit='30']")
    if gate_checks:
        pg.wait_for_selector(".gate[data-mode='set']"); pg.wait_for_timeout(400); pg.screenshot(path="shots/gate-set.png")
        pg.fill("#gatepw", "ab"); pg.fill("#gatepw2", "ab"); pg.click("#gatego"); pg.wait_for_timeout(300)
        check("set password: too short rejected", "at least 4" in pg.inner_text("#gatemsg") and not pg.evaluate("__pp.S().settings.pw"))
        pg.fill("#gatepw", "play4kids"); pg.fill("#gatepw2", "play4kidz"); pg.press("#gatepw2", "Enter"); pg.wait_for_timeout(300)
        check("set password: mismatch rejected", "match" in pg.inner_text("#gatemsg") and not pg.evaluate("__pp.S().settings.pw"))
        pg.screenshot(path="shots/gate-set-error.png")
    gate(pg)
    if gate_checks:
        raw = pg.evaluate("localStorage.getItem('promethia_play_v1')")
        check("set password: stored as SHA-256 hash only (no plaintext)", '"pw":"sha256:' in raw and "play4kids" not in raw)
        check("set password: then runs the action (limit 30)", pg.evaluate("__pp.S().settings.limit") == 30)
    pg.click("#ob-done"); pg.wait_for_selector(".zlabel"); pg.wait_for_timeout(1500)

def dismiss_levelups(pg):
    for _ in range(3):
        y = pg.locator(".modal button", has_text="Yay!")
        if y.count(): y.first.click(); pg.wait_for_timeout(300)
        else: break

def close_modal_primary(pg, text):
    pg.locator(".modal button", has_text=text).first.click(); pg.wait_for_timeout(1100); dismiss_levelups(pg)

def finish_to_island(pg):
    pg.wait_for_selector(".celebrate", timeout=60000); pg.wait_for_timeout(600); close_modal_primary(pg, "Island"); pg.wait_for_selector("#home:not([hidden])")

def open_zone(pg, zid, tile):
    dismiss_levelups(pg); pg.dispatch_event(f".zlabel[data-zone='{zid}']", "click")
    for _ in range(60):
        if pg.locator(".ztile").count(): break
        dismiss_levelups(pg); pg.wait_for_timeout(300)
    pg.wait_for_selector(".ztile"); pg.locator(".ztile", has_text=tile).click(); pg.wait_for_timeout(700)

def click_ok_until(pg, done_sel, max_steps=40):
    for _ in range(max_steps):
        if pg.locator(done_sel).count(): return True
        ok = pg.locator("button[data-ok='1']:not([disabled])")
        if ok.count(): ok.first.click(); pg.wait_for_timeout(950)
        else: pg.wait_for_timeout(300)
    return pg.locator(done_sel).count() > 0

def center(pg, sel):
    b = pg.locator(sel).first.bounding_box(); return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2

def mouse_drag(pg, src, dst, shot=None):
    ax, ay = center(pg, src); bx, by = center(pg, dst)
    pg.mouse.move(ax, ay); pg.mouse.down(); pg.mouse.move(ax + 12, ay - 12, steps=3); pg.mouse.move(bx, by, steps=12); pg.wait_for_timeout(150)
    ghost = pg.locator(".dnd-ghost").count()
    if shot: pg.screenshot(path=shot)
    pg.mouse.up(); pg.wait_for_timeout(450); return ghost

def touch_drag(pg, src, dst):
    ax, ay = center(pg, src); bx, by = center(pg, dst); cdp = pg.context.new_cdp_session(pg)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": ax, "y": ay}]})
    for i in range(1, 13):
        t = i / 12; cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": ax + (bx - ax) * t, "y": ay + (by - ay) * t}]}); pg.wait_for_timeout(16)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(450); cdp.detach()

def play_story_mountain(pg, prefix=None):
    """drag-and-drop mountain: tap-fallback wrong, mouse drag, touch drag, wrong drag bounce, tap fallback right"""
    pg.click("#build"); pg.wait_for_selector(".mslot[data-slot='3']"); pg.wait_for_timeout(400)
    check(f"{prefix}: story mountain shows 4 numbered slots + 4 pieces", pg.locator(".mslot .mnum").count() == 4 and pg.locator(".beat-piece").count() == 4)
    pg.click("[data-beat='2']"); pg.click(".mslot[data-slot='0']"); pg.wait_for_timeout(350)
    hint = pg.inner_text("#pbubble")
    check(f"{prefix}: wrong spot (tap) gives a question hint, piece stays", "?" in hint and pg.locator("[data-beat='2']").count() == 1 and pg.locator(".mslot.filled").count() == 0, hint)
    g = mouse_drag(pg, "[data-beat='0']", ".mslot[data-slot='0']", shot=f"shots/{prefix}-story-middrag.png" if prefix else None)
    check(f"{prefix}: pointer drag shows a ghost and glues piece 1", g == 1 and pg.locator(".mslot[data-slot='0'].filled").count() == 1 and pg.locator("[data-beat='0']").count() == 0)
    touch_drag(pg, "[data-beat='1']", ".mslot[data-slot='1']")
    check(f"{prefix}: touch drag glues piece 2", pg.locator(".mslot[data-slot='1'].filled").count() == 1)
    mouse_drag(pg, "[data-beat='3']", ".mslot[data-slot='2']")
    check(f"{prefix}: wrong drag bounces back with a hint", pg.locator("[data-beat='3']").count() == 1 and pg.locator(".mslot.filled").count() == 2 and "?" in pg.inner_text("#pbubble"))
    if prefix: pg.screenshot(path=f"shots/{prefix}-story-snapped.png")
    pg.click("[data-beat='2']"); pg.click(".mslot[data-slot='2']"); pg.wait_for_timeout(300)
    pg.click("[data-beat='3']"); pg.click(".mslot[data-slot='3']"); pg.wait_for_timeout(300)
    check(f"{prefix}: tap fallback glues the rest (4/4)", pg.locator(".mslot.filled").count() == 4)
    pg.wait_for_selector("[data-hook]", timeout=8000)

def hold(pg, sec):
    pg.dispatch_event("#hold", "pointerdown"); pg.wait_for_timeout(int(sec * 1000)); pg.dispatch_event("#hold", "pointerup")

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=ARGS)
    # ================= 390 x 844 full run =================
    ctx, pg, errs, ext = new_page(br, {"width": 390, "height": 844})
    onboard(pg, "shots/390", gate_checks=True)
    check("onboarding completes and island shows", pg.locator("#home:not([hidden])").count() == 1)
    check("island has 6 zone labels", pg.locator(".zlabel").count() == 6)
    check("3D canvas mounted on island", pg.locator("#island canvas.stage-canvas").count() == 1)
    check("daily limit saved as 30", pg.evaluate("__pp.S().settings.limit") == 30)
    pg.wait_for_selector("#confetti:not([data-on])", state="attached", timeout=15000); pg.wait_for_timeout(800); pg.screenshot(path="shots/390-home.png")
    check("walking: D-pad + blocky kid + Promo world present", pg.locator("#dpad").is_visible() and pg.evaluate("!!__pp.island().player") )
    p0 = pg.evaluate("__pp.island().player()"); cx, cy = center(pg, "#dpad")
    pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx + 45, cy, steps=4); pg.wait_for_timeout(500)
    moving = pg.evaluate("__pp.island().player().moving"); pr0 = pg.evaluate("__pp.island().promoPos()")
    for f in (1, 2, 3): pg.screenshot(path=f"shots/walk-{f}.png"); pg.wait_for_timeout(260)
    pg.screenshot(path="shots/390-home-walking.png"); pg.mouse.up(); pg.wait_for_timeout(600)
    p1 = pg.evaluate("__pp.island().player()"); pr1 = pg.evaluate("__pp.island().promoPos()")
    check("Promo walks along with the kid (follows, stays close)", ((pr1["x"]-pr0["x"])**2 + (pr1["z"]-pr0["z"])**2) ** 0.5 > 0.8 and ((pr1["x"]-p1["x"])**2 + (pr1["z"]-p1["z"])**2) ** 0.5 < 2.2, (pr0, pr1, p1))
    check("walking: holding the D-pad walks the kid (right)", moving and p1["x"] > p0["x"] + 1, (p0, p1))
    pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(500); pg.keyboard.up("ArrowUp"); p2 = pg.evaluate("__pp.island().player()")
    check("walking: arrow keys / WASD walk too", p2["z"] < p1["z"] - 0.5, (p1, p2))

    # zone sheet
    DOOR = "(()=>{const a=__pp.island(),z=a.zones.find(z=>z.id==='story'),p=a.player();return Math.hypot(p.x-z.door.x,p.z-z.door.z)})()"
    d_before = pg.evaluate(DOOR)
    pg.click(".zlabel[data-zone='story']", force=True); pg.wait_for_selector(".ztile"); pg.wait_for_timeout(400)
    check("zone sheet has Learn/Play/Practice", pg.locator(".ztile").count() == 3)
    d_after = pg.evaluate(DOOR)
    check("tapping a place walks the kid toward its door, then opens it", pg.evaluate("__pp.island().near()") == "story" or d_after < d_before - 1.5, (d_before, d_after))
    pg.screenshot(path="shots/390-zone-sheet.png"); pg.locator(".modal button", has_text="Back to island").click(); pg.wait_for_timeout(300)

    # streak freeze setup: last played 2 days ago, streak 4, 1 freeze
    two = (datetime.date.today() - datetime.timedelta(days=2)).isoformat()
    pg.evaluate(f"__pp.setStreak(4, '{two}')")

    # lessons for all 6 zones
    for z in ["story", "voice", "words", "feelings", "market", "focus"]:
        open_zone(pg, z, "Learn")
        for _ in range(3): pg.locator(".gpanel .btn.primary").click(); pg.wait_for_timeout(250)
        ok = pg.locator(".modal h2", has_text="Lesson done").count() == 1
        if z == "story": pg.screenshot(path="shots/390-lesson-done.png")
        close_modal_primary(pg, "Island"); check(f"lesson {z} completes", ok)
    st = pg.evaluate("__pp.S().streak")
    check("streak freeze kept streak (4 -> 5) after a missed day", st["count"] == 5, st)

    # Story Spark
    open_zone(pg, "story", "Play")
    pg.wait_for_timeout(800)
    for i in range(3): pg.click(f"[data-card='{i}']"); pg.wait_for_timeout(500)
    pg.screenshot(path="shots/390-story-cards.png")
    play_story_mountain(pg, "390")
    mouse_drag(pg, "[data-hook]", ".hook-slot"); glued = pg.locator(".hook-slot.glued").count() == 1
    pg.wait_for_selector("#told", timeout=5000); pg.wait_for_timeout(300)
    check("story hook can be dragged into the opening slot", glued and pg.locator(".storybox .hook").count() == 1)
    pg.screenshot(path="shots/390-story-tell.png")
    pg.click("#told"); pg.wait_for_selector(".celebrate"); pg.wait_for_timeout(1200); pg.screenshot(path="shots/390-celebrate.png")
    check("Story Spark playable end-to-end", True); finish_to_island(pg)
    check("finished story saved to profile (local only)", len(pg.evaluate("__pp.S().stories")) == 1)

    # Voice Gym (tap mode)
    open_zone(pg, "voice", "Play"); pg.wait_for_timeout(600)
    pg.click("#tapmode"); pg.wait_for_selector("#hold")
    hold(pg, 1.8); pg.wait_for_timeout(1300)          # lion
    pg.wait_for_selector("#hold"); hold(pg, 4.6); pg.wait_for_timeout(1300)  # steady
    pg.wait_for_selector("#hold"); pg.screenshot(path="shots/390-voice.png")
    hold(pg, 1.0); pg.wait_for_timeout(2300); hold(pg, 0.9); pg.wait_for_timeout(1300)  # pause
    pg.wait_for_selector("#hold"); hold(pg, 8.0); pg.wait_for_timeout(2600)  # pace
    check("Voice Gym (tap mode) playable end-to-end", pg.locator(".celebrate").count() == 1)
    finish_to_island(pg)

    # Voice Gym mic path (fake mic) starts with no errors and stops cleanly
    open_zone(pg, "voice", "Play"); pg.wait_for_timeout(500); pg.click("#micon"); pg.wait_for_timeout(3500)
    check("Voice Gym mic meter starts (fake device)", pg.locator(".readline").count() == 1)
    pg.locator(".ghead .iconbtn").first.click(); pg.wait_for_timeout(300); close_modal_primary(pg, "Go to island")
    check("leaving game returns to island", pg.locator("#home:not([hidden])").count() == 1)

    # Word Quest (one deliberate wrong first)
    open_zone(pg, "words", "Play"); pg.wait_for_timeout(700)
    pg.locator(".opt:not([data-ok])").first.click(); pg.wait_for_timeout(400)
    check("word quest wrong answer disables only that option", pg.locator(".opt[disabled]").count() == 1)
    pg.wait_for_timeout(300); d0 = pg.locator(".wdrop.glued").count()
    mouse_drag(pg, "button[data-ok='1']", ".wdrop", shot="shots/390-words-drag.png")
    check("word quest: drag the right word onto the target glues it", d0 == 0 and pg.locator(".wdrop.glued").count() == 1)
    pg.wait_for_timeout(700); pg.screenshot(path="shots/390-words.png")
    check("Word Quest playable end-to-end", click_ok_until(pg, ".celebrate")); finish_to_island(pg)

    # Feelings Detective
    open_zone(pg, "feelings", "Play"); pg.wait_for_timeout(900); pg.screenshot(path="shots/390-feelings.png")
    touch_drag(pg, "button[data-ok='1']", ".case")
    check("feelings: touch-drag the feeling onto the case card", pg.locator(".case-slot.glued").count() == 1); pg.wait_for_timeout(800)
    check("Feelings Detective playable end-to-end", click_ok_until(pg, ".celebrate")); finish_to_island(pg)
    check("safety shields earned", pg.evaluate("__pp.S().shields") >= 2)

    # Market Day
    open_zone(pg, "market", "Play"); pg.wait_for_timeout(700)
    want = pg.get_attribute("button.bin[data-ok='1']", "data-bin"); wrong = "need" if want == "want" else "want"
    mouse_drag(pg, ".sortcard", f".bin[data-bin='{wrong}']")
    check("market: dragging into the wrong basket bounces back", pg.locator(".sortcard small", has_text="Item 1 of").count() == 1 and pg.locator(".bin.right").count() == 0)
    mouse_drag(pg, ".sortcard", f".bin[data-bin='{want}']", shot="shots/390-market-drag.png")
    check("market: drag item into the right basket", pg.locator(".bin.right").count() == 1); pg.wait_for_timeout(700)
    for _ in range(5): pg.locator("button[data-ok='1']").first.click(); pg.wait_for_timeout(700)
    pg.wait_for_selector("[data-item]"); pg.click("[data-item='0']"); pg.click("[data-item='3']"); pg.click("[data-item='6']"); pg.click("#checkplan"); pg.wait_for_timeout(300)
    over = pg.inner_text("#pbubble"); check("market over-budget gives a question nudge", "over budget" in over and "?" in over, over)
    pg.click("[data-item='0']"); pg.click("[data-item='3']"); pg.click("[data-item='6']"); pg.click("[data-item='1']"); pg.click("[data-item='2']"); pg.wait_for_timeout(300)
    pg.screenshot(path="shots/390-market.png"); pg.click("#checkplan"); pg.wait_for_timeout(2000)
    for pr in ["10", "15", "20"]: pg.click(f"[data-price='{pr}']"); pg.wait_for_timeout(400)
    pg.click("#lemdone"); pg.wait_for_selector(".celebrate")
    check("Market Day playable end-to-end", True); finish_to_island(pg)

    # Focus Lanterns
    open_zone(pg, "focus", "Play"); pg.wait_for_timeout(600); pg.click("#fstart")
    shot = False
    for i in range(140):
        pg.evaluate("window.__focus && window.__focus.running() && window.__focus.api.tapFirst(window.__focus.target())")
        if i == 20 and not shot: pg.screenshot(path="shots/390-focus.png"); shot = True
        pg.wait_for_timeout(300)
        if pg.locator("#skipbreath").count(): break
    check("Focus Lanterns rule switch + breathing", pg.locator(".breath").count() == 1)
    pg.click("#skipbreath"); pg.wait_for_selector(".celebrate")
    stars = pg.evaluate("__pp.S().zones.focus.stars"); check("Focus Lanterns playable end-to-end", stars >= 1, stars); finish_to_island(pg)

    # Practice: drill + mission
    open_zone(pg, "story", "Practice"); pg.locator(".mission button").first.click(); pg.wait_for_timeout(400)
    check("real-life mission recorded", pg.evaluate("__pp.S().zones.story.missions[0]") == 1)
    pg.locator(".bigcard").click(); pg.wait_for_timeout(400)
    check("practice drill completes", click_ok_until(pg, ".modal h2:has-text('first try')"))
    close_modal_primary(pg, "Island")

    # quests + wardrobe
    pg.click("#nav-quests"); pg.wait_for_selector(".quest"); pg.wait_for_timeout(300)
    for _ in range(3):
        b = pg.locator(".quest button.primary:not([disabled])")
        if b.count(): b.first.click(); pg.wait_for_timeout(300)
    pg.screenshot(path="shots/390-quests.png")
    check("daily quests listed (3)", pg.locator(".quest").count() == 3)
    pg.mouse.click(195, 30); pg.wait_for_timeout(400)
    sparks0 = pg.evaluate("__pp.S().sparks")
    pg.click("#nav-shop"); pg.wait_for_selector(".shopitem"); pg.locator(".shopitem", has_text="Crown").click(); pg.wait_for_timeout(400)
    av = pg.evaluate("__pp.S().avatar"); check("wardrobe: buy + wear crown with sparks", av.get("hat") == "hat_crown" and pg.evaluate("__pp.S().sparks") == sparks0 - 80, (av, sparks0))
    pg.locator(".shopitem", has_text="Galaxy Flame").click(); pg.wait_for_timeout(300)
    pg.screenshot(path="shots/390-wardrobe.png"); pg.mouse.click(195, 30); pg.wait_for_timeout(1200)
    pg.screenshot(path="shots/390-home-dressed.png")
    pg.click("#nav-me"); pg.wait_for_selector("#profile:not([hidden]) .badges"); pg.wait_for_timeout(900)
    check("badges unlocked", pg.locator(".badge.on").count() >= 6, pg.locator(".badge.on").count())
    check("profile shows nickname, level, streak and skills", pg.inner_text("#prof-nick") == pg.evaluate("__pp.S().nick") and pg.locator("#profile .skill").count() == 6 and pg.locator(".stat").count() == 4)
    check("profile has a 3D avatar preview", pg.locator("#profile canvas.stage-canvas").count() == 1)
    pg.screenshot(path="shots/390-profile.png")
    pg.click(".tab[data-tab='look']"); pg.wait_for_selector(".sw[data-k='skin']"); pg.wait_for_timeout(300)
    pg.click(".sw[data-k='hairStyle'][data-v='puff']"); pg.click(".sw[data-k='extra'][data-v='glasses']"); pg.click(".sw[data-k='skin']:nth-child(5)"); pg.wait_for_timeout(700)
    pg.screenshot(path="shots/390-profile-avatar.png")
    kid = pg.evaluate("__pp.S().kid")
    pg.click(".tab[data-tab='stories']"); pg.wait_for_timeout(300); check("profile stories tab lists the saved story", pg.locator(".story-card").count() == 1)
    pg.screenshot(path="shots/390-profile-stories.png")
    pg.reload(); pg.wait_for_selector("#home:not([hidden])"); pg.wait_for_timeout(1200)
    kid2 = pg.evaluate("__pp.S().kid")
    check("avatar choice saved and survives reload", kid2["hairStyle"] == "puff" and kid2["extra"] == "glasses" and kid2 == kid, kid2)
    check("HUD shows the kid's pixel avatar", pg.get_attribute("#hud-avatar img", "src").startswith("data:image/png"))

    # parent gate: wrong then right
    pg.click("#nav-parent"); pg.wait_for_selector(".gate[data-mode='unlock']"); pg.wait_for_timeout(300); pg.screenshot(path="shots/gate-unlock.png")
    pg.fill("#gatein", "wrong1"); pg.click("#gatego"); pg.wait_for_timeout(400)
    check("parent gate rejects wrong password", pg.inner_text("#gatemsg") == "Not quite. Try again." and pg.locator("#parent:not([hidden])").count() == 0)
    pg.fill("#gatein", PW["cur"]); pg.press("#gatein", "Enter"); pg.wait_for_selector("#parent:not([hidden])"); pg.wait_for_timeout(400)
    check("parent gate unlocks with right password", True)
    check("parent dashboard shows skills + week", pg.locator(".wbar").count() == 7 and pg.locator("#parent .skill").count() == 6)
    pg.screenshot(path="shots/390-parent.png", full_page=True)
    pg.click("#changepw"); pg.wait_for_selector(".gate[data-mode='change']")
    pg.fill("#pwcur", "nope"); pg.fill("#pwnew", "newpass9"); pg.fill("#pwnew2", "newpass9"); pg.click("#pwsave"); pg.wait_for_timeout(400)
    check("change password: wrong current rejected", "not right" in pg.inner_text("#pwmsg"))
    pg.fill("#pwcur", PW["cur"]); pg.fill("#pwnew", "newpass9"); pg.fill("#pwnew2", "newpass8"); pg.click("#pwsave"); pg.wait_for_timeout(400)
    check("change password: mismatch rejected", "match" in pg.inner_text("#pwmsg"))
    pg.fill("#pwcur", PW["cur"]); pg.fill("#pwnew", "newpass9"); pg.fill("#pwnew2", "newpass9"); pg.click("#pwsave"); pg.wait_for_timeout(500)
    check("change password: saved", pg.locator(".gate[data-mode='change']").count() == 0); PW["cur"] = "newpass9"
    pg.select_option("#limitsel", "45"); pg.wait_for_timeout(200)
    check("parent can change daily limit", pg.evaluate("__pp.S().settings.limit") == 45)
    pg.select_option("#limitsel", "30"); pg.click("#pclose"); pg.wait_for_selector("#home:not([hidden])")

    # timer: wind-down then lock
    rem = pg.evaluate("__pp.remaining()"); pg.evaluate(f"__pp.addSec({rem - 296})"); pg.wait_for_timeout(2200)
    check("wind-down banner at 5 min left", pg.locator("#winddown:not([hidden])").count() == 1)
    check("timer pill turns low", pg.locator("#timer.low").count() == 1)
    pg.screenshot(path="shots/390-winddown.png")
    rem = pg.evaluate("__pp.remaining()"); pg.evaluate(f"__pp.addSec({rem})"); pg.wait_for_timeout(2200)
    check("lock screen appears when time is up", pg.locator("#lock:not([hidden])").count() == 1 and "Great job" in pg.inner_text("#lock"))
    pg.wait_for_timeout(800); pg.screenshot(path="shots/390-lock.png")
    pg.reload(); pg.wait_for_timeout(2000)
    check("lock persists after reload", pg.locator("#lock:not([hidden])").count() == 1)
    pg.click("#addtime"); pg.wait_for_selector(".gate[data-mode='unlock']"); pg.fill("#gatein", "play4kids"); pg.click("#gatego"); pg.wait_for_timeout(400)
    check("old password no longer works after change", pg.locator("[data-min='10']").count() == 0)
    gate(pg); pg.click("[data-min='10']"); pg.wait_for_timeout(1000)
    check("grown-up can extend time (+10) and kid returns to island", pg.locator("#home:not([hidden])").count() == 1 and pg.evaluate("__pp.remaining()") > 500)
    # lock during a game: grace then lock after game
    open_zone(pg, "words", "Play"); pg.wait_for_timeout(300)
    rem = pg.evaluate("__pp.remaining()"); pg.evaluate(f"__pp.addSec({rem})"); pg.wait_for_timeout(1800)
    check("time-up mid-game gives a grace round (not instant lock)", pg.locator("#game:not([hidden])").count() == 1)
    click_ok_until(pg, ".celebrate"); pg.wait_for_timeout(500); close_modal_primary(pg, "Island"); pg.wait_for_timeout(600)
    check("lock after the grace round ends", pg.locator("#lock:not([hidden])").count() == 1)
    check("progress persisted in localStorage", pg.evaluate("JSON.parse(localStorage.getItem('promethia_play_v1')).xp") > 200)
    check("no console errors at 390x844", not errs, errs[:5])
    check("no external network requests", not ext, ext[:5])
    ctx.close()

    # ================= 360 x 740 =================
    ctx, pg, errs, ext = new_page(br, {"width": 360, "height": 740})
    PW["cur"] = "play4kids"; onboard(pg, "shots/360", skip_limit=True)
    pg.screenshot(path="shots/360-home.png")
    check("360: no horizontal overflow on island", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    for z in ["words", "feelings"]:
        open_zone(pg, z, "Play"); pg.wait_for_timeout(700)
        if z == "feelings": pg.screenshot(path="shots/360-feelings.png")
        check(f"360: {z} playable end-to-end", click_ok_until(pg, ".celebrate")); finish_to_island(pg)
    open_zone(pg, "market", "Play"); pg.wait_for_timeout(500)
    for _ in range(6): pg.locator("button[data-ok='1']").first.click(); pg.wait_for_timeout(650)
    pg.click("[data-item='7']"); pg.click("[data-item='2']"); pg.screenshot(path="shots/360-market.png"); pg.click("#checkplan"); pg.wait_for_timeout(2000)
    for pr in ["15", "5", "30"]: pg.click(f"[data-price='{pr}']"); pg.wait_for_timeout(300)
    pg.click("#lemdone"); pg.wait_for_selector(".celebrate"); check("360: market playable end-to-end", True); finish_to_island(pg)
    open_zone(pg, "story", "Play"); pg.wait_for_timeout(500)
    for i in range(3): pg.click(f"[data-card='{i}']"); pg.wait_for_timeout(300)
    play_story_mountain(pg, "360")
    pg.locator("[data-hook]").nth(1).click(); pg.wait_for_timeout(300); pg.screenshot(path="shots/360-story.png")
    pg.click("#told"); finish_to_island(pg); check("360: story playable end-to-end", True)
    pg.click("#nav-me"); pg.wait_for_selector("#profile:not([hidden])"); pg.click(".tab[data-tab='look']"); pg.wait_for_timeout(600); pg.screenshot(path="shots/360-profile-avatar.png")
    check("360: profile avatar picker fits (no overflow)", pg.evaluate("document.documentElement.scrollWidth <= innerWidth") and pg.locator(".sw").count() > 20)
    pg.click("#prof-back"); pg.wait_for_selector("#home:not([hidden])")
    pg.click("#nav-parent"); pg.wait_for_selector(".gate[data-mode='unlock']")
    check("360: grown-ups area still needs the password", pg.locator("#parent:not([hidden])").count() == 0); pg.locator(".modal button", has_text="Cancel").click(); pg.wait_for_timeout(300)
    rem = pg.evaluate("__pp.remaining()"); pg.evaluate(f"__pp.addSec({rem})"); pg.wait_for_timeout(2200)
    check("360: lock screen works", pg.locator("#lock:not([hidden])").count() == 1); pg.wait_for_timeout(600); pg.screenshot(path="shots/360-lock.png")
    check("360: no overflow on lock", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    check("no console errors at 360x740", not errs, errs[:5])
    check("no external network requests (360)", not ext, ext[:5])
    ctx.close()

    # ================= desktop 1280 x 800 =================
    dctx = br.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=1); pg = dctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append("PE " + str(e))); pg.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text))
    PW["cur"] = "play4kids"; onboard(pg)
    pg.wait_for_timeout(800); pg.screenshot(path="shots/desktop-home.png")
    p0 = pg.evaluate("__pp.island().player()"); pg.keyboard.down("KeyD"); pg.wait_for_timeout(1500); pg.keyboard.up("KeyD"); p1 = pg.evaluate("__pp.island().player()")
    check("desktop: island + WASD walking", pg.locator(".zlabel").count() == 6 and p1["x"] > p0["x"] + 0.5, (p0, p1))
    open_zone(pg, "story", "Play"); pg.wait_for_timeout(500)
    for i in range(3): pg.click(f"[data-card='{i}']"); pg.wait_for_timeout(250)
    pg.click("#build"); pg.wait_for_selector(".mslot[data-slot='3']"); pg.wait_for_timeout(300)
    for i in range(4): mouse_drag(pg, f"[data-beat='{i}']", f".mslot[data-slot='{i}']")
    pg.screenshot(path="shots/desktop-story.png")
    check("desktop: mouse drag-and-drop completes the mountain", pg.locator(".mslot.filled").count() == 4)
    check("no console errors on desktop", not errs, errs[:5])
    dctx.close(); br.close()

passed = sum(1 for _, ok in results if ok)
print(f"\n{passed}/{len(results)} checks passed")
json.dump({"passed": passed, "total": len(results), "results": results}, open("tests/results.json", "w"), indent=1)
sys.exit(0 if passed == len(results) else 1)
