import { characters, catalog, categories } from "./record-data.js";
import {
  $,
  $$,
  escapeHTML as e,
  storage,
  toast,
  openDialog,
  initDialogs,
  setPortrait,
  bindPortraits,
} from "./utils.js";
import { houses, houseById } from "./houses.js";
import { confidentialRecords } from "./confidential.js";
import { ArchiveAudio } from "./audio.js";
import { ArchiveEffects } from "./animations.js";
import { Particles } from "./particles.js";
import { Simulators } from "./simulators.js";
import { Dialogues } from "./dialogues.js";
import { initRelationships } from "./relationships.js";
import { initDocuments } from "./documents.js";
const ids = Object.keys(characters),
  audio = new ArchiveAudio(),
  effects = new ArchiveEffects(audio),
  particles = new Particles($("#particles"), effects),
  simulators = new Simulators({ audio, particles }),
  dialogues = new Dialogues();
let currentId = ids[0],
  tabIndex = 0,
  unlocked = false,
  currentView = "archive",
  grade = "all",
  selectedHouse = "all",
  studentUnlocked = new Set(),
  deepUnlocked = new Set(),
  type = "all",
  affiliation = "all",
  query = "",
  customPortrait = storage.get("aeterna_custom_portrait", "off") === "on";
const symbols = { ward: "⬡", feather: "❧", sun: "☼", star: "✧" };
const mark = m => symbols[m.symbol] || m.symbol || "✧";
const isStudent = id => meta(id).type === "student";
let explored = {};
try {
  explored = JSON.parse(storage.get("aeterna_exploration", "{}")) || {};
} catch {}
const readTabs = {};
// 설정이 제공되지 않은 추가 인물과 사건은 비어 있는 확장 슬롯으로 남깁니다.
export const hiddenRecords = [
  { id: "margin-rune", kind: "interface", lore: null },
  { id: "future-dark-record", kind: "placeholder", lore: null, enabled: false },
];
initDialogs();
function meta(id) {
  return {
    symbol: "ward",
    color: "#7bbbc8",
    secondary: "#729c99",
    motif: "hexagon",
    image: id + ".png",
    type: "other",
    affiliation: "미등록",
    ...catalog[id],
    id,
  };
}
function renderFilters(){
$("#typeFilter").innerHTML = categories
  .map(
    (c) =>
      `<option value="${e(c.id)}">${e(c.label)}${c.id !== "all" && !ids.some((id) => meta(id).type === c.id) ? " · 미등록" : ""}</option>`,
  )
  .join("");
$("#affiliationFilter").innerHTML =
  '<option value="all">전체 소속</option>' +
  [...new Set(ids.filter(id=>meta(id).type===(currentView==="students"?"student":"faculty")).map((id) => meta(id).affiliation))]
    .map((a) => `<option value="${e(a)}">${e(a)}</option>`)
    .join("");
$("#typeFilter").value = type;
$("#affiliationFilter").value = affiliation;
$("#gradeFilter").innerHTML='<option value="all">전체 학년</option>'+[...new Set(ids.filter(id=>isStudent(id)).map(id=>characters[id].grade?.match(/^\d+/)?.[0]).filter(Boolean))].sort((a,b)=>a-b).map(g=>'<option value="'+e(g)+'">'+e(g)+'학년</option>').join("");
$("#gradeFilter").value = grade;
$("#characterSearch").value = query;
}
function filteredIds() {
  const q = query
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
  return ids.filter((id) => {
    const c = characters[id],
      m = meta(id);
    return (
      m.type === (currentView === "students" ? "student" : "faculty") &&
      (currentView !== "students" || (selectedHouse === "all" || m.house === selectedHouse)) &&
      (grade === "all" || c.grade?.startsWith(grade)) &&
      (type === "all" || type === m.type) &&
      (affiliation === "all" || affiliation === m.affiliation) &&
      (!q ||
        (c.koreanName + " " + c.englishName)
          .normalize("NFD")
          .replace(/\p{Diacritic}/gu, "")
          .toLocaleLowerCase()
          .includes(q))
    );
  });
}
function renderCards() {
  const list = filteredIds();
  $("#characterCards").innerHTML = list
    .map((id) => {
      const c = characters[id],
        m = meta(id);
      return `<button class="character-card" data-character-id="${e(id)}" style="--card-accent:${m.color}" aria-pressed="${id === currentId}" aria-label="${e(c.koreanName)} · ${e(m.subject || m.affiliation)} 기록 선택"><img class="card-thumb" data-portrait="${e(id)}" alt="" width="68" height="78"><span class="card-information"><span class="eyebrow">${e(c.englishName)}</span><strong>${e(c.koreanName)}</strong><small>${e(m.subject || m.affiliation)}</small></span><span class="card-symbol" aria-hidden="true">${m.house ? `<img class="mini-crest" src="./${houseById[m.house].image}" alt="${e(houseById[m.house].name)}">` : mark(m)}</span><span class="selected-mark" aria-hidden="true" ${id === currentId ? "" : "hidden"}>✧</span></button>`;
    })
    .join("");
  bindPortraits($("#characterCards"), characters, catalog);
  $("#recordCount").textContent = list.length + " RECORDS";
  $("#emptyCatalog").hidden = list.length > 0;
  $("#profile").hidden = list.length === 0;
  if (!list.length) $("#clearanceButton").hidden = true;
  if (list.length && !list.includes(currentId)) selectCharacter(list[0], false);
  if (list.length) syncClearance();
}
function updateCardSelection() {
  $$("[data-character-id]").forEach((b) => {
    const active = b.dataset.characterId === currentId;
    b.setAttribute("aria-pressed", active);
    $(".selected-mark", b).hidden = !active;
  });
}
function updatePortrait() {
  const c = characters[currentId];
  setPortrait($("#portrait"), meta(currentId), c.koreanName, {
    personal: customPortrait,
  });
  $("#customPortraitEnabled").checked = customPortrait;
  $(".portrait-tools>span").textContent =
    customPortrait && storage.get("aeterna_fixed_portrait_v2_" + currentId)
      ? "개인 초상화 적용 중"
      : "공식 초상화";
}
function selectCharacter(id, animate = true) {
  if (!characters[id]) return;
  currentId = id;
  tabIndex = 0;
  const c = characters[id],
    m = meta(id),
    root = document.documentElement;
  root.dataset.character = id;
  root.style.setProperty("--accent", m.color);
  root.style.setProperty("--accent-soft", m.color + "26");
  root.style.setProperty("--secondary", m.secondary);
  $("#englishName").textContent = c.englishName;
  $("#koreanName").textContent = c.koreanName;
  $("#subtitle").textContent = c.subtitle;
  $("#quote").textContent = c.quote;
  $("#quote").hidden = !c.quote;
  $("#profile").dataset.kind = m.type;
  $("#profile").setAttribute("aria-label", isStudent(id)?"선택된 학생 상세 기록":"선택된 교원 상세 기록");
  $("#dossierLabel").textContent = isStudent(id)?"AETERNA · STUDENT DOSSIER":"AETERNA · FACULTY DOSSIER";
  syncClearance();
  $("#portraitSubject").textContent = m.subject || m.affiliation;
  $("#portraitMark").innerHTML = m.house ? `<img class="profile-crest" src="./${houseById[m.house].image}" alt="${e(houseById[m.house].name)}">` : e(mark(m));
  $("#specs").innerHTML = c.specs
    .map((s) => `<div><dt>${e(s.label)}</dt><dd>${e(s.value)}</dd></div>`)
    .join("");
  updatePortrait();
  updateCardSelection();
  $("#relicWidget").hidden = !m.relic;
  simulators.renderRelic(m.relic);
  renderTabs();
  renderDetail();
  particles.setTheme(m);
  if (animate) {
    effects.transition(m.motif);
    audio.play("select");
  }
  updateHash();
}
function renderTabs() {
  const c = characters[currentId];
  $("#detailTabs").innerHTML = c.subTabs
    .map(
      (t, i) =>
        `<button role="tab" id="detailTab-${i}" aria-controls="detailContent" aria-selected="${tabIndex === i}" tabindex="${tabIndex === i ? 0 : -1}" data-tab="${i}">${e(t)}</button>`,
    )
    .join("");
  $("#detailContent").setAttribute("aria-labelledby", "detailTab-" + tabIndex);
}
function syncClearance(){
 const c=characters[currentId], student=isStudent(currentId), open=student?studentUnlocked.has(currentId):unlocked;
 $("#clearanceButton").hidden = !["faculty","students"].includes(currentView) || !!c.pending || (student&&!c.secretId) || $("#profile").hidden;
 $("#clearanceButton").setAttribute("aria-pressed",open);
 $("#clearanceLabel").textContent=open?"심층 기밀 해제됨":student?"공식 학생 기록":"공식 교원 기록";
 $("#clearanceButton small").textContent=open?"다시 봉인":"봉인 해제";
 $("#recordStamp").textContent=open?"심층 기밀 기록":student?"학생 기록":"교원 기록";
 document.body.classList.toggle("confidential", open && ["faculty","students"].includes(currentView));
}
function paragraphs(text){return String(text||"").split(/\n\n+/).filter(Boolean).map(p=>'<p>'+e(p).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')+'</p>').join("")}
function studentDetail(c){
 const labels=["특징","실력 및 학습 태도","과거사","성격"], keys=["features","learning","past","personality"];
 if(tabIndex<4) return `<section class="record-section student-prose"><h3>${labels[tabIndex]}</h3>${paragraphs(c.sections[keys[tabIndex]])}${tabIndex===2&&c.secretId?'<button class="outline-button" data-student-secret>별도 봉인 기록 열람</button>':''}</section>`;
 if(tabIndex===4)return `<section class="record-section"><h3>대사 아카이브</h3>${[c.quote,...c.lines].map(t=>`<div class="dialogue-entry"><span aria-hidden="true">${e(c.symbol)}</span><p>${e(t)}</p></div>`).join("")}</section>`;
 if(c.secretId&&tabIndex===5){
   if(!studentUnlocked.has(c.id))return lockedRecord(true);
   const rec=confidentialRecords[c.secretId],deep=c.deepSecretId&&confidentialRecords[c.deepSecretId];
   const isDeep=deepUnlocked.has(c.id);
   return `<section class="secret-record record-section student-prose"><p class="eyebrow">CONFIDENTIAL · AETERNA</p><h3>${e(rec.title)}</h3>${paragraphs(rec.text)}<button class="outline-button" data-unlock>다시 봉인</button></section>`+
    (deep?(isDeep?`<section class="secret-record record-section student-prose deep-record" id="deepRecord"><p class="eyebrow">ARCANUM · RESTRICTED RECORD</p><h3>${e(deep.title)}</h3>${deep.sections.map(ch=>`<div class="deep-chapter"><h4>${e(ch.title)}</h4>${paragraphs(ch.text)}</div>`).join("")}<button class="outline-button" data-deep-unlock>기밀 과거사 다시 봉인</button></section>`:`<section class="locked-record deep-record" id="deepRecord"><span class="wax-seal" aria-hidden="true">✧</span><h3>열람 기밀 과거사 · 이중 봉인</h3><div class="redacted" aria-hidden="true"><i></i><i></i><i></i></div><p>사건의 세부 경위가 별도의 봉인 아래 보관되어 있습니다.</p><button class="outline-button" data-deep-unlock>기밀 과거사 봉인 해제</button></section>`):"");
 }
 return '<section class="record-section"><h3>교수진 관찰 및 인물 관계</h3><p>아직 별도로 등록된 관찰 일지 또는 확인된 인물 관계가 없습니다.</p><button class="outline-button" data-view="relationships">전체 인물 관계도 열람</button></section>';
}
function lockedRecord(student=false) {
  return `<section class="locked-record"><span class="wax-seal" aria-hidden="true">A</span><h3>심층 기밀 기록 · 봉인됨</h3><div class="redacted" aria-hidden="true"><i></i><i></i><i></i></div><p>${student?"해당 학생의 심층 기록은 별도 봉인되어 있습니다.":"교원의 사적인 속마음과 이면 기록은 기밀 등급으로 봉인되어 있습니다."}</p><button data-unlock class="outline-button">심층 기밀 봉인 해제하기</button></section>`;
}
function renderDetail() {
  const c = characters[currentId],
    m = meta(currentId),
    container = $("#detailContent");
  let content = "";
  if (isStudent(currentId)) content=studentDetail(c);
  else if (c.pending) content='<section class="record-section pending-record"><span class="wax-seal" aria-hidden="true">✧</span><h3>기록 편찬 중</h3><p>이름과 공식 초상화가 등록되었습니다. 담당 과목, 성격 및 경력 등은 아직 보관소에 등록되지 않았습니다.</p></section>';
  else if (tabIndex === 0) {
    content = `<section class="record-section"><h3>교원 기록 요약</h3><p>${e(c.overview.summary)}</p></section><section class="record-section"><h3>경력과 업적</h3><ul class="career-list">${c.careers.map((t) => `<li>${e(t)}</li>`).join("")}</ul></section><section class="record-section"><h3>마법 역량 및 수업 지표</h3>${c.overview.stats.map((s) => `<div class="stat-row"><div class="stat-header"><span>${e(s.name)}</span><span>${s.value} / 100</span></div><div class="stat-track" role="meter" aria-label="${e(s.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.value}"><span style="width:${s.value}%"></span></div><div class="stat-note">${e(s.note)}</div></div>`).join("")}</section><section class="record-section"><h3>수업 관련 기록</h3>${c.overview.classEval.map((v) => `<div class="class-entry"><h4>${e(v.title)}</h4><p>${e(v.detail)}</p></div>`).join("")}</section>${unlocked ? `<section class="secret-record record-section reveal"><h3>심층 학적 코멘트</h3><p>${e(c.overview.secretNote)}</p></section>` : lockedRecord()}`;
  } else if (tabIndex === 1) {
    content = simulators.render(m.simulator);
  } else if (tabIndex === 2) {
    content = `<section class="record-section"><h3>대외적 성격 및 화법 특징</h3><ul class="trait-list">${c.personality.publicTraits.map((t) => `<li>${e(t)}</li>`).join("")}</ul></section>${unlocked ? `<section class="secret-record record-section reveal"><h3>심층 기밀 · 숨겨진 본심과 이면</h3><ul class="trait-list">${c.personality.confidentialTraits.map((t, i) => `<li style="--i:${i}">${e(t)}</li>`).join("")}</ul></section>` : lockedRecord()}${m.features?.includes("assistant") ? simulators.assistant() : ""}`;
  } else if (tabIndex === 3) {
    content = dialogues.render(c);
  }
  container.innerHTML = content;
  container.classList.remove("reveal");
  void container.offsetWidth;
  container.classList.add("reveal");
  bindPortraits(container, characters, catalog);
  simulators.updateSolar();
  readTabs[currentId] ??= new Set();
  readTabs[currentId].add(tabIndex);
  if (!c.pending && readTabs[currentId].size >= c.subTabs.length)
    discover(
      "read-" + currentId,
      c.koreanName + "의 모든 상세 기록을 대조했습니다.",
    );
  updateDiscoveries();
}
function setTab(index, { focus = false } = {}) {
  const max = characters[currentId].subTabs.length;
  if (index < 0 || index >= max) return;
  tabIndex = index;
  $$("[data-tab]").forEach((b) => {
    const active = Number(b.dataset.tab) === index;
    b.setAttribute("aria-selected", active);
    b.tabIndex = active ? 0 : -1;
  });
  $("#detailContent").setAttribute("aria-labelledby", "detailTab-" + index);
  renderDetail();
  audio.play(isStudent(currentId)&&characters[currentId].subTabs[index]==="심층 기밀"&&!studentUnlocked.has(currentId)?"denied":"page");
  if (focus) {
    const tab = $(`[data-tab="${index}"]`);
    tab.focus({ preventScroll: true });
    tab.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: effects.enabled ? "smooth" : "instant",
    });
  }
}
function toggleClearance() {
  if (isStudent(currentId)){
   const c=characters[currentId]; if(!c.secretId)return;
   if(studentUnlocked.has(currentId)){studentUnlocked.delete(currentId);deepUnlocked.delete(currentId);}else studentUnlocked.add(currentId);
   syncClearance(); if(studentUnlocked.has(currentId))setTab(c.subTabs.indexOf("심층 기밀"));else renderDetail();
   audio.play("seal"); particles.burst(13); return;
  }
  if(characters[currentId].pending)return;
  unlocked = !unlocked;
  document.body.classList.toggle("confidential", unlocked);
  $("#clearanceLabel").textContent = unlocked
    ? "심층 기밀 해제됨"
    : "공식 교원 기록";
  $("#clearanceButton small").textContent = unlocked
    ? "다시 봉인"
    : "봉인 해제";
  $("#recordStamp").textContent = unlocked ? "심층 기밀 기록" : "교원 기록";
  $("#clearanceButton").setAttribute("aria-pressed", unlocked);
  $("#clearanceButton").classList.remove("seal-breaking");
  void $("#clearanceButton").offsetWidth;
  $("#clearanceButton").classList.add("seal-breaking");
  renderDetail();
  audio.play("seal");
  particles.burst(20);
  toast(
    unlocked
      ? "교원 심층 기밀 및 이면 기록이 해제되었습니다."
      : "공식 교원 열람 등급으로 복귀했습니다.",
  );
}
function resetFilters(){
 type=affiliation=grade=selectedHouse="all";query=""; renderFilters();
}
function renderHouses() {
 $("#houseCards").innerHTML=houses.map(h=>`<button class="house-card" data-house="${h.id}" aria-pressed="${selectedHouse===h.id}" style="--house-main:${h.main};--house-dark:${h.dark};--house-accent:${h.accent}"><img src="./${h.image}" alt="${e(h.name)} 문장"><span class="house-latin">${e(h.latin)}</span><strong>${e(h.name)}</strong><small>${e(h.values)}</small></button>`).join("");
 const h=houseById[selectedHouse];
 $("#allHouses").hidden=!h;
 $("#houseDetail").hidden=!h;
 if(h){$("#houseDetail").style.setProperty("--house-color",h.accent);$("#houseDetail").innerHTML=`<img src="./${h.image}" alt=""><div><p class="eyebrow">${e(h.latin)} · ${e(h.animal)}</p><h2>${e(h.name)}</h2><p>${e(h.description)}</p></div>`;}
}
function switchView(view, {id, house, navigating=true}={}) {
 if (!["archive","faculty","students","relationships","documents"].includes(view)) return;
 const changed=currentView!==view;
 currentView=view;
 const record=["faculty","students"].includes(view);
 $("#archiveView").hidden=view!=="archive";
 $("#facultyView").hidden=!record;
 for(const v of ["relationships","documents"]) $("#"+v+"View").hidden=v!==view;
 $("#houseSection").hidden=view!=="students";
 $("#gradeFilterWrap").hidden=view!=="students";
 $("#typeFilter").parentElement.hidden=view==="students";
 $("#affiliationFilter").parentElement.hidden=view==="students";
 $("#archiveTitle").textContent=({archive:"Archivum Aeternae",faculty:"Codex Magistrorum",students:"Codex Discipulorum",relationships:"Constellatio",documents:"Litterae Aeternae"})[view];
 $(".archive-subtitle").textContent=({archive:"에테르나 마법학교 통합 기록보관소",faculty:"교원 기록부",students:"학생 기록부 · 네 기숙사의 학적 기록",relationships:"인물 관계도",documents:"입학 허가서 및 열람증"})[view];
 document.body.dataset.archiveView=view;
 if (changed && navigating) {$("#toast").classList.remove("visible");window.scrollTo(0,0);audio.play("open");}
 if(record){
   if(changed || id&&characters[id] || house)resetFilters();
   if(house&&houseById[house])selectedHouse=house;
   renderFilters();renderHouses();renderCards();
   if(id&&characters[id]&&meta(id).type===(view==="students"?"student":"faculty")&&filteredIds().includes(id))selectCharacter(id,false);
   else if(filteredIds().length)selectCharacter(filteredIds().includes(currentId)?currentId:filteredIds()[0],false);
 }
 $$( ".main-nav [data-view]").forEach(b=>{if(b.dataset.view===view)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
 syncClearance(); updateHash();
}
function updateHash(){
 const hash=currentView==="faculty"?"faculty/"+currentId:currentView==="students"?(filteredIds().length?"students/"+currentId:(selectedHouse==="all"?"students":"students/house/"+selectedHouse)):currentView;
 history.replaceState(null,"","#"+hash);
}
function discover(key, message) {
  if (explored[key]) return;
  explored[key] = true;
  storage.set("aeterna_exploration", JSON.stringify(explored));
  toast("숨겨진 열람 표식 발견 · " + message);
  audio.play("discover");
  particles.burst();
}
function updateDiscoveries() {
  $("#discoveryCount").textContent =
    "발견한 표식 " +
    Object.keys(explored).filter((k) => k === "rune" || k.startsWith("read-"))
      .length +
    " / " +
    (ids.filter(id=>!characters[id].pending).length + 1);
}
function showHiddenRecord() {
  discover("rune", "여백의 룬이 응답했습니다.");
  updateDiscoveries();
  let dialog = $("#hiddenRecordsDialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "hiddenRecordsDialog";
    dialog.setAttribute("aria-label", "숨겨진 기록의 여백");
    dialog.className = "ornate-dialog";
    dialog.innerHTML =
      '<button class="dialog-close" aria-label="숨겨진 기록 닫기">×</button><p class="eyebrow">MARGINALIA · DISCOVERED</p><h2>기록의 여백</h2><p>여백의 룬과 각 인물의 상세 탭에서 열람 표식을 발견할 수 있습니다.</p><div id="discoveredRecords"></div><p class="source-note">추가 사건 및 금기 마법 기록: 미등록.</p>';
    document.body.append(dialog);
    dialog.querySelector("button").onclick = () => dialog.close();
    dialog.addEventListener("close", () =>
      document.body.classList.remove("dialog-open"),
    );
  }
  $("#discoveredRecords").innerHTML =
    ids
      .filter((id) => explored["read-" + id])
      .map(
        (id) =>
          `<div class="dialogue-entry"><small>${e(characters[id].koreanName)} · 기록 대조 완료</small><p>${e(characters[id].quote)}</p></div>`,
      )
      .join("") ||
    '<p class="muted">아직 대조가 완료된 기록이 없습니다.</p>';
  openDialog(dialog);
}

$("#houseCards").addEventListener("click",ev=>{
 const b=ev.target.closest("[data-house]");if(!b)return;
 selectedHouse=b.dataset.house; grade=affiliation="all";query="";renderFilters();renderHouses();renderCards();syncClearance();updateHash();audio.play("cast");
});
$("#allHouses").addEventListener("click",()=>{resetFilters();renderHouses();renderCards();syncClearance();updateHash();audio.play("page");});
$("#gradeFilter").addEventListener("change",ev=>{grade=ev.target.value;renderCards();syncClearance();updateHash();});
$("#characterCards").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-character-id]");
  if (b) {selectCharacter(b.dataset.characterId); if(innerWidth<650)$("#profile").scrollIntoView({behavior:effects.enabled?"smooth":"instant",block:"start"});}
});
$("#typeFilter").addEventListener("change", (ev) => {
  type = ev.target.value;
  renderCards();
});
$("#affiliationFilter").addEventListener("change", (ev) => {
  affiliation = ev.target.value;
  renderCards();
});
$("#characterSearch").addEventListener("input", (ev) => {
  query = ev.target.value.trim();
  renderCards();
});
$("#resetFilters").addEventListener("click", () => {
  resetFilters();renderHouses();renderCards();syncClearance();updateHash();
});
$("#detailTabs").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-tab]");
  if (b) setTab(Number(b.dataset.tab));
});
$("#detailTabs").addEventListener("keydown", (ev) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) return;
  ev.preventDefault();
  const n = characters[currentId].subTabs.length;
  setTab(
    ev.key === "Home"
      ? 0
      : ev.key === "End"
        ? n - 1
        : (tabIndex + (ev.key === "ArrowRight" ? 1 : -1) + n) % n,
    { focus: true },
  );
});
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-action]");
  if (b) {
    const action = b.dataset.action,
      index = Number(b.dataset.index),
      wasRelic = $("#relicWidget").contains(b);
    if (simulators.handleAction(action, index)) {
      if (wasRelic) {
        simulators.renderRelic(meta(currentId).relic);
        $("#relicWidget").classList.remove("pulse");
        void $("#relicWidget").offsetWidth;
        $("#relicWidget").classList.add("pulse");
        $('[data-action="' + action + '"]', $("#relicWidget"))?.focus({
          preventScroll: true,
        });
        if (action === "ward")
          $("#portraitZoom").style.boxShadow =
            "0 0 40px " +
            ["#38bdf840", "#fbbf2440", "#f43f5e40"][simulators.state.guardian];
      } else {
        renderDetail();
        $('#detailContent [data-action="' + action + '"]')?.focus({
          preventScroll: true,
        });
      }
    }
  }
  if (ev.target.closest("[data-unlock]")) toggleClearance();
  if(ev.target.closest("[data-deep-unlock]")&&studentUnlocked.has(currentId)&&characters[currentId].deepSecretId){
    if(deepUnlocked.has(currentId))deepUnlocked.delete(currentId);else deepUnlocked.add(currentId);
    renderDetail();audio.play("seal");particles.burst(13);
    $("#deepRecord")?.scrollIntoView({behavior:effects.enabled?"smooth":"instant",block:"start"});
    $("[data-deep-unlock]")?.focus({preventScroll:true});
  }
  if (ev.target.closest("[data-student-secret]")) setTab(characters[currentId].subTabs.indexOf("심층 기밀"));
  const choice = ev.target.closest("[data-dialogue]");
  if (choice) {
    dialogues.choose(
      characters[currentId],
      Number(choice.dataset.dialogue),
      $("#detailContent"),
    );
    audio.play("page");
  }
  const view = ev.target.closest("button[data-view]");
  if (view) switchView(view.dataset.view);
});
let lastSolarSound = 0;
const savedFx=Number(storage.get("aeterna_sfx_volume",35)),savedMusic=Number(storage.get("aeterna_music_volume",30));
$("#volume").value=String(savedFx);$("#volumeValue").textContent=savedFx+"%";audio.setVolume(savedFx/100);
$("#musicVolume").value=String(savedMusic);$("#musicVolumeValue").textContent=savedMusic+"%";audio.setMusicVolume(savedMusic/100);
document.addEventListener("input", (ev) => {
  if (ev.target.matches("[data-solar]")) {
    simulators.updateSolar(ev.target.value);
    if (performance.now() - lastSolarSound > 180) {
      audio.play("cast");
      lastSolarSound = performance.now();
    }
  }
});
$("#clearanceButton").addEventListener("click", toggleClearance);
$("#hiddenRune").addEventListener("click", showHiddenRecord);
$(".brand").addEventListener("click", (ev) => {
  ev.preventDefault();
  switchView("archive");
});
for (const id of ["settingsButton", "footerSettings"])
  $("#" + id).addEventListener("click", () => openDialog($("#settingsDialog")));
// BGM defaults on after the first visitor gesture; independent persistent switches.
let audioActivated=false;
$("#soundEnabled").checked=storage.get("aeterna_sfx_enabled","off")==="on";
$("#musicEnabled").checked=storage.get("aeterna_bgm_enabled","on")==="on";
function audioLabels(){
  const s=$("#soundEnabled").checked,m=$("#musicEnabled").checked;
  $("#introSound").textContent=s?"효과음 끄기":"효과음 켜기";$("#introSound").setAttribute("aria-pressed",s);
  $("#introMusic").textContent=m?"배경음악 끄기":"배경음악 켜기";$("#introMusic").setAttribute("aria-pressed",m);
  $("#audioIcon").textContent=audio.music?"♫":audio.effects?"♩":"♩";
  $("#settingsButton").setAttribute("aria-label","열람 환경 설정 · 배경음악 "+(m?"켜짐":"꺼짐")+" · 효과음 "+(s?"켜짐":"꺼짐"));
  $("#settingsButton").classList.toggle("audio-on",audio.effects||audio.music);
}
audioLabels();
async function updateAudio({save=true,feedback=true}={}){
  audioActivated=true;
  const s=$("#soundEnabled").checked,m=$("#musicEnabled").checked;
  if(save){storage.set("aeterna_sfx_enabled",s?"on":"off");storage.set("aeterna_bgm_enabled",m?"on":"off");}
  audioLabels();
  const ok=await audio.enable({effects:s,music:m});
  // Ignore obsolete completions when a control was toggled while loading.
  if(s!==$("#soundEnabled").checked||m!==$("#musicEnabled").checked)return;
  if(!ok){$("#soundEnabled").checked=$("#musicEnabled").checked=false;toast("오디오를 활성화하지 못했습니다.");}
  else if(m&&audio.musicError){$("#musicEnabled").checked=false;toast("배경음악을 불러오지 못했습니다. 다시 시도해 주세요.");}
  audioLabels();if(feedback)audio.play("select");
}
function activateFromGesture(ev){
  if(audioActivated||!ev.isTrusted||ev.target.closest?.("#introSound,#introMusic,#soundEnabled,#musicEnabled"))return;
  updateAudio({save:false,feedback:false});
}
document.addEventListener("click",activateFromGesture,true);
document.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" ")activateFromGesture(ev);},true);
$("#soundEnabled").addEventListener("change",()=>updateAudio());
$("#musicEnabled").addEventListener("change",()=>updateAudio());
$("#volume").addEventListener("input", (ev) => {
 audio.setVolume(Number(ev.target.value)/100);storage.set("aeterna_sfx_volume",ev.target.value);$("#volumeValue").textContent=ev.target.value+"%";
});
$("#musicVolume").addEventListener("input",ev=>{audio.setMusicVolume(Number(ev.target.value)/100);storage.set("aeterna_music_volume",ev.target.value);$("#musicVolumeValue").textContent=ev.target.value+"%";});
$("#introSound").addEventListener("click",()=>{$("#soundEnabled").checked=!$("#soundEnabled").checked;updateAudio();});
$("#introMusic").addEventListener("click",()=>{$("#musicEnabled").checked=!$("#musicEnabled").checked;updateAudio();});
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("close",()=>audio.play("close")));
$("#motionEnabled").addEventListener("change", (ev) =>
  effects.setMotion(ev.target.checked),
);
$("#portraitZoom").addEventListener("click", () => {
  $("#zoomImage").src = $("#portrait").currentSrc;
  $("#zoomImage").alt = characters[currentId].koreanName + " 전체 초상화";
  $("#zoomCaption").textContent =
    characters[currentId].koreanName + " · 초상화";
  openDialog($("#portraitDialog"));
});
$("#portraitSettings").addEventListener("click", () => {
  $("#portraitStatus").textContent = storage.get(
    "aeterna_fixed_portrait_v2_" + currentId,
  )
    ? "현재 캐릭터의 저장된 초상화가 있습니다."
    : "현재 캐릭터의 개인 초상화가 없습니다.";
  openDialog($("#customPortraitDialog"));
});
$("#customPortraitEnabled").addEventListener("change", (ev) => {
  customPortrait = ev.target.checked;
  storage.set("aeterna_custom_portrait", customPortrait ? "on" : "off");
  updatePortrait();
});
$("#portraitFile").addEventListener("change", async (ev) => {
  const file = ev.target.files[0],
    id = currentId;
  ev.target.value = "";
  if (!file) return;
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 4 * 1024 * 1024
  ) {
    $("#portraitStatus").textContent =
      "PNG, JPEG, WebP 형식의 4MB 이하 파일을 선택해 주세요.";
    return;
  }
  try {
    const result = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
    const img = new Image();
    img.src = result;
    await img.decode();
    if (!storage.set("aeterna_fixed_portrait_v2_" + id, result))
      throw new Error("quota");
    customPortrait = true;
    storage.set("aeterna_custom_portrait", "on");
    updatePortrait();
    $("#portraitStatus").textContent =
      "개인 초상화가 등록되었습니다.";
  } catch {
    $("#portraitStatus").textContent =
      "이미지를 읽거나 저장하지 못했습니다. 더 작은 파일을 선택해 주세요.";
  }
});
$("#resetPortrait").addEventListener("click", () => {
  storage.remove("aeterna_fixed_portrait_v2_" + currentId);
  updatePortrait();
  $("#portraitStatus").textContent =
    "공식 초상화로 복구했습니다.";
});
initRelationships($("#relationships"),characters,catalog,id=>{
 switchView(isStudent(id)?"students":"faculty",{id});
 $("#profile").scrollIntoView({behavior:effects.enabled?"smooth":"instant"});
});
initDocuments($("#documents"));
function fromHash(){
 const [v,id,house]=location.hash.slice(1).split("/");
 switchView(["archive","faculty","students","relationships","documents"].includes(v)?v:"archive",{id,house:id==="house"?house:null,navigating:false});
}
fromHash();updateDiscoveries();effects.initBook();
window.addEventListener("hashchange",fromHash);
// 개발용 검증에서 읽을 수 있는 제한된 상태. 개인정보나 외부 API를 사용하지 않습니다.
window.Aeterna = {
  getState: () => ({
    character: currentId,
    tab: tabIndex,
    view: currentView,
    unlocked,
    motion: effects.enabled,
    audio: {
      effects: audio.effects,
      music: audio.music,
      musicPlaying: !!audio.musicSource,
      musicDuration: audio.musicBuffer?.duration || 0,
      musicStartedAt: audio.musicStartedAt ?? null,
      context: audio.context?.state || "uninitialized",
    },
    simulation: { ...simulators.state },
  }),
};
