/* ====== SETTINGS ====== */

// Your class list, written as "LAST, FIRST".
const CLASSMATES = [
  "Abion, Arren Denise", "Abordo, Zephanniah Ajirah", "Alcala, Rasheed", "Aliangan, Bea Eliza",
  "Arcega, Reinnier", "Aurelio, Prince Arnold", "Biala, Mar Ezekiel", "Castillo, John Raven",
  "Catindig, Stadoumire", "Daguplo, Jefferson", "Fontanilla, Sophia Jullianna", "Garcia, Lance Ullyses",
  "Gerpacio, Jusuil Chrylle", "Jalique, Dennis Jr", "Jimeno, Rhai Robert", "Llamas, Jasper",
  "Loyola, Chris Laurence", "Manaig, Chloe", "Martinez, Mark James", "Mojica, Yvette",
  "Naluz, Lance Railey", "Nuestro, Vaughn Aeirol", "Ranises, Clarence Jay", "Rogador, Darius Ivan",
  "Rojas, Ron Andrei", "Santiago, Jude Michael", "Sardiñola, Jaru Sebastian", "Tibayan, Spencer",
  "Trinidad, Lance Lovie", "Zonio, Julius Carlo"
];

// Paste your Google Apps Script web app URL here so submissions land in a Google Sheet.
// Leave it empty and "Submit" will download a file instead (see the setup notes).
const ENDPOINT = "https://script.google.com/macros/s/AKfycbwMBKcCNLbzrsbiA7SN3tWv9s_3OPKf6Fu2dLAbdMgds2IUQuAE3xohfpAcqbnOUdd35Q/exec";

/* ====== APP ====== */

const STORE = "classmate-eval-v1";
let state = { me: "", ratings: {} };
try { state = Object.assign(state, JSON.parse(localStorage.getItem(STORE) || "{}")); } catch (e) {}

const $ = (id) => document.getElementById(id);
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} };

function initials(name) {
  const [last = "", first = ""] = name.split(",").map((s) => s.trim());
  return ((last[0] || "") + (first[0] || "")).toUpperCase();
}

function updateProgress() {
  const others = CLASSMATES.filter((n) => n !== state.me);
  const done = others.filter((n) => state.ratings[n] && state.ratings[n].score).length;
  $("prog").textContent = done + " / " + others.length + " done";
}

function render() {
  const sel = $("me");
  sel.length = 1;
  CLASSMATES.forEach((n) => {
    const o = document.createElement("option");
    o.value = n;
    o.textContent = n;
    sel.appendChild(o);
  });
  sel.value = state.me;

  const list = $("list");
  list.textContent = "";

  CLASSMATES.filter((n) => n !== state.me).forEach((name) => {
    const cur = state.ratings[name] || { score: 0, comment: "" };
    const card = document.createElement("div");
    card.className = "card" + (cur.score ? " ok" : "");

    const head = document.createElement("div");
    head.className = "head";
    head.innerHTML = '<div class="av"><span><b></b></span></div><div class="name"></div><div class="done">Done</div>';
    head.querySelector("b").textContent = initials(name);
    head.querySelector(".name").textContent = name;
    card.appendChild(head);

    const grid = document.createElement("div");
    grid.className = "grid";
    for (let i = 1; i <= 10; i++) {
      const b = document.createElement("button");
      b.textContent = i;
      if (cur.score === i) b.className = "on";
      b.onclick = () => {
        const r = (state.ratings[name] = state.ratings[name] || { score: 0, comment: "" });
        r.score = i;
        grid.querySelectorAll("button").forEach((x) => (x.className = ""));
        b.className = "on";
        card.classList.add("ok");
        save();
        updateProgress();
      };
      grid.appendChild(b);
    }
    card.appendChild(grid);

    const scale = document.createElement("div");
    scale.className = "scale";
    scale.innerHTML = "<span>1 lowest</span><span>10 highest</span>";
    card.appendChild(scale);

    const ta = document.createElement("textarea");
    ta.placeholder = "Write a comment…";
    ta.maxLength = 500;
    ta.value = cur.comment || "";
    ta.oninput = () => {
      const r = (state.ratings[name] = state.ratings[name] || { score: 0, comment: "" });
      r.comment = ta.value;
      save();
    };
    card.appendChild(ta);

    list.appendChild(card);
  });

  updateProgress();
}

$("me").onchange = (e) => {
  state.me = e.target.value;
  save();
  render();
};

$("submit").onclick = async () => {
  const msg = $("msg");
  if (!state.me) { msg.textContent = "Please choose who you are first."; return; }

  const rows = CLASSMATES.filter((n) => n !== state.me).map((n) => ({
    name: n,
    score: (state.ratings[n] && state.ratings[n].score) || 0,
    comment: (state.ratings[n] && state.ratings[n].comment) || ""
  }));
  const missing = rows.filter((r) => !r.score).length;
  if (missing && !confirm(missing + " classmate(s) are not rated yet. Submit anyway?")) return;

  const payload = { evaluator: state.me, ratings: rows.filter((r) => r.score) };

  if (ENDPOINT) {
    try {
      await fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: JSON.stringify(payload) });
      msg.textContent = "Submitted. Thank you!";
    } catch (e) {
      msg.textContent = "Couldn’t send. Check your internet and try again.";
    }
  } else {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "evaluation-" + state.me.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".json";
    a.click();
    msg.textContent = "Downloaded your file. Send it to your teacher or class officer.";
  }
};

render();