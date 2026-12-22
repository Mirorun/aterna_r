// 개발 검증용: node tests/acceptance.cjs. Playwright는 검증 환경에만 필요합니다.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  { chromium } = require("playwright");
const { createServer } = require("../tools/preview.cjs");
const root = path.resolve(__dirname, ".."),
  out = path.resolve(process.env.QA_OUTPUT || path.join(root, "test-results"));
fs.mkdirSync(out, { recursive: true });
const results = [],
  errors = [],
  networkErrors = [];
async function check(name, fn) {
  try {
    await fn();
    results.push({ name, status: "pass" });
    console.log("PASS", name);
  } catch (err) {
    results.push({ name, status: "fail", error: err.message });
    console.log("FAIL", name, err.message);
  }
}
const launch = { headless: true, args:["--no-sandbox","--disable-gpu","--no-zygote"] };
if (process.env.BROWSER_EXECUTABLE)
  launch.executablePath = process.env.BROWSER_EXECUTABLE;
(async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/Aterna/`;
  let browser;
  try {
    browser = await chromium.launch(launch);
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
    });
    // 이미지 요청은 동일한 로컬 원본으로 공급합니다. 실제 공식 URL은 별도로 검증합니다.
    await context.route("https://mirorun.github.io/Aterna/*.png", (route) =>
      route.fulfill({
        path: path.join(
          root,
          new URL(route.request().url()).pathname.split("/").at(-1),
        ),
        contentType: "image/png",
      }),
    );
    const p = await context.newPage();
    p.on("pageerror", (err) => errors.push(err.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("response", (r) => {
      if (r.status() >= 400)
        networkErrors.push({ url: r.url(), status: r.status() });
    });
    const state = () => p.evaluate(() => window.Aeterna.getState());
    const clickTab = (i) => p.locator(`[data-tab="${i}"]`).click();
    const choose = (id) => p.locator(`[data-character-id="${id}"]`).click();
    await p.goto(url);
    await p.waitForFunction(() => window.Aeterna);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, "intro-1440.png") });
    await check("기본 무음: AudioContext 미생성", async () => {
      assert.deepEqual((await state()).audio, {
        effects: false,
        music: false,
        musicPlaying: false,
        musicDuration: 0,
        musicStartedAt: null,
        context: "uninitialized",
      });
    });
    await check("키보드로 마도서 개봉 및 중복 클릭 방어", async () => {
      await p.locator("#openBook").focus();
      await p.keyboard.press("Enter");
      await p.locator("#openBook").dispatchEvent("click");
      await p.waitForTimeout(2400);
      assert.equal(await p.locator("#archive").evaluate((e) => e.inert), false);
      assert.equal(await p.locator("#grimoire").evaluate((e) => e.inert), true);
    });
    await check("마도서 닫기·생략·반복 개봉", async () => {
      await p.locator("#closeBook").click();
      assert.equal(await p.locator("#archive").evaluate((e) => e.inert), true);
      await p.locator("#skipIntro").click();
      await p.waitForTimeout(750);
      assert.equal(await p.locator("#archive").evaluate((e) => e.inert), false);
    });
    await p.locator(".main-nav [data-view=faculty]").click();
    await check("원문 데이터 3명 전체 일치", async () => {
      const actual = await p.evaluate(async () => {
        return (await import("./js/characters.js")).characters;
      });
      const original = JSON.parse(
        fs.readFileSync(
          path.join(root, "docs/deployed-characters-baseline.json"),
          "utf8",
        ),
      );
      assert.deepEqual(actual, original);
      assert.equal(Object.keys(actual).length, 3);
    });
    const data = JSON.parse(
      fs.readFileSync(path.join(root, "docs/deployed-characters-baseline.json"), "utf8"),
    );
    for (const [id, c] of Object.entries(data)) {
      await check(
        `${c.koreanName}: 초상화·이름·인적사항·경력·평가 원문`,
        async () => {
          await choose(id);
          await p.locator("#portrait").evaluate((img) => img.decode());
          assert.equal(
            await p.locator("#koreanName").textContent(),
            c.koreanName,
          );
          assert.equal(
            await p.locator("#englishName").textContent(),
            c.englishName,
          );
          assert.equal(await p.locator("#quote").textContent(), c.quote);
          assert.equal((await state()).character, id);
          assert.equal(
            await p
              .locator("#portrait")
              .evaluate(
                (i) =>
                  i.naturalWidth > 0 &&
                  getComputedStyle(i).objectFit === "contain",
              ),
            true,
          );
          const visible = await p.locator("#profile").textContent();
          for (const s of c.specs) assert.ok(visible.includes(s.value));
          for (const career of c.careers) assert.ok(visible.includes(career));
          assert.ok(visible.includes(c.overview.summary));
          for (const item of c.overview.classEval)
            assert.ok(visible.includes(item.detail));
        },
      );
      await check(`${c.koreanName}: 상세 탭 4개·공식/기밀 전환`, async () => {
        for (let i = 0; i < c.subTabs.length; i++) {
          await clickTab(i);
          assert.equal(
            await p.locator(`[data-tab="${i}"]`).getAttribute("aria-selected"),
            "true",
          );
        }
        await clickTab(2);
        if ((await state()).unlocked)
          await p.locator("#clearanceButton").click();
        assert.equal(await p.locator(".secret-record").count(), 0);
        assert.ok(await p.locator(".locked-record").isVisible());
        await p.locator("#detailContent [data-unlock]").click();
        let text = await p.locator("#detailContent").textContent();
        for (const t of c.personality.confidentialTraits)
          assert.ok(text.includes(t));
        await clickTab(0);
        assert.ok(
          (await p.locator("#detailContent").textContent()).includes(
            c.overview.secretNote,
          ),
        );
        await p.locator("#clearanceButton").click();
      });
      await check(`${c.koreanName}: 전체 선택지와 원본 대사`, async () => {
        await clickTab(3);
        for (let i = 0; i < c.dialogues.length; i++) {
          await p.locator(`[data-dialogue="${i}"]`).click();
          assert.equal(
            await p.locator("#conversationLine").textContent(),
            c.dialogues[i].line,
          );
        }
        const archive = await p.locator("#detailContent").textContent();
        for (const d of c.dialogues) assert.ok(archive.includes(d.line));
      });
    }
    await check("노에 방어 보석 안정→경계→긴급→안정", async () => {
      await choose("noe");
      for (const expected of [1, 2, 0]) {
        await p.locator("#relicWidget [data-action=ward]").first().click();
        assert.equal((await state()).simulation.guardian, expected);
      }
      assert.ok(
        (await p.locator("#relicWidget").textContent()).includes(
          "평온 (결계 안정)",
        ),
      );
    });
    await check("노에 주문 3종 반전·초기화", async () => {
      await clickTab(1);
      const spells = await p.evaluate(
        async () => (await import("./js/original-simulations.js")).spells,
      );
      for (let i = 0; i < spells.length; i++) {
        await p.locator(`[data-action=spell][data-index="${i}"]`).click();
        assert.equal((await state()).simulation.reversed, false);
        await p.locator("[data-action=reverse]").click();
        const text = await p.locator("#detailContent").textContent();
        assert.ok(text.includes(spells[i].reversed));
        assert.ok(text.includes(spells[i].formula));
        await p.locator("[data-action=reverse]").click();
        assert.equal((await state()).simulation.reversed, false);
      }
    });
    await check("루치아노 모노클 3개 구역 회전", async () => {
      await choose("luciano");
      for (const expected of [1, 2, 0]) {
        await p.locator("#relicWidget [data-action=monocle]").first().click();
        assert.equal((await state()).simulation.bearing, expected);
      }
    });
    await check("비약 2종·비행 술식의 조건 및 결과 보존", async () => {
      await clickTab(1);
      const potions = await p.evaluate(
        async () => (await import("./js/original-simulations.js")).potions,
      );
      for (let i = 0; i < potions.length; i++) {
        await p.locator(`[data-action=potion][data-index="${i}"]`).click();
        await p.locator("[data-action=mix]").click();
        assert.equal((await state()).simulation.mixed, true);
        const text = await p.locator("#detailContent").textContent();
        assert.ok(text.includes(potions[i].ingredients));
        assert.ok(text.includes(potions[i].effect));
      }
    });
    await check("에리스 마력 15·44·45·79·80·100과 동기화", async () => {
      await choose("eris");
      await clickTab(1);
      for (const value of [15, 44, 45, 79, 80, 100]) {
        await p.locator("#simSolar").evaluate((el, v) => {
          el.value = v;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }, value);
        assert.equal((await state()).simulation.solar, value);
        assert.equal(
          await p.locator("#relicSolar").inputValue(),
          String(value),
        );
        const msg = await p
          .locator("#detailContent .solar-message")
          .textContent();
        assert.ok(
          msg.includes(
            value >= 80
              ? "순수 광휘 개방"
              : value >= 45
                ? "온화한 평정"
                : "내면 정적 상태",
          ),
        );
      }
      await p.locator("#simSolar").focus();
      await p.keyboard.press("ArrowLeft");
      assert.equal((await state()).simulation.solar, 99);
    });
    await check("에리스 조교 지원·취소", async () => {
      await clickTab(2);
      await p.locator("[data-action=assistant]").click();
      assert.equal((await state()).simulation.assistant, true);
      await p.locator("[data-action=assistant]").click();
      assert.equal((await state()).simulation.assistant, false);
    });
    await check("빠른 연속 전환 60회 후 최종 상태 정합", async () => {
      await p.evaluate(() => {
        for (let i = 0; i < 60; i++)
          document
            .querySelector(
              `[data-character-id="${["noe", "luciano", "eris"][i % 3]}"]`,
            )
            .click();
      });
      assert.equal((await state()).character, "eris");
      assert.equal(
        await p.locator("#koreanName").textContent(),
        data.eris.koreanName,
      );
      assert.equal(
        await p
          .locator("[data-character-id=eris]")
          .getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(
        await p.locator("html").getAttribute("data-character"),
        "eris",
      );
    });
    await check("캐릭터 검색: 한글·원어·악센트 생략·빈 결과", async () => {
      for (const [q, count] of [
        ["보클레르", 1],
        ["NOE", 1],
        ["Ferrari", 1],
        ["ARCÀDIA", 1],
        ["없는 이름", 0],
      ]) {
        await p.locator("#characterSearch").fill(q);
        assert.equal(await p.locator("[data-character-id]").count(), count);
      }
      await p.locator("#resetFilters").click();
      assert.equal(await p.locator("[data-character-id]").count(), 6);
    });
    await check("교원 기록부의 다른 유형 제외 및 소속 필터", async () => {
      for (const type of ["student", "dark", "other"]) {
        await p.locator("#typeFilter").selectOption(type);
        assert.ok(await p.locator("#emptyCatalog").isVisible());
        assert.equal(await p.locator("[data-character-id]").count(), 0);
      }
      await p.locator("#resetFilters").click();
      await p.locator("#affiliationFilter").selectOption("에테르나");
      assert.equal(await p.locator("[data-character-id]").count(), 6);
    });
    await check("관계도 노드·관계선 설명·개별 필터·상세 이동", async () => {
      await p.locator(".main-nav [data-view=relationships]").click();
      assert.equal(await p.locator("[data-node]").count(), 9);
      for (const id of Object.keys(data)) {
        await p.locator(`[data-node="${id}"]`).click();
        assert.ok(
          (await p.locator("#relationDetail").textContent()).includes(
            data[id].koreanName,
          ),
        );
      }
      await p.locator("#relationFilter").selectOption("all");
      for (const edge of await p.locator("[data-relation]").all()) {
        await edge.click();
        assert.ok(
          (await p.locator("#relationDetail").textContent()).includes("미등록"),
        );
      }
      await p.locator("#relationFilter").selectOption("noe");
      assert.equal(await p.locator("[data-relation]:visible").count(), 2);
      await p.locator("[data-node=noe]").click();
      await p.locator("[data-open-character=noe]").click();
      assert.equal((await state()).view, "faculty");
      assert.equal((await state()).character, "noe");
    });
    await check("입학 허가서·열람증 생성 및 이름 이스케이프", async () => {
      await p.locator(".main-nav [data-view=documents]").click();
      for (const [type, title] of [
        ["admission", "입학 허가서"],
        ["reader", "기록보관소 열람증"],
      ]) {
        await p.locator("#visitorName").fill("<별빛 & 방문자>");
        await p.locator("#documentType").selectOption(type);
        await p.locator("#documentForm button[type=submit]").click();
        assert.equal(
          await p.locator(".document-name").textContent(),
          "<별빛 & 방문자>",
        );
        assert.equal(await p.locator(".parchment h3").textContent(), title);
        assert.equal(await p.locator(".document-name *").count(), 0);
      }
    });
    await check("열람증 PNG 실제 다운로드와 PNG 헤더", async () => {
      const event = p.waitForEvent("download");
      await p.locator("#downloadDocument").click();
      const download = await event;
      const target = path.join(out, "reader-pass.png");
      await download.saveAs(target);
      const bytes = fs.readFileSync(target);
      assert.ok(bytes.length > 10000);
      assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
      assert.equal(bytes.readUInt32BE(16), 1600);
      assert.equal(bytes.readUInt32BE(20), 2100);
    });
    await check("인쇄 버튼 호출·A4 인쇄 미디어 PDF", async () => {
      await p.evaluate(() => {
        window.print = () => (window.__printRequested = true);
      });
      await p.locator("#printDocument").click();
      assert.equal(await p.evaluate(() => window.__printRequested), true);
      await p.emulateMedia({ media: "print" });
      await p.pdf({
        path: path.join(out, "reader-pass-print.pdf"),
        format: "A4",
        printBackground: true,
      });
      assert.ok(
        fs.statSync(path.join(out, "reader-pass-print.pdf")).size > 1000,
      );
      await p.emulateMedia({ media: "screen" });
    });
    await check("숨겨진 룬과 교원 탐색 표식", async () => {
      await p.locator(".main-nav [data-view=faculty]").click();
      await p.locator("#hiddenRune").click();
      assert.ok(await p.locator("#hiddenRecordsDialog").isVisible());
      assert.ok(
        (await p.locator("#discoveredRecords").textContent()).includes(
          data.noe.koreanName,
        ),
      );
      await p.keyboard.press("Escape");
      assert.equal(
        await p.locator("#hiddenRecordsDialog").evaluate((e) => e.open),
        false,
      );
    });
    await check("초상화 확대 및 Escape 닫기", async () => {
      await p.locator("#portraitZoom").click();
      assert.ok(await p.locator("#portraitDialog").isVisible());
      assert.ok(
        await p.locator("#zoomImage").evaluate((i) => i.naturalWidth > 0),
      );
      await p.keyboard.press("Escape");
      assert.equal(
        await p.locator("#portraitDialog").evaluate((d) => d.open),
        false,
      );
    });
    await check("선택형 개인 초상화 저장·기본 복구", async () => {
      await p.locator("#portraitSettings").click();
      await p
        .locator("#portraitFile")
        .setInputFiles(
          path.join(root, "assets/icons/../images/archive-library.webp"),
        );
      await p.waitForFunction(() =>
        document.querySelector("#portrait").src.startsWith("data:"),
      );
      assert.equal(await p.locator("#customPortraitEnabled").isChecked(), true);
      await p.locator("#resetPortrait").click();
      assert.equal(
        await p.locator("#portrait").evaluate((i) => i.src.startsWith("data:")),
        false,
      );
      await p.keyboard.press("Escape");
    });
    await check("오디오 옵트인·BGM·음량·음소거", async () => {
      await p.locator("#settingsButton").click();
      await p.locator("#soundEnabled").check();
      await p.waitForFunction(() => window.Aeterna.getState().audio.effects);
      assert.equal((await state()).audio.context, "running");
      await p.locator("#musicEnabled").check();
      await p.waitForFunction(() => window.Aeterna.getState().audio.music);
      await p.locator("#volume").fill("12");
      assert.equal(await p.locator("#volumeValue").textContent(), "12%");
      await p.locator("#soundEnabled").uncheck();
      await p.locator("#musicEnabled").uncheck();
      await p.waitForFunction(
        () => window.Aeterna.getState().audio.context === "suspended",
      );
      await p.keyboard.press("Escape");
    });
    await check("시각 효과 설정·OS 동작 줄이기·탭 키보드", async () => {
      await p.locator("#settingsButton").click();
      await p.locator("#motionEnabled").uncheck();
      assert.equal((await state()).motion, false);
      await p.locator("#motionEnabled").check();
      assert.equal((await state()).motion, true);
      await p.keyboard.press("Escape");
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.waitForFunction(() => !window.Aeterna.getState().motion);
      assert.equal((await state()).motion, false);
      await p.emulateMedia({ reducedMotion: "no-preference" });
      await p.waitForFunction(() => window.Aeterna.getState().motion);
      await clickTab(0);
      await p.locator('[data-tab="0"]').focus();
      await p.keyboard.press("ArrowRight");
      assert.equal((await state()).tab, 1);
      await p.keyboard.press("End");
      assert.equal((await state()).tab, 3);
      await p.keyboard.press("Home");
      assert.equal((await state()).tab, 0);
    });
    await check(
      "시각 환경·인트로 생략 설정 재방문 유지 / 오디오는 다시 무음",
      async () => {
        await p.locator("#closeBook").click();
        await p.locator("#skipNext").check();
        await p.locator("#skipIntro").click();
        await p.reload();
        await p.waitForFunction(() => window.Aeterna);
        assert.equal(
          await p.locator("#archive").evaluate((e) => e.inert),
          false,
        );
        assert.equal((await state()).audio.context, "uninitialized");
      },
    );
    for (const [w, h] of [
      [1920, 1080],
      [1440, 900],
      [768, 1024],
      [390, 844],
      [360, 800],
    ]) {
      await check(
        `${w}×${h} 레이아웃·가로 스크롤·모바일 주요 조작`,
        async () => {
          await p.setViewportSize({ width: w, height: h });
          await p.locator(".main-nav [data-view=faculty]").click();
          await choose("noe");
          await clickTab(0);
          await p.evaluate(() => scrollTo(0, 0));
          await p.waitForTimeout(850);
          assert.equal(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          );
          await p.screenshot({
            path: path.join(out, `archive-${w}.png`),
            fullPage: true,
          });
          await p.screenshot({ path: path.join(out, `viewport-${w}.png`) });
          await p.locator(".main-nav [data-view=relationships]").click();
          await p.locator("[data-node=eris]").click();
          assert.ok(
            (await p.locator("#relationDetail").textContent()).includes(
              data.eris.koreanName,
            ),
          );
          assert.equal(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          );
          if (w === 390) await p.evaluate(() => scrollTo(0, 0));
          if (w === 390)
            await p.screenshot({
              path: path.join(out, "relationships-mobile.png"),
              fullPage: true,
            });
          await p.locator(".main-nav [data-view=documents]").click();
          assert.equal(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          );
          if (w === 1440) await p.evaluate(() => scrollTo(0, 0));
          if (w === 1440)
            await p.screenshot({
              path: path.join(out, "documents-desktop.png"),
              fullPage: true,
            });
          await p.locator(".main-nav [data-view=faculty]").click();
          await choose("eris");
          await clickTab(1);
          await p.locator("#simSolar").evaluate((el) => {
            el.value = 99;
            el.dispatchEvent(new Event("input", { bubbles: true }));
          });
          await p.locator("#simSolar").focus();
          await p.keyboard.press("ArrowLeft");
          assert.equal((await state()).simulation.solar, 98);
          await p.locator("#simSolar").evaluate((el) => {
            el.value = 99;
            el.dispatchEvent(new Event("input", { bubbles: true }));
          });
        },
      );
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    for (const id of ["noe", "luciano", "eris"]) {
      await choose(id);
      await clickTab(1);
      await p.locator("#profile").scrollIntoViewIfNeeded();
      await p.waitForTimeout(800);
      await p.screenshot({
        path: path.join(out, `simulator-${id}.png`),
        fullPage: true,
      });
    }
    await check(
      "모바일 터치: 마도서·캐릭터·아티팩트·조제·조율·관계도",
      async () => {
        const touch = await browser.newContext({
          viewport: { width: 390, height: 844 },
          hasTouch: true,
          isMobile: true,
        });
        await touch.route("https://mirorun.github.io/Aterna/*.png", (route) =>
          route.fulfill({
            path: path.join(
              root,
              new URL(route.request().url()).pathname.split("/").at(-1),
            ),
            contentType: "image/png",
          }),
        );
        const page = await touch.newPage();
        await page.goto(url);
        await page.locator("#openBook").tap();
        await page.waitForTimeout(2400);
        assert.equal(
          await page.locator("#archive").evaluate((el) => el.inert),
          false,
        );
        await page.locator(".main-nav [data-view=faculty]").tap();
        await page.locator("[data-character-id=luciano]").tap();
        await page.locator("#relicWidget [data-action=monocle]").first().tap();
        assert.equal(
          await page.evaluate(
            () => window.Aeterna.getState().simulation.bearing,
          ),
          1,
        );
        await page.locator('[data-tab="1"]').tap();
        await page.locator('[data-action=potion][data-index="1"]').tap();
        await page.locator("[data-action=mix]").tap();
        assert.equal(
          await page.evaluate(() => window.Aeterna.getState().simulation.mixed),
          true,
        );
        await page.locator("[data-character-id=eris]").tap();
        await page.locator('[data-tab="1"]').tap();
        const range = page.locator("#simSolar");
        await range.scrollIntoViewIfNeeded();
        const box = await range.boundingBox();
        await page.touchscreen.tap(
          box.x + box.width * 0.85,
          box.y + box.height / 2,
        );
        assert.ok(
          await page.evaluate(
            () => window.Aeterna.getState().simulation.solar > 80,
          ),
        );
        await page.locator(".main-nav [data-view=relationships]").tap();
        await page.locator("[data-node=noe]").tap();
        assert.ok(
          (await page.locator("#relationDetail").textContent()).includes(
            data.noe.koreanName,
          ),
        );
        await page.locator('[data-relation="noe-luciano"]').tap();
        assert.ok(
          (await page.locator("#relationDetail").textContent()).includes(
            "방어 마법술",
          ),
        );
        await touch.close();
      },
    );
    await check("로컬 에셋 HTTP 오류·실행 콘솔 오류 없음", async () => {
      assert.deepEqual(errors, []);
      assert.deepEqual(networkErrors, []);
    });
    await check("공식 이미지 실패 시 로컬 원본 fallback", async () => {
      const offline = await browser.newContext({
        viewport: { width: 390, height: 844 },
      });
      await offline.route("https://mirorun.github.io/Aterna/*.png", (r) =>
        r.abort("failed"),
      );
      const page = await offline.newPage();
      const pageErrors = [];
      page.on("pageerror", (e) => pageErrors.push(e.message));
      await page.goto(url);
      await page.locator("#skipIntro").click();
      await page.locator(".main-nav [data-view=faculty]").click();
      await page.waitForFunction(() => {
        const i = document.querySelector("#portrait");
        return (
          i.src.includes("/Aterna/noe.png") &&
          i.naturalWidth > 0 &&
          new URL(i.src).hostname === "127.0.0.1"
        );
      });
      assert.deepEqual(pageErrors, []);
      await offline.close();
    });
    await check("루트 경로와 /Aterna/ 경로 모두 상대 모듈 실행", async () => {
      const page = await context.newPage();
      await page.goto(url.replace("/Aterna/", "/")+"#faculty/noe");
      await page.waitForFunction(() => window.Aeterna);
      assert.equal(
        await page.locator("#koreanName").textContent(),
        data.noe.koreanName,
      );
      await page.close();
    });
    await context.close();
  } finally {
    if (browser) await browser.close();
    await new Promise((r) => server.close(r));
    const summary = {
      date: new Date().toISOString(),
      browser: "Chrome via Playwright",
      imageStrategy:
        "All images served from project-local originals; no external image request required",
      passed: results.filter((r) => r.status === "pass").length,
      failed: results.filter((r) => r.status === "fail").length,
      results,
      errors,
      networkErrors,
    };
    fs.writeFileSync(
      path.join(out, "test-results.json"),
      JSON.stringify(summary, null, 2),
    );
    console.log(
      JSON.stringify({ passed: summary.passed, failed: summary.failed }),
    );
    if (summary.failed) process.exitCode = 1;
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
