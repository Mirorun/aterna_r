import { $, escapeHTML as e, toast } from "./utils.js";
// 입학 규정·배정 기준을 만들지 않는 Archivum Aeternae입니다. 이름은 저장/전송하지 않습니다.
const types = {
  admission: {
    title: "입학 허가서",
    latin: "LETTER OF ADMISSION",
    copy: "이 이름을 에테르나 마법학교의 기록에 등재합니다.\n마법과 배움으로 이어지는 여정에 오신 것을 환영합니다.",
  },
  reader: {
    title: "기록보관소 열람증",
    latin: "ARCHIVE READER’S PASS",
    copy: "이 이름으로 에테르나 통합 기록보관소를 열람합니다.\n마도서를 펼쳐, 기록 속에 남은 마법을 만나보세요.",
  },
};
export function initDocuments(root) {
  let generated = null;
  root.innerHTML = `<div class="document-layout"><form class="document-form panel" id="documentForm"><p class="eyebrow">A NAME, A NEW CHAPTER</p><label for="visitorName">문서에 기록할 이름</label><input id="visitorName" name="name" maxlength="24" placeholder="방문자 이름" autocomplete="off" required><label for="documentType">문서 종류</label><select id="documentType" name="type"><option value="admission">입학 허가서</option><option value="reader">기록보관소 열람증</option></select><button class="gold-button" type="submit">문서 생성</button></form><div class="document-preview" id="documentPreview"><div class="document-empty"><span class="eyebrow">YOUR RECORD AWAITS</span><p>이름을 입력하고 문서를 생성하세요.</p></div></div></div>`;
  const render = () => {
    const t = types[generated.type];
    $("#documentPreview", root).innerHTML =
      `<article class="parchment" aria-label="생성된 ${t.title}"><img src="./assets/icons/crest.svg" alt="에테르나 천체 문장"><p class="eyebrow">AETERNA ACADEMY OF MAGIC</p><h3>${t.title}</h3><p class="document-latin">${t.latin}</p><p class="document-name">${e(generated.name)}</p><p class="document-copy">${t.copy.split("\n").map(e).join("<br>")}</p><div class="document-bottom"><div>에테르나 마법학교<br>${generated.date}<br>Archivum Aeternae</div><span class="wax-seal" aria-label="장식용 밀랍 봉인">A</span></div></article><div class="document-buttons"><button id="downloadDocument" class="gold-button">PNG 이미지 저장</button><button id="printDocument" class="outline-button">문서 인쇄</button></div>`;
  };
  $("#documentForm", root).addEventListener("submit", (ev) => {
    ev.preventDefault();
    const input = $("#visitorName", root),
      name = input.value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
    if (!name) {
      input.setCustomValidity("문서에 기록할 이름을 입력해 주세요.");
      input.reportValidity();
      return;
    }
    input.setCustomValidity("");
    const type = $("#documentType", root).value;
    generated = {
      name,
      type,
      date: new Date().toLocaleDateString("ko-KR", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    };
    render();
    toast(
      types[type].title + "가 생성되었습니다. 이름은 외부로 전송되지 않습니다.",
    );
  });
  $("#visitorName", root).addEventListener("input", (ev) =>
    ev.target.setCustomValidity(""),
  );
  root.addEventListener("click", async (ev) => {
    if (ev.target.closest("#printDocument") && generated) window.print();
    if (ev.target.closest("#downloadDocument") && generated) {
      const button = $("#downloadDocument", root);
      button.disabled = true;
      try {
        await downloadDocument(generated);
        toast("문서를 저장했습니다.");
      } catch {
        toast("이미지 저장에 실패했습니다. 문서 인쇄 기능을 이용해 주세요.");
      } finally {
        button.disabled = false;
      }
    }
  });
}
async function downloadDocument(data) {
  const t = types[data.type],
    canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 2100;
  const c = canvas.getContext("2d");
  const g = c.createRadialGradient(700, 650, 30, 800, 1050, 1400);
  g.addColorStop(0, "#f6edcf");
  g.addColorStop(1, "#d9c49a");
  c.fillStyle = g;
  c.fillRect(0, 0, 1600, 2100);
  c.strokeStyle = "#9a7c43";
  c.lineWidth = 3;
  c.strokeRect(65, 65, 1470, 1970);
  c.lineWidth = 1;
  c.strokeRect(82, 82, 1436, 1936);
  c.fillStyle = "#80653c";
  for (const [x, y] of [
    [95, 95],
    [1505, 95],
    [95, 2005],
    [1505, 2005],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 4);
    c.fillRect(-12, -12, 24, 24);
    c.restore();
  }
  const crest = new Image();
  crest.src = new URL("./assets/icons/crest.svg", document.baseURI).href;
  await crest.decode();
  c.drawImage(crest, 650, 160, 300, 300);
  c.textAlign = "center";
  c.fillStyle = "#80643b";
  c.font = "28px Georgia,serif";
  c.fillText("AETERNA ACADEMY OF MAGIC", 800, 535);
  c.fillStyle = "#4d3c24";
  c.font = '64px "Batang",serif';
  c.fillText(t.title, 800, 690);
  c.fillStyle = "#947544";
  c.font = "29px Georgia,serif";
  c.fillText(t.latin, 800, 770);
  let size = 70;
  c.font = size + 'px "Malgun Gothic",sans-serif';
  while (c.measureText(data.name).width > 1250 && size > 30) {
    size -= 2;
    c.font = size + 'px "Malgun Gothic",sans-serif';
  }
  c.fillStyle = "#4d3c24";
  c.fillText(data.name, 800, 1020);
  c.strokeStyle = "#b49b66";
  c.beginPath();
  c.moveTo(350, 1070);
  c.lineTo(1250, 1070);
  c.stroke();
  c.font = '32px "Malgun Gothic",sans-serif';
  c.fillStyle = "#655236";
  t.copy.split("\n").forEach((line, i) => c.fillText(line, 800, 1220 + i * 75));
  c.font = '30px "Malgun Gothic",sans-serif';
  c.fillText("에테르나 마법학교", 800, 1570);
  c.fillStyle = "#805f38";
  c.font = '25px "Malgun Gothic",sans-serif';
  c.fillText(data.date, 800, 1635);
  c.fillText("Archivum Aeternae", 800, 1920);
  const seal = c.createRadialGradient(790, 1730, 5, 800, 1750, 75);
  seal.addColorStop(0, "#a85c4b");
  seal.addColorStop(1, "#672c2b");
  c.fillStyle = seal;
  c.beginPath();
  c.arc(800, 1760, 75, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#bf8065";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(800, 1760, 60, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = "#e2bb8a";
  c.font = "64px Georgia,serif";
  c.fillText("A", 800, 1782);
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("canvas export failed"))),
      "image/png",
    ),
  );
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "Aeterna-" + data.type + ".png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
