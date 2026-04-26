let current = -1;
const pb = document.getElementById("progress-bar");
const sl = {
  k: document.getElementById("s1"),
  c: document.getElementById("s2"),
  e: document.getElementById("s3"),
  v: document.getElementById("s4"),
  d: document.getElementById("s5"),
};
const labs = {
  k: ["Sangat Segar", "Cukup Segar", "Mulai Ngantuk", "Sangat Ngantuk"],
  c: ["Sangat Fokus", "Cukup Fokus", "Mulai Melamun", "Sangat Melamun"],
  e: ["Tenang", "Cukup Tenang", "Mulai Stres", "Sangat Stres"],
  v: ["Tajam", "Cukup Jelas", "Mulai Kabur", "Sangat Kabur"],
  d: ["Sangat Singkat", "Terjangkau", "Mulai Panjang", "Sangat Panjang"],
};
const msgs = {
  aman: ["Semangat! ", "Siap tempur! ", "Fokus total! "],
  hati: ["Hati-hati ya... ️", "Waspada! ️", "Istirahat dulu!"],
  bahaya: ["Berbahaya! ", "Jangan memaksa! ", "Ganti pengemudi! "],
};

document.addEventListener("DOMContentLoaded", () => {
  initMascot();
  initSliders();
  updateMascot();
  anime({
    targets: ".intro-mascot",
    scale: [0.8, 1],
    opacity: [0, 1],
    duration: 800,
    easing: "easeOutBack(1.2)",
  });
});

function initMascot() {
  anime({
    targets: "#mascot",
    translateY: [-12, 0],
    loop: true,
    direction: "alternate",
    duration: 1600,
    easing: "easeInOutSine",
  });
  setInterval(() => {
    if (Math.random() > 0.7)
      anime({
        targets: "#eyes circle:nth-child(2), #eyes circle:nth-child(4)",
        r: [() => Math.random() * 5 + 4, () => Math.random() * 5 + 4],
        duration: 150,
        loop: 2,
        direction: "alternate",
      });
  }, 3000);
}

function updateMascot() {
  if (current < 0) return;
  const avg =
    (parseInt(sl.k.value) + parseInt(sl.c.value) + parseInt(sl.e.value)) / 300;
  const mx = avg * 14 - 7,
    my = avg * 10 - 5;
  document.getElementById("pupil-l").style.transform =
    `translate(${mx}px,${my}px)`;
  document.getElementById("pupil-r").style.transform =
    `translate(${mx}px,${my}px)`;

  const raw = Math.max(
    10,
    100 -
      (parseInt(sl.k.value) * 0.25 +
        parseInt(sl.c.value) * 0.2 +
        parseInt(sl.e.value) * 0.2 +
        parseInt(sl.v.value) * 0.2 +
        parseInt(sl.d.value) * 1.5),
  );
  let cat = raw > 70 ? "aman" : raw > 40 ? "hati" : "bahaya";
  const m = msgs[cat];
  const el = document.getElementById("mascot-message");
  el.style.opacity = 0;
  setTimeout(() => {
    el.textContent = m[Math.floor(Math.random() * m.length)];
    el.style.opacity = 1;
  }, 150);
}

function initSliders() {
  [sl.k, sl.c, sl.e, sl.v, sl.d].forEach((s) =>
    updateSlider(s, s === sl.d ? "hours" : "pct"),
  );
}
function updateSlider(input, type = "pct") {
  const v = parseFloat(input.value),
    max = type === "hours" ? 10 : 100,
    pct = (v / max) * 100;
  let col = "#58CC02",
    txt = "";
  const key = input.id.replace("s", "");
  const mapKey = ["k", "c", "e", "v", "d"][parseInt(key) - 1];
  if (pct <= 33) {
    col = "#58CC02";
    txt = labs[mapKey][0];
  } else if (pct <= 66) {
    col = "#FFC800";
    txt = labs[mapKey][1];
  } else {
    col = "#FF4B4B";
    txt = labs[mapKey][2];
  }

  document.getElementById(`v${key}`).textContent =
    type === "hours" ? v.toFixed(1) : Math.round(v);
  const lbl = document.getElementById(`l${key}`);
  lbl.textContent = txt;
  lbl.style.color = col;

  input.style.background = `linear-gradient(to right, ${col} 0%, ${col} ${pct}%,
#E5E5E5 100%)`;

  const st =
    document.getElementById(`ts-${input.id}`) ||
    document.createElement("style");
  st.id = `ts-${input.id}`;
  st.textContent = `
#${input.id}::-moz-range-thumb{border-color:${col};box-shadow:0 2px 8px ${col}40}`;

  if (!document.getElementById(`ts-${input.id}`)) document.head.appendChild(st);
}

function resetSteps() {
  for (let i = 0; i < 5; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) {
      el.classList.remove("active");
      el.style.display = "none";
      el.style.opacity = "";
      el.style.transform = "";
    }
  }
}

function startAssessment() {
  const intro = document.getElementById("intro-screen");
  anime({
    targets: intro,
    opacity: 0,
    scale: 0.95,
    duration: 300,
    easing: "easeInQuad",
    complete: () => {
      intro.classList.remove("active");
      intro.style.display = "none";
      showStep(0);
    },
  });
}

function showStep(idx) {
  const el = document.getElementById(`step-${idx}`);
  if (!el) return;
  el.style.display = "flex";
  el.style.opacity = "0";
  el.style.transform = "translateX(100%)";
  el.classList.add("active");

  requestAnimationFrame(() => {
    anime({
      targets: el,
      opacity: [0, 1],
      translateX: ["100%", "0%"],
      duration: 400,
      easing: "easeOutBack(1.2)",
    });
  });

  current = idx;
  pb.style.width = `${((idx + 1) / 5) * 100}%`;
  setTimeout(updateMascot, 100);
}

function goTo(from, to) {
  if (from === to || to < 0 || to > 4) return;
  const cur = document.getElementById(`step-${from}`);
  const nxt = document.getElementById(`step-${to}`);
  if (!cur || !nxt) return;

  cur.classList.remove("active");
  anime({
    targets: cur,
    translateX: from < to ? "-100%" : "100%",
    opacity: 0,
    duration: 250,
    easing: "easeInQuad",
    complete: () => {
      cur.style.display = "none";
    },
  });

  nxt.style.display = "flex";
  nxt.style.opacity = "0";
  nxt.style.transform = from < to ? "translateX(100%)" : "translateX(-100%)";
  nxt.classList.add("active");

  requestAnimationFrame(() => {
    anime({
      targets: nxt,
      translateX: [from < to ? "100%" : "-100%", "0%"],
      opacity: [0, 1],
      duration: 350,
      easing: "easeOutBack(1.2)",
    });
  });

  current = to;
  pb.style.width = `${((to + 1) / 5) * 100}%`;
  setTimeout(updateMascot, 100);
}

function calculate() {
  const cur = document.getElementById(`step-4`);
  cur.classList.remove("active");
  anime({
    targets: cur,
    scale: 0.9,
    opacity: 0,
    duration: 300,
    easing: "easeInQuad",
    complete: () => {
      cur.style.display = "none";
      pb.style.display = "none";
      setTimeout(runFuzzy, 200);
    },
  });
}

function runFuzzy() {
  const k = parseInt(sl.k.value),
    c = parseInt(sl.c.value),
    e = parseInt(sl.e.value),
    v = parseInt(sl.v.value),
    d = parseInt(sl.d.value);
  const raw = Math.max(
    10,
    100 - (k * 0.25 + c * 0.2 + e * 0.2 + v * 0.2 + d * 1.5),
  );
  const score = Math.round(raw);
  const status = score > 70 ? "AMAN" : score > 40 ? "HATI-HATI" : "BAHAYA";
  revealResult(score, status);
}

function revealResult(score, status) {
  const ov = document.getElementById("result-overlay");
  ov.classList.add("visible");
  ov.style.background =
    status === "AMAN"
      ? "#F0FDF4"
      : status === "HATI-HATI"
        ? "#FFFBEB"
        : "#FEF2F2";

  const box = document.getElementById("confetti-box");
  box.innerHTML = "";
  const cols =
    status === "AMAN"
      ? ["#58CC02", "#34D399", "#6EE7B7", "#A7F3D0"]
      : status === "HATI-HATI"
        ? ["#FFC800", "#FDE047", "#FEF9C3", "#EAB308"]
        : ["#FF4B4B", "#FCA5A5", "#FECACA", "#EA2B2B"];
  for (let i = 0; i < 60; i++) {
    const d = document.createElement("div");
    d.className = "confetti";
    d.style.backgroundColor = cols[i % cols.length];
    d.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(d);
  }
  anime({
    targets: ".confetti",
    scale: [0, 1.2],
    opacity: [1, 0],
    translateX: () =>
      anime.random(-window.innerWidth / 2, window.innerWidth / 2),
    translateY: () =>
      anime.random(-window.innerHeight / 2, window.innerHeight / 2),
    rotate: () => anime.random(-720, 720),
    delay: anime.stagger(25),
    duration: 1200,
    easing: "easeOutBack(1.5)",
  });

  const ill = document.getElementById("illust-container");
  const svg =
    status === "AMAN"
      ? `<svg viewBox="0 0 240 200" width="220" height="180"><circle cx="120" cy="100" r="90" fill="#58CC02"/><path d="M70 100 Q120 50 170 100 Q120 150 70 100" fill="none" stroke="#FFF" stroke-width="8" stroke-linecap="round"/><circle cx="95" cy="85" r="12" fill="#FFF"/><circle cx="145" cy="85" r="12" fill="#FFF"/><circle cx="95" cy="85" r="5" fill="#333"/><circle cx="145" cy="85" r="5" fill="#333"/><path d="M100 125 Q120 140 140 125" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round"/><path d="M60 140 L50 170 L70 170 Z" fill="#FFC800"/><path d="M180 140 L190 170 L170 170 Z" fill="#FFC800"/><circle cx="60" cy="160" r="4" fill="#FF4B4B"/><circle cx="180" cy="160" r="4" fill="#FF4B4B"/></svg>`
      : status === "HATI-HATI"
        ? `<svg viewBox="0 0 240 200" width="220" height="180"><polygon points="120,30 190,150 50,150" fill="#FFC800" stroke="#E6B400" stroke-width="4"/><path d="M120 70 L120 110" stroke="#333" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="130" r="5" fill="#333"/><rect x="80" y="160" width="80" height="8" rx="4" fill="#E6B400"/></svg>`
        : `<svg viewBox="0 0 240 200" width="220" height="180"><rect x="40" y="60" width="160" height="100" rx="16" fill="#FF4B4B"/><circle cx="120" cy="110" r="35" fill="#FFF"/><circle cx="120" cy="110" r="25" fill="#FF4B4B"/><path d="M100 95 L140 125 M140 95 L100 125" stroke="#FFF" stroke-width="8" stroke-linecap="round"/><rect x="50" y="165" width="140" height="12" rx="6" fill="#EA2B2B"/></svg>`;
  ill.innerHTML = svg;
  ill.style.opacity = 0;
  ill.style.transform = "scale(0.7)";

  document.getElementById("score-big").textContent = score + "%";
  document.getElementById("score-big").className =
    `text-8xl font-black mb-2 ${status === "AMAN" ? "text-duo-green" : status === "HATI-HATI" ? "text-duo-yellow" : "text-duo-red"}`;
  document.getElementById("status-big").textContent = status;
  document.getElementById("desc-big").textContent =
    status === "AMAN"
      ? " Kesiapan Anda maksimal. Selamat berkendara & tetap fokus!"
      : status === "HATI-HATI"
        ? "️ Kondisi Anda cukup baik, tapi disarankan istirahat 15 menit sebelum lanjut."
        : " Kondisi Anda TIDAK AMAN untuk berkendara. Jangan memaksakan diri.";

  anime
    .timeline({ easing: "easeOutBack(1.4)" })
    .add({
      targets: ill,
      scale: [0.7, 1],
      opacity: [0, 1],
      duration: 800,
    })
    .add(
      {
        targets: "#score-big",
        translateY: [50, 0],
        opacity: [0, 1],
        duration: 600,
      },
      "-=400",
    )
    .add(
      {
        targets: "#status-big",
        translateY: [30, 0],
        opacity: [0, 1],
        duration: 500,
      },
      "-=400",
    )
    .add(
      {
        targets: "#desc-big",
        translateY: [20, 0],
        opacity: [0, 1],
        duration: 400,
      },
      "-=300",
    )
    .add(
      {
        targets: "#btn-reset",
        translateY: [20, 0],
        opacity: [0, 1],
        duration: 400,
      },
      "-=200",
    );
}

function resetAll() {
  const ov = document.getElementById("result-overlay");
  ov.classList.remove("visible");

  document.getElementById("confetti-box").innerHTML = "";
  document.getElementById("illust-container").innerHTML = "";
  ["score-big", "status-big", "desc-big", "btn-reset"].forEach((id) => {
    const el = document.getElementById(id);
    el.style.opacity = "0";
    el.style.transform = "";
  });
  document.getElementById("illust-container").style.opacity = "0";
  document.getElementById("illust-container").style.transform = "";
  ov.style.background = "#FFFFFF";

  sl.k.value = 25;
  sl.c.value = 15;
  sl.e.value = 20;
  sl.v.value = 10;
  sl.d.value = 1;
  [sl.k, sl.c, sl.e, sl.v, sl.d].forEach((s) =>
    updateSlider(s, s === sl.d ? "hours" : "pct"),
  );
  updateMascot();
  pb.style.display = "block";
  pb.style.width = "0%";
  current = -1;

  resetSteps();

  const intro = document.getElementById("intro-screen");
  intro.style.display = "flex";
  intro.style.opacity = "1";
  intro.style.transform = "translateX(0)";
  intro.classList.add("active");
  [0, 1, 2, 3, 4].forEach((i) =>
    document.getElementById(`dot-${i}`).classList.toggle("active", i === 0),
  );
}
