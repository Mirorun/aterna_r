import { $, $$, escapeHTML as e, toast } from "./utils.js";
import { states, sectors, spells, potions } from "./original-simulations.js";
export const solarMessage = (level) =>
  level >= 80
    ? "✦ 순수 광휘 개방: 광역 치유 및 천상의 환영 술식이 활성화됩니다."
    : level >= 45
      ? "✦ 온화한 평정: 학생들의 마음을 다독이는 따뜻한 빛방울이 피어납니다."
      : "✦ 내면 정적 상태: 태양의 낙인이 은은한 금빛으로 숨을 고릅니다.";
export class Simulators {
  constructor({ audio, particles }) {
    this.audio = audio;
    this.particles = particles;
    this.state = {
      guardian: 0,
      bearing: 0,
      solar: 72,
      spell: 0,
      reversed: false,
      potion: 0,
      mixed: false,
      assistant: false,
    };
    // 데이터의 simulator/relic 키로 선택합니다. 신규 기능은 레지스트리에 등록합니다.
    this.relics = {
      ward: () => this.wardRelic(),
      monocle: () => this.monocleRelic(),
      solar: () => this.solarRelic(),
    };
    this.views = {
      reverso: () => this.reverso(),
      alchemy: () => this.alchemy(),
      solar: () => this.solar(),
    };
  }
  renderRelic(type) {
    $("#relicWidget").innerHTML =
      this.relics[type]?.() ||
      '<p class="muted small">등록된 아티팩트가 없습니다.</p>';
    this.updateSolar();
  }
  render(type) {
    return (
      this.views[type]?.() ||
      '<div class="record-section"><h3>고유 마법</h3><p>등록된 고유 기능이 없습니다.</p></div>'
    );
  }
  wardRelic() {
    const st = states[this.state.guardian];
    return `<div class="relic-top"><span class="eyebrow">AETERNA WARD JEWEL</span><button data-action="ward" class="relic-action">경계 상태 전환</button></div><div class="relic-body"><button data-action="ward" class="relic-orb ward-orb" style="--state-color:${st.color}" aria-label="방어 보석: ${e(st.name)}. 다음 상태로 전환"></button><div><div class="relic-status" style="color:${st.color}" aria-live="polite">${e(st.name)}</div><div class="relic-description">${e(st.desc)}</div></div></div>`;
  }
  monocleRelic() {
    const sec = sectors[this.state.bearing];
    return `<div class="relic-top"><span class="eyebrow">OWLKIN DIMENSIONAL MONOCLE</span><button data-action="monocle" class="relic-action">차원 스캔 회전</button></div><div class="relic-body"><button data-action="monocle" class="relic-orb monocle-orb" style="--bearing:${this.state.bearing * 120}deg" aria-label="차원 모노클 회전">✧</button><div><div class="relic-status" aria-live="polite">${e(sec.dir)}</div><div class="relic-description">${e(sec.wind)}</div><div class="relic-description">${e(sec.advice)}</div></div></div>`;
  }
  solarRelic() {
    return `<div class="relic-top"><label class="eyebrow" for="relicSolar">SOLAR SEAL RESONANCE</label><output class="solar-value" for="relicSolar">${this.state.solar}%</output></div><input id="relicSolar" data-solar type="range" min="15" max="100" value="${this.state.solar}" class="solar-range" aria-label="태양의 낙인 공명 조절"><p class="relic-description solar-message">${solarMessage(this.state.solar)}</p>`;
  }
  reverso() {
    const sp = spells[this.state.spell];
    return `<section class="record-section"><p class="eyebrow">SIGNATURE ART · REVERSO ESSENTIA</p><h3>레베르소 - 에센티아</h3><p>찰나의 시간에 상대의 주문을 해석해 단순 반사가 아닌 <strong>주문의 개념 자체를 정반대로 뒤집어 구현</strong>하는 궁극의 방어 마법술입니다.</p><p class="source-note">오직 노에만 구현 가능 · 등록 술식 3종</p><div class="sim-selectors" aria-label="테스트할 적대 주문">${spells.map((s, i) => `<button class="sim-choice" data-action="spell" data-index="${i}" aria-pressed="${i === this.state.spell}">${e(s.incoming.split("(")[0])}</button>`).join("")}</div><div class="simulation-stage ${this.state.reversed ? "is-cast" : ""}"><div class="spell-circle" aria-hidden="true"><span>${this.state.reversed ? "◇" : "⬡"}</span></div><div class="sim-result" aria-live="polite"><span class="result-label">현재 포착된 술식</span><h4>${e(this.state.reversed ? sp.reversed : sp.incoming)}</h4><p class="sim-formula">${e(this.state.reversed ? sp.formula : "마법진을 발동해 개념 반전 술식을 실행하세요.")}</p><button class="gold-button" data-action="reverse">${this.state.reversed ? "다른 주문 테스트 초기화" : "Reverso Essentia 술식 반전 발동"}</button></div></div><div class="source-note">보석의 경계 상태도 함께 바꾸어 방어막 변화를 살펴보세요.</div></section>`;
  }
  alchemy() {
    const pt = potions[this.state.potion],
      colors = ["#8faec5", "#b2d9d8", "#ac8fcd"];
    return `<section class="record-section"><p class="eyebrow">SPECULUM VOLANS & ALCHEMY</p><h3>차원 비행술 & 실험실 비약 노트</h3><p>모노클로 차원의 결을 읽고 기후를 조율하는 고유 비행술 <strong>스페쿨룸 볼란스</strong>와 루치아노가 직접 개발 중인 마법약 레시피입니다.</p><div class="sim-selectors" aria-label="비약과 비행 술식 선택">${potions.map((p, i) => `<button class="sim-choice" data-action="potion" data-index="${i}" aria-pressed="${this.state.potion === i}">${e(p.name)}</button>`).join("")}</div><div class="simulation-stage ${this.state.mixed ? "is-cast" : ""}"><div aria-hidden="true">${this.state.potion === 2 ? '<div class="spell-circle"><span>❧</span></div>' : `<div class="flask" style="--potion-color:${this.state.mixed ? colors[this.state.potion] : "#334051"}"></div>`}</div><div class="sim-result"><h4>${e(pt.name)}</h4><span class="result-label">배합 및 조건</span><p>${e(pt.ingredients)}</p><button class="gold-button" data-action="mix">${this.state.mixed ? "실험 초기화" : this.state.potion === 2 ? "기류 조율 실행" : "기록된 조건으로 조제"}</button></div></div><div class="secret-record" aria-live="polite"><h3>${this.state.mixed ? "조제 · 술식 결과" : "기록된 효능"}</h3><p>${e(pt.effect)}</p></div></section>`;
  }
  solar() {
    return `<section class="record-section"><p class="eyebrow">ARCADIA HERITAGE · SOLAR SEAL</p><h3>태양의 낙인 & 빛 마법</h3><p>목덜미에 새겨진 금빛 문양은 아르카디아 가문의 정통 빛 마법 계승자의 증표입니다. 힘으로 밀어붙이는 것이 아니라 술자의 평온한 진심이 깃들 때 가장 찬란하게 빛납니다.</p><div class="simulation-stage"><div class="spell-circle solar-halo" aria-hidden="true"><span>☼</span></div><div class="sim-result"><label for="simSolar" class="result-label">빛 마력 조율</label><output class="solar-readout solar-value" for="simSolar">${this.state.solar}%</output><input id="simSolar" data-solar type="range" min="15" max="100" value="${this.state.solar}" class="solar-range" aria-label="빛 마력 조율"><p class="solar-message" aria-live="polite">${solarMessage(this.state.solar)}</p></div></div><div class="solar-abilities"><div><h4>광휘 치유</h4><p>따뜻한 빛의 파동으로 상처와 소진된 마력을 부드럽게 회복시킵니다.</p></div><div><h4>천상의 환영</h4><p>빛의 굴절과 심상을 엮어 생생한 환영과 안내의 길잡이를 그려냅니다.</p></div><div><h4>정화의 섬광</h4><p>비상 시 어둠과 왜곡된 술식을 단숨에 걷어내는 순수 광선을 방출합니다.</p></div></div></section>`;
  }
  assistant() {
    return `<section class="assistant-notice"><h3>빛의 학파 전담 학생 조교 모집 공고 ^_^</h3><p>“학생들과 더 깊게 교감하고 원활한 실습을 돕기 위해 조교 학생을 모집하고 있답니다~”</p><button data-action="assistant" class="gold-button" aria-pressed="${this.state.assistant}">${this.state.assistant ? "✓ 조교 지원 완료!" : "에르디아 연구실 조교 지원"}</button></section>`;
  }
  updateSolar(value) {
    if (value !== undefined)
      this.state.solar = Math.max(15, Math.min(100, Number(value) || 15));
    $$(".solar-value").forEach(
      (el) => (el.textContent = this.state.solar + "%"),
    );
    $$(".solar-message").forEach(
      (el) => (el.textContent = solarMessage(this.state.solar)),
    );
    $$("[data-solar]").forEach((el) => {
      el.value = this.state.solar;
    });
    $$(".solar-halo").forEach((el) => {
      el.style.setProperty(
        "--solar-scale",
        (0.55 + this.state.solar / 180).toFixed(2),
      );
      el.style.setProperty("--solar-glow", this.state.solar / 4 + "px");
    });
  }
  handleAction(action, index) {
    const s = this.state;
    switch (action) {
      case "ward":
        s.guardian = (s.guardian + 1) % states.length;
        toast(states[s.guardian].desc);
        break;
      case "monocle":
        s.bearing = (s.bearing + 1) % sectors.length;
        toast(sectors[s.bearing].wind);
        break;
      case "spell":
        s.spell = Math.max(0, Math.min(spells.length - 1, index));
        s.reversed = false;
        break;
      case "reverse":
        s.reversed = !s.reversed;
        break;
      case "potion":
        s.potion = Math.max(0, Math.min(potions.length - 1, index));
        s.mixed = false;
        break;
      case "mix":
        s.mixed = !s.mixed;
        break;
      case "assistant":
        s.assistant = !s.assistant;
        if (s.assistant)
          toast(
            "✦ 에리스(에르디아) 교수님 연구실 조교 지원서가 접수되었습니다!",
          );
        break;
      default:
        return false;
    }
    this.audio.play(["reverse", "mix"].includes(action) ? "cast" : "select");
    this.particles.burst();
    return true;
  }
}
