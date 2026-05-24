const works = [
  {
    title: "蓝色建筑天井",
    type: "Architecture",
    note: "观察曲线、天空留白，以及两侧立面制造出的包围感。",
    image:
      "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1400&q=86",
  },
  {
    title: "低饱和建筑切面",
    type: "Architecture",
    note: "看线条如何制造秩序，也看材质是否让秩序变得不那么冰冷。",
    image:
      "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1400&q=86",
  },
  {
    title: "暗部中的餐桌",
    type: "Still Life",
    note: "注意你的视线先落到哪里：高光、阴影、器物边缘，还是空白处。",
    image:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1400&q=86",
  },
  {
    title: "街道上的颜色节奏",
    type: "Photography",
    note: "不要只看颜色好不好看，试着说出谁压住谁、谁跳出来。",
    image:
      "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1400&q=86",
  },
  {
    title: "留白和重心",
    type: "Composition",
    note: "问自己：画面为什么没有散？重心靠物体、光、颜色还是方向建立？",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=86",
  },
];

const storageKey = "aesthetic-practice.entries.v1";
let rating = 3;
let currentStep = 0;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function getEntries() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(storageKey, JSON.stringify(entries));
}

function dateStamp(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dailyBaseIndex() {
  const start = new Date("2026-01-01T00:00:00");
  const today = new Date(`${dateStamp()}T00:00:00`);
  const dayNumber = Math.floor((today - start) / 86400000);
  return ((dayNumber % works.length) + works.length) % works.length;
}

function dailyOffset() {
  return Number(localStorage.getItem(`aesthetic-practice.offset.${dateStamp()}`) || 0);
}

function currentWorkIndex() {
  return (dailyBaseIndex() + dailyOffset()) % works.length;
}

function todayWork() {
  return works[currentWorkIndex()];
}

function splitKeywords(value) {
  return String(value)
    .split(/[,，、\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function xpForEntry(entry) {
  const text = [entry.firstLook, entry.mood, entry.judgement, entry.keywords.join(" ")].join("");
  const specificity = Math.min(60, Math.round(text.length / 3));
  const tags = Math.min(20, entry.keywords.length * 5);
  return 40 + specificity + tags + entry.rating * 3;
}

function totalXp(entries = getEntries()) {
  return entries.reduce((sum, entry) => sum + (entry.xp || xpForEntry(entry)), 0);
}

function levelFromXp(xp) {
  return Math.max(1, Math.floor(xp / 160) + 1);
}

function hasEntryToday(entries = getEntries()) {
  return entries.some((entry) => dateStamp(new Date(entry.createdAt)) === dateStamp());
}

function streakDays(entries = getEntries()) {
  const days = new Set(entries.map((entry) => dateStamp(new Date(entry.createdAt))));
  let cursor = new Date(`${dateStamp()}T00:00:00`);
  let streak = 0;

  while (days.has(dateStamp(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  setTimeout(() => toast.classList.remove("is-visible"), 1800);
}

function renderStats() {
  const entries = getEntries();
  const xp = totalXp(entries);
  const level = levelFromXp(xp);
  $("#levelCount").textContent = level;
  $("#xpText").textContent = `${xp} XP`;
  $("#xpBar").style.width = `${Math.min(100, ((xp % 160) / 160) * 100)}%`;
  $("#totalCount").textContent = entries.length;
  $("#streakCount").textContent = streakDays(entries);
  $("#todayStatus").textContent = hasEntryToday(entries) ? "今日已通关" : "今日未通关";
}

function renderWork() {
  const work = todayWork();
  $("#artImage").src = work.image;
  $("#artImage").alt = work.title;
  $("#artType").textContent = work.type;
  $("#artIndex").textContent = `${currentWorkIndex() + 1}/${works.length}`;
  $("#artTitle").textContent = work.title;
  $("#artNote").textContent = work.note;
  renderStats();
}

function activeField() {
  return $$(".question-card")[currentStep].querySelector("textarea, input");
}

function setStep(step) {
  currentStep = Math.max(0, Math.min(3, step));
  $$(".question-card").forEach((card, index) => card.classList.toggle("is-active", index === currentStep));
  $$(".step-dots i").forEach((dot, index) => dot.classList.toggle("is-active", index <= currentStep));
  $("#stepLabel").textContent = `Quest ${currentStep + 1}/4`;
  $("#backStepBtn").hidden = currentStep === 0;
  $("#nextStepBtn").hidden = currentStep === 3;
  $("#saveBtn").hidden = currentStep !== 3;
}

function validateCurrentStep() {
  const field = activeField();
  if (!field.value.trim()) {
    field.focus();
    showToast("先写下这一关的反应");
    return false;
  }
  return true;
}

function nextWork() {
  localStorage.setItem(`aesthetic-practice.offset.${dateStamp()}`, String(dailyOffset() + 1));
  $("#reflectionForm").reset();
  $("#resultPanel").hidden = true;
  setStep(0);
  renderWork();
}

function skillForEntry(entry) {
  const text = `${entry.firstLook} ${entry.mood} ${entry.judgement} ${entry.keywords.join(" ")}`;
  if (/光|暗|亮|阴影|高光/.test(text)) return "光线感知";
  if (/色|蓝|红|绿|黑|白|饱和/.test(text)) return "色彩感知";
  if (/空|留白|重心|构图|线|边缘|距离/.test(text)) return "构图感知";
  if (/材质|木|玻璃|金属|皮|布|旧/.test(text)) return "材质感知";
  return "情绪命名";
}

function dailySentence(entry) {
  const firstTag = entry.keywords[0] || "某种气味";
  const body = entry.mood.replace(/[。！!？?]+$/g, "");
  return `今天你被「${firstTag}」拉住，身体先说的是：${body}。`;
}

function renderResult(entry) {
  $("#dailySentence").textContent = dailySentence(entry);
  $("#earnedXp").textContent = `+${entry.xp} XP`;
  $("#skillGain").textContent = skillForEntry(entry);
  $("#resultPanel").hidden = false;
}

function renderEntries() {
  const entries = getEntries().reverse();
  const list = $("#entriesList");
  list.innerHTML = "";

  if (!entries.length) {
    list.innerHTML = '<div class="empty">还没有档案。完成一次今日关卡后，这里会开始记录你的审美战斗痕迹。</div>';
    return;
  }

  const template = $("#entryTemplate");
  entries.forEach((entry) => {
    const node = template.content.cloneNode(true);
    node.querySelector("img").src = entry.image;
    node.querySelector("img").alt = entry.title;
    node.querySelector("time").textContent = new Date(entry.createdAt).toLocaleString("zh-CN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    node.querySelector("h3").textContent = entry.title;
    node.querySelector("p").textContent = entry.judgement;
    const chips = node.querySelector(".chips");
    [...entry.keywords, `${entry.xp || xpForEntry(entry)} XP`, skillForEntry(entry)].forEach((keyword) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = keyword;
      chips.appendChild(chip);
    });
    list.appendChild(node);
  });
}

function topWords(entries, field) {
  const counts = new Map();
  entries.forEach((entry) => {
    const source = field === "keywords" ? entry.keywords : splitKeywords(entry[field] || "");
    source.forEach((word) => counts.set(word, (counts.get(word) || 0) + 1));
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);
}

function renderReview() {
  const entries = getEntries();
  const recent = entries.filter((entry) => Date.now() - new Date(entry.createdAt).getTime() < 7 * 86400000);
  const source = recent.length ? recent : entries;
  const review = $("#reviewContent");

  if (!source.length) {
    review.innerHTML = '<div class="empty">通关几次后，这里会生成你的技能图谱和审美母语线索。</div>';
    return;
  }

  const words = topWords(source, "keywords");
  const bodySignals = topWords(source, "mood");
  const avg = source.reduce((sum, entry) => sum + entry.rating, 0) / source.length;
  const skills = source.map(skillForEntry);
  const mainSkill = topWords(skills.map((skill) => ({ keywords: [skill] })), "keywords")[0] || "感知";

  review.innerHTML = `
    <article class="review-block lead">
      <span>Boss Gauge</span>
      <strong>${source.length}/7</strong>
      <p>集齐 7 次练习，解锁第一份更完整的审美母语报告。</p>
    </article>
    <article class="review-block">
      <h3>当前主技能</h3>
      <p>${mainSkill}</p>
    </article>
    <article class="review-block">
      <h3>你自己的暗号</h3>
      <p>${words.length ? words.join("、") : "还需要更多记录。"}</p>
    </article>
    <article class="review-block">
      <h3>身体反应里反复出现的东西</h3>
      <p>${bodySignals.length ? bodySignals.join("、") : "这里还需要更多原话，不急着总结。"}</p>
    </article>
    <article class="review-block">
      <h3>本周难度判断</h3>
      <p>平均喜欢程度是 ${avg.toFixed(1)}/5。下一次可以故意选择一张你不喜欢的图，训练“反感也能说清楚”。</p>
    </article>
  `;
}

function setView(name) {
  $$(".tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.view === name));
  $$(".view").forEach((view) => view.classList.toggle("is-active", view.id === `${name}View`));
  renderStats();
  renderEntries();
  renderReview();
}

async function copyBackup() {
  const payload = {
    app: "aesthetic-practice",
    version: 2,
    exportedAt: new Date().toISOString(),
    entries: getEntries(),
  };
  await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
  showToast("备份已复制");
}

function importBackup(file) {
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const parsed = JSON.parse(reader.result);
      const entries = Array.isArray(parsed) ? parsed : parsed.entries;
      if (!Array.isArray(entries)) throw new Error("Invalid backup");
      saveEntries(entries);
      renderStats();
      renderEntries();
      renderReview();
      showToast("导入完成");
    } catch {
      showToast("导入失败");
    }
  });
  reader.readAsText(file);
}

$$(".tab").forEach((tab) => tab.addEventListener("click", () => setView(tab.dataset.view)));

$$("[data-rating]").forEach((button) => {
  button.addEventListener("click", () => {
    rating = Number(button.dataset.rating);
    $$("[data-rating]").forEach((item) => item.classList.toggle("is-selected", item === button));
  });
});

$("#nextStepBtn").addEventListener("click", () => {
  if (validateCurrentStep()) setStep(currentStep + 1);
});
$("#backStepBtn").addEventListener("click", () => setStep(currentStep - 1));
$("#skipBtn").addEventListener("click", nextWork);
$("#exportBtn").addEventListener("click", copyBackup);
$("#copyDataBtn").addEventListener("click", copyBackup);
$("#importBtn").addEventListener("click", () => $("#importFile").click());
$("#importFile").addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) importBackup(file);
  event.target.value = "";
});

$("#reflectionForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateCurrentStep()) return;
  const form = new FormData(event.currentTarget);
  const work = todayWork();
  const entry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    title: work.title,
    type: work.type,
    image: work.image,
    firstLook: form.get("firstLook").trim(),
    mood: form.get("mood").trim(),
    judgement: form.get("judgement").trim(),
    keywords: splitKeywords(form.get("keywords")),
    rating,
  };
  entry.xp = xpForEntry(entry);

  saveEntries([...getEntries(), entry]);
  event.currentTarget.reset();
  rating = 3;
  $$("[data-rating]").forEach((item) => item.classList.toggle("is-selected", item.dataset.rating === "3"));
  renderStats();
  renderEntries();
  renderReview();
  renderResult(entry);
  setStep(0);
  showToast("关卡完成");
});

let deferredPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  $("#installBtn").hidden = false;
});

$("#installBtn").addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $("#installBtn").hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js");
  });
}

renderWork();
renderEntries();
renderReview();
setStep(0);
