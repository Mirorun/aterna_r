import { escapeHTML as e, bindPortraits } from "./utils.js";
// 신규 캐릭터 대사 없음. 선택지 라벨만 UI 문구이며 응답은 원문 배열을 참조합니다.
export const dialogueMetadata = {
  source: "original-character-dialogues",
  newLines: [],
  reviewRequired: false,
};
const prompts = {
  noe: [
    "실습 피드백을 듣는다",
    "돌발 상황에 대해 묻는다",
    "술식 오류를 확인한다",
    "업무 중인 교수에게 말을 건다",
    "심화 실습 결과를 보여드린다",
  ],
  luciano: [
    "비행 수업에 관해 묻는다",
    "실습 결과를 보여드린다",
    "연구실을 방문한다",
    "동료 교수에게 하는 제안을 열람한다",
  ],
  eris: [
    "마법 수업을 시작한다",
    "어떻게 불러드릴지 묻는다",
    "이론 수업에 관해 묻는다",
    "조교 모집에 관해 묻는다",
  ],
};
export class Dialogues {
  constructor() {
    this.indices = {};
  }
  render(character) {
    const id = character.id,
      index = this.indices[id] ?? -1;
    return `<section class="conversation" aria-label="대화 기록"><div class="conversation-header"><img data-portrait="${e(id)}" alt=""><div><small>CONVERSATION · AETERNA</small><h3>${e(character.koreanName)}</h3></div></div><div class="conversation-line" id="conversationLine" aria-live="polite">${e(index < 0 ? character.quote : character.dialogues[index].line)}</div><div class="conversation-choices">${character.dialogues.map((d, i) => `<button data-dialogue="${i}" aria-pressed="${index === i}">${e(prompts[id]?.[i] || d.situation)}</button>`).join("")}</div><p class="source-note">${index < 0 ? "상황을 선택하세요." : "기록 상황: " + e(character.dialogues[index].situation)}</p></section><section class="record-section"><h3>대사 아카이브</h3>${character.dialogues.map((d) => `<div class="dialogue-entry"><small>${e(d.situation)}</small><p>${e(d.line)}</p></div>`).join("")}</section>`;
  }
  choose(character, index, root) {
    if (!character.dialogues[index]) return;
    this.indices[character.id] = index;
    root.querySelector("#conversationLine").textContent =
      character.dialogues[index].line;
    root
      .querySelectorAll("[data-dialogue]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", Number(b.dataset.dialogue) === index),
      );
    root.querySelector(".conversation .source-note").textContent =
      "기록 상황: " +
      character.dialogues[index].situation +
      "";
  }
}
