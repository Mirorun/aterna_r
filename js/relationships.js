import { $, escapeHTML as e, bindPortraits } from "./utils.js";
// 원문 careers에 세 인물 모두 에테르나 교수로 명시됨. 개인 친밀도 및 사건은 미등록.
export const relationships = [
  {
    id: "noe-luciano",
    from: "noe",
    to: "luciano",
    type: "colleague",
    label: "동료 교원",
    description:
      "에테르나에서 각각 방어 마법술과 비행·마법약을 가르치는 교원입니다.",
    source: "노에·루치아노 careers[0]",
    personal: null,
  },
  {
    id: "luciano-eris",
    from: "luciano",
    to: "eris",
    type: "colleague",
    label: "동료 교원",
    description:
      "에테르나에서 각각 비행·마법약과 빛 마법을 가르치는 교원입니다.",
    source: "루치아노·에리스 careers[0]",
    personal: null,
  },
  {
    id: "eris-noe",
    from: "eris",
    to: "noe",
    type: "colleague",
    label: "동료 교원",
    description:
      "에테르나에서 각각 빛 마법과 방어 마법술을 가르치는 교원입니다.",
    source: "에리스·노에 careers[0]",
    personal: null,
  },
];
export function initRelationships(root, characters, catalog, onOpen) {
 let filter="all", group="all", edgeGroup="all", zoom=1;
 const all=Object.keys(characters);
 root.innerHTML=`<div class="relations-toolbar"><label>인물 분류 <select id="relationGroup"><option value="all">전체 인물</option><option value="faculty">교원</option><option value="student">학생</option></select></label><label>인물별 연결 <select id="relationFilter"><option value="all">전체 인물</option></select></label><label>관계 유형 <select id="relationEdgeGroup"><option value="all">전체 관계</option><option value="faculty">교원 간</option><option value="student">학생 간</option><option value="cross">교원·학생</option></select></label><label>확대 <input id="relationZoom" type="range" min="100" max="160" value="100" step="10" aria-label="관계도 확대"><output id="relationZoomValue">100%</output></label></div><p class="source-note">현재 확인된 연결은 기존 세 교수의 동료 관계입니다. 아직 확인되지 않은 관계에는 연결선을 추가하지 않았습니다.</p><div class="relation-layout"><div class="relation-scroll" tabindex="0" aria-label="천체도 스크롤 영역"><div class="constellation" id="constellation" aria-label="인물 관계 천체도"></div></div><aside class="relation-detail panel" id="relationDetail" aria-live="polite"><p class="eyebrow">VERIFIED CONNECTIONS</p><h3>기록을 연결하는 별자리</h3><p>초상화로 인물의 기본 기록을, 연결선 위의 이름으로 관계 설명을 열람하세요.</p><p>연결선이 없는 인물은 별도로 확인된 관계 기록이 없는 상태입니다.</p></aside></div>`;
 function visibleIds(){return all.filter(id=>group==="all"||catalog[id].type===group);}
 function renderGraph(){
  const ids=visibleIds();
  const points=Object.fromEntries(ids.map((id,i)=>{const a=-Math.PI/2+2*Math.PI*i/ids.length;return [id,{x:50+Math.cos(a)*38,y:50+Math.sin(a)*38}]}));
  const edges=relationships.filter(r=>points[r.from]&&points[r.to]);
  $("#relationFilter",root).innerHTML='<option value="all">전체 인물</option>'+ids.map(id=>`<option value="${e(id)}">${e(characters[id].koreanName)}</option>`).join("");
  $("#relationFilter",root).value=filter;
  const graph=$("#constellation",root);
  graph.innerHTML=`<svg class="relation-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges.map(r=>{const a=points[r.from],b=points[r.to];return `<line data-edge="${r.id}" class="relation-line" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`}).join("")}</svg>${ids.map(id=>`<button class="relation-node" data-node="${e(id)}" style="left:${points[id].x}%;top:${points[id].y}%;border-color:${catalog[id].color}88" aria-pressed="false"><img data-portrait="${e(id)}" alt=""><strong>${e(characters[id].koreanName)}</strong><small>${catalog[id].type==="faculty"?"교원":"학생"}</small></button>`).join("")}${edges.map(r=>{const a=points[r.from],b=points[r.to];return `<button class="relation-edge-button" data-relation="${r.id}" style="left:${(a.x+b.x)/2}%;top:${(a.y+b.y)/2}%" aria-label="${e(characters[r.from].koreanName)} · ${e(characters[r.to].koreanName)} 관계">${e(r.label)}</button>`}).join("")}`;
  bindPortraits(root,characters,catalog); applyFilter();applyZoom();
 }
 function applyZoom(){const g=$("#constellation",root);g.style.width=zoom*100+"%";g.style.height=Math.round(650*zoom)+"px";$("#relationZoomValue",root).textContent=Math.round(zoom*100)+"%";}
 function applyFilter(){
  const neighbors=new Set([filter]);
  for(const r of relationships){if(r.from===filter)neighbors.add(r.to);if(r.to===filter)neighbors.add(r.from);}
  root.querySelectorAll("[data-node]").forEach(n=>{n.classList.toggle("dim",filter!=="all"&&!neighbors.has(n.dataset.node));n.setAttribute("aria-pressed",n.dataset.node===filter);});
  for(const r of relationships){const button=root.querySelector(`[data-relation="${r.id}"]`),line=root.querySelector(`[data-edge="${r.id}"]`);if(!button)continue;const category=catalog[r.from].type===catalog[r.to].type?catalog[r.from].type:"cross";const show=(edgeGroup==="all"||category===edgeGroup)&&(filter==="all"||[r.from,r.to].includes(filter));button.hidden=!show;line.style.opacity=show?".65":".06";}
 }
 root.addEventListener("click",ev=>{
  const node=ev.target.closest("[data-node]"),edge=ev.target.closest("[data-relation]"),open=ev.target.closest("[data-open-character]");
  if(open){onOpen(open.dataset.openCharacter);return;}
  if(node){const id=node.dataset.node,c=characters[id];filter=id;$("#relationFilter",root).value=id;applyFilter();
   $("#relationDetail",root).innerHTML=`<img data-portrait="${e(id)}" alt=""><p class="eyebrow">${e(c.englishName)}</p><h3>${e(c.koreanName)}</h3><p>${e(c.subtitle)}</p><p>${e(c.overview.summary)}</p><button class="gold-button" data-open-character="${e(id)}">상세 기록 열람</button>`;bindPortraits($("#relationDetail",root),characters,catalog);}
  if(edge){const r=relationships.find(x=>x.id===edge.dataset.relation);$("#relationDetail",root).innerHTML=`<p class="eyebrow">VERIFIED · ${e(r.type)}</p><h3>${e(characters[r.from].koreanName)}<br>◇ ${e(characters[r.to].koreanName)}</h3><p>${e(r.description)}</p><p>개인적인 친밀도와 상세 사연: 미등록</p><p class="source-note">출처: 교원 경력 기록 · ${e(r.source)}</p>`;}
 });
 $("#relationGroup",root).addEventListener("change",ev=>{group=ev.target.value;filter="all";$("#relationDetail",root).innerHTML='<p class="eyebrow">VERIFIED CONNECTIONS</p><h3>기록을 연결하는 별자리</h3><p>인물을 선택해 연결된 기록을 확인하세요.</p>';renderGraph();});
 $("#relationFilter",root).addEventListener("change",ev=>{filter=ev.target.value;applyFilter();});
 $("#relationEdgeGroup",root).addEventListener("change",ev=>{edgeGroup=ev.target.value;applyFilter();});
 $("#relationZoom",root).addEventListener("input",ev=>{zoom=Number(ev.target.value)/100;applyZoom();});
 renderGraph();
}
