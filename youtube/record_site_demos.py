#!/usr/bin/env python3
"""
Records real 1920x1080 interactive screen-capture clips directly from https://finvalio.com/tr/
using installed Google Chrome via Playwright, with a smooth visible cursor highlight so viewers
see live calculations happening in real time on FinValio.
"""
import asyncio
import shutil
from pathlib import Path
from playwright.async_api import async_playwright

OUT_DIR = Path(__file__).resolve().parent / "clips"
OUT_DIR.mkdir(parents=True, exist_ok=True)
BASE = "https://finvalio.com/tr"

CURSOR_JS = """
() => {
  if (document.getElementById('fv-demo-cursor')) return;
  const c = document.createElement('div');
  c.id = 'fv-demo-cursor';
  Object.assign(c.style, {
    position: 'fixed', top: '0px', left: '0px', width: '28px', height: '28px',
    borderRadius: '50%', background: 'rgba(16, 185, 129, 0.35)',
    border: '3px solid #10b981', pointerEvents: 'none', zIndex: '999999',
    transform: 'translate(-50%, -50%)', transition: 'transform 0.12s ease, background 0.15s ease',
    boxShadow: '0 0 18px rgba(16, 185, 129, 0.6)'
  });
  document.body.appendChild(c);
  document.addEventListener('mousemove', e => {
    c.style.left = e.clientX + 'px';
    c.style.top = e.clientY + 'px';
  });
  document.addEventListener('mousedown', () => {
    c.style.transform = 'translate(-50%, -50%) scale(0.75)';
    c.style.background = 'rgba(245, 158, 11, 0.65)';
  });
  document.addEventListener('mouseup', () => {
    c.style.transform = 'translate(-50%, -50%) scale(1)';
    c.style.background = 'rgba(16, 185, 129, 0.35)';
  });
}
"""


async def smooth_click(page, locator, pause_after=1.4):
    await locator.scroll_into_view_if_needed()
    box = await locator.bounding_box()
    if box:
        cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        await page.mouse.move(cx, cy, steps=18)
        await asyncio.sleep(0.25)
        await page.mouse.down()
        await asyncio.sleep(0.12)
        await page.mouse.up()
    else:
        await locator.click()
    await asyncio.sleep(pause_after)


async def smooth_type_number(page, locator, value_str, pause_after=1.6):
    await smooth_click(page, locator, pause_after=0.3)
    await page.keyboard.press("Control+A")
    await asyncio.sleep(0.15)
    for ch in str(value_str):
        await page.keyboard.type(ch)
        await asyncio.sleep(0.09)
    await asyncio.sleep(pause_after)


async def record_clip(browser, clip_name: str, actions_coro):
    tmp_dir = OUT_DIR / f"_tmp_{clip_name}"
    if tmp_dir.exists():
        shutil.rmtree(tmp_dir)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    ctx = await browser.new_context(
        viewport={"width": 1920, "height": 1080},
        record_video_dir=str(tmp_dir),
        record_video_size={"width": 1920, "height": 1080},
        locale="tr-TR",
        color_scheme="dark",
    )
    page = await ctx.new_page()
    await actions_coro(page)
    video_path = await page.video.path()
    await ctx.close()

    dest = OUT_DIR / f"{clip_name}.webm"
    shutil.move(video_path, dest)
    shutil.rmtree(tmp_dir, ignore_errors=True)
    print(f"Recorded {dest} ({dest.stat().st_size} bytes)")


async def clip_home(page):
    await page.goto(f"{BASE}/", wait_until="domcontentloaded")
    await asyncio.sleep(1.6)
    await page.evaluate(CURSOR_JS)
    await asyncio.sleep(1.5)
    for y in (320, 680, 1080, 1450):
        await page.evaluate(f"window.scrollTo({{top: {y}, behavior: 'smooth'}})")
        await asyncio.sleep(1.4)
    await page.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
    await asyncio.sleep(1.2)


async def clip_raises_memur_asgari(page):
    await page.goto(f"{BASE}/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/", wait_until="domcontentloaded")
    await asyncio.sleep(1.4)
    await page.evaluate(CURSOR_JS)
    await page.evaluate("window.scrollTo({top: 260, behavior: 'smooth'})")
    await asyncio.sleep(1.2)

    # Click through live presets on Memur tab
    for label in ("Öğretmen (1/4)", "Polis Memuru", "Mühendis (1/4)"):
        btn = page.get_by_role("button", name=label)
        if await btn.count():
            await smooth_click(page, btn.first, pause_after=1.6)

    # Switch to SSK & Bağ-Kur Emekli tab
    emekli_tab = page.get_by_role("button", name="SSK & Bağ-Kur Emekli")
    if await emekli_tab.count():
        await smooth_click(page, emekli_tab.first, pause_after=2.0)

    # Switch to 2027 Asgari Ücret tab & test %25 -> %30 scenarios
    asgari_tab = page.get_by_role("button", name="2027 Asgari Ücret")
    if await asgari_tab.count():
        await smooth_click(page, asgari_tab.first, pause_after=1.4)
        for pct in ("%25", "%27.83", "%30"):
            pbtn = page.get_by_role("button", name=pct, exact=True)
            if await pbtn.count():
                await smooth_click(page, pbtn.first, pause_after=1.5)


async def clip_ydo(page):
    await page.goto(f"{BASE}/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/", wait_until="domcontentloaded")
    await asyncio.sleep(1.4)
    await page.evaluate(CURSOR_JS)
    await page.evaluate("window.scrollTo({top: 260, behavior: 'smooth'})")
    await asyncio.sleep(0.8)

    ydo_tab = page.get_by_role("button", name="%27,83 YDO (MTV/Pasaport/IMEI)")
    if await ydo_tab.count():
        await smooth_click(page, ydo_tab.first, pause_after=1.6)

    # Type a custom 2026 MTV amount (second number input on YDO tab)
    inputs = page.locator("input[type='number']")
    if await inputs.count() >= 2:
        await smooth_type_number(page, inputs.nth(1), "8500", pause_after=1.8)
    await page.evaluate("window.scrollTo({top: 620, behavior: 'smooth'})")
    await asyncio.sleep(2.4)


async def clip_kira(page):
    await page.goto(f"{BASE}/hesaplayicilar/kira-artis-orani-ve-ev-alma-hesaplama/", wait_until="domcontentloaded")
    await asyncio.sleep(1.4)
    await page.evaluate(CURSOR_JS)
    await page.evaluate("window.scrollTo({top: 260, behavior: 'smooth'})")
    await asyncio.sleep(1.2)

    inputs = page.locator("input[type='number']")
    if await inputs.count() >= 1:
        await smooth_type_number(page, inputs.first, "25000", pause_after=1.8)
        await smooth_type_number(page, inputs.first, "35000", pause_after=2.2)


async def clip_banka(page):
    await page.goto(f"{BASE}/banka-faiz-oranlari/", wait_until="domcontentloaded")
    await asyncio.sleep(1.6)
    await page.evaluate(CURSOR_JS)
    await page.evaluate("window.scrollTo({top: 280, behavior: 'smooth'})")
    await asyncio.sleep(1.4)

    inputs = page.locator("input[type='number']")
    if await inputs.count() >= 1:
        await smooth_type_number(page, inputs.first, "1000000", pause_after=2.0)
    await page.evaluate("window.scrollTo({top: 680, behavior: 'smooth'})")
    await asyncio.sleep(2.4)


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        await record_clip(browser, "clip_01_home", clip_home)
        await record_clip(browser, "clip_02_memur_asgari", clip_raises_memur_asgari)
        await record_clip(browser, "clip_03_ydo", clip_ydo)
        await record_clip(browser, "clip_04_kira", clip_kira)
        await record_clip(browser, "clip_05_banka", clip_banka)
        await browser.close()
    print("ALL 5 LIVE FINVALIO SITE DEMOS RECORDED!")


if __name__ == "__main__":
    asyncio.run(main())
