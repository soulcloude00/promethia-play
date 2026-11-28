from playwright.sync_api import sync_playwright
B="http://localhost:8811/?test=1"
with sync_playwright() as p:
    br=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    ctx=br.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e: errs.append("PE "+str(e))); pg.on("console",lambda m: m.type=="error" and errs.append("CE "+m.text))
    pg.goto(B); pg.wait_for_timeout(2500); pg.screenshot(path="shots/_ob.png")
    pg.click("#ob-next"); pg.wait_for_timeout(500); pg.click("#ob-next"); pg.wait_for_timeout(500); pg.click("#ob-done"); pg.wait_for_timeout(2500)
    pg.screenshot(path="shots/_home.png"); print(errs)
