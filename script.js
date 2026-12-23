/* ====== GANTI LINK VIDEO YOUTUBE DI SINI ====== */
const YOUTUBE_URL = "https://www.youtube.com/watch?v=GANTI_DENGAN_ID_VIDEO";
/* =============================================== */

(function () {
  const m = YOUTUBE_URL.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/);
  document.getElementById("yt").src = "https://www.youtube.com/embed/" + (m ? m[1] : "");
  document.getElementById("ytlink").href = YOUTUBE_URL;
})();

/* ---------- Diagram panah (SVG) ---------- */
function box(x, cy, t, c) {
  return `<rect x="${x}" y="${cy - 13}" width="84" height="26" rx="8" class="nd ${c}"/>` +
    `<text x="${x + 42}" y="${cy + 4}" text-anchor="middle">${t}</text>`;
}
function arrows(A, B, R) {
  const h = 36, H = Math.max(A.length, B.length) * h + 12, y = i => 12 + i * h + 13;
  let s = `<svg viewBox="0 0 340 ${H}" role="img" aria-label="Diagram panah relasi"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>`;
  R.forEach(([a, b]) => {
    const i = A.indexOf(a), j = B.indexOf(b);
    if (i > -1 && j > -1) s += `<line x1="94" y1="${y(i)}" x2="246" y2="${y(j)}" class="ar" marker-end="url(#ah)"/>`;
  });
  A.forEach((a, i) => s += box(6, y(i), a, ""));
  B.forEach((b, j) => s += box(250, y(j), b, R.some(p => p[1] === b) ? "" : "un"));
  return s + "</svg>";
}
document.querySelectorAll("[data-diag]").forEach(el => {
  const d = JSON.parse(el.dataset.diag);
  el.innerHTML = arrows(d.A, d.B, d.R);
});

/* ---------- Diagram Kartesius ---------- */
(function () {
  const pts = [[1, 2], [2, 4], [3, 6]], max = 7, s = 26, x0 = 24, y0 = 10 + max * s;
  let g = `<svg viewBox="0 0 ${x0 + max * s + 10} ${y0 + 22}" role="img" aria-label="Diagram Kartesius titik (1,2), (2,4), (3,6)">`;
  for (let i = 0; i <= max; i++) {
    g += `<line class="gr" x1="${x0 + i * s}" y1="10" x2="${x0 + i * s}" y2="${y0}"/><line class="gr" x1="${x0}" y1="${y0 - i * s}" x2="${x0 + max * s}" y2="${y0 - i * s}"/>`;
    g += `<text x="${x0 + i * s}" y="${y0 + 15}" text-anchor="middle">${i}</text><text x="${x0 - 8}" y="${y0 - i * s + 4}" text-anchor="end">${i}</text>`;
  }
  g += `<line class="ax" x1="${x0}" y1="${y0}" x2="${x0 + max * s}" y2="${y0}"/><line class="ax" x1="${x0}" y1="${y0}" x2="${x0}" y2="10"/>`;
  pts.forEach(([a, b]) => g += `<circle class="pt" cx="${x0 + a * s}" cy="${y0 - b * s}" r="5"/>`);
  document.getElementById("cart").innerHTML = g + "</svg>";
})();

/* ---------- Lab 1: pembuat diagram panah ---------- */
(function () {
  const A = ["1", "2", "3"], B = ["a", "b", "c", "d"], on = new Set();
  const grid = document.getElementById("fgrid");
  grid.style.gridTemplateColumns = `repeat(${B.length + 1},auto)`;
  grid.innerHTML = "<b></b>" + B.map(b => `<b>${b}</b>`).join("");
  A.forEach(a => {
    grid.insertAdjacentHTML("beforeend", `<b>${a}</b>`);
    B.forEach(b => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.textContent = "·"; btn.setAttribute("aria-label", `Pasangan (${a},${b})`);
      btn.onclick = () => { const k = a + "|" + b; on.has(k) ? on.delete(k) : on.add(k); btn.classList.toggle("on"); btn.textContent = on.has(k) ? "✓" : "·"; render(); };
      btn.dataset.k = a + "|" + b; grid.appendChild(btn);
    });
  });
  const tag = (t, ok) => `<span class="tag ${ok ? "y" : "n"}">${t}</span>`;
  function render() {
    const R = [...on].map(k => k.split("|"));
    document.getElementById("fdraw").innerHTML = arrows(A, B, R);
    document.getElementById("fpairs").textContent = "R = {" + R.map(p => `(${p[0]},${p[1]})`).join(", ") + "}";
    const cnt = a => R.filter(p => p[0] === a).length;
    const fn = R.length > 0 && A.every(a => cnt(a) === 1);
    const imgs = R.map(p => p[1]);
    const inj = fn && new Set(imgs).size === imgs.length;
    const sur = fn && B.every(b => imgs.includes(b));
    let out = tag("Relasi", true) + tag("Fungsi", fn);
    if (!fn && R.length) {
      const multi = A.find(a => cnt(a) > 1), none = A.find(a => cnt(a) === 0);
      out += `<span class="note">${multi ? `${multi} punya lebih dari satu pasangan. ` : ""}${none ? `${none} belum punya pasangan.` : ""}</span>`;
    }
    if (fn) out += tag("Injektif", inj) + tag("Surjektif", sur) + tag("Bijektif", inj && sur);
    document.getElementById("fres").innerHTML = out;
  }
  document.getElementById("freset").onclick = () => { on.clear(); grid.querySelectorAll("button").forEach(b => { b.classList.remove("on"); b.textContent = "·"; }); render(); };
  render();
})();

/* ---------- Lab 2: pemeriksa sifat relasi ---------- */
(function () {
  const n = 4, M = Array.from({ length: n }, () => Array(n).fill(false));
  const grid = document.getElementById("mgrid"), cells = [];
  grid.style.gridTemplateColumns = `repeat(${n + 1},auto)`;
  grid.innerHTML = "<b>a \\ b</b>" + [1, 2, 3, 4].map(b => `<b>${b}</b>`).join("");
  for (let i = 0; i < n; i++) {
    grid.insertAdjacentHTML("beforeend", `<b>${i + 1}</b>`);
    for (let j = 0; j < n; j++) {
      const btn = document.createElement("button");
      btn.type = "button"; btn.setAttribute("aria-label", `${i + 1} berelasi dengan ${j + 1}`);
      btn.onclick = () => { M[i][j] = !M[i][j]; check(); };
      grid.appendChild(btn); cells.push(btn);
    }
  }
  const R = [...Array(n).keys()], tag = (t, ok) => `<span class="tag ${ok ? "y" : "n"}">${t}</span>`;
  function check() {
    cells.forEach((b, k) => { const on = M[Math.floor(k / n)][k % n]; b.classList.toggle("on", on); b.textContent = on ? "1" : "0"; });
    const ref = R.every(i => M[i][i]);
    const sim = R.every(i => R.every(j => !M[i][j] || M[j][i]));
    const ant = R.every(i => R.every(j => !(M[i][j] && M[j][i]) || i === j));
    const tra = R.every(i => R.every(j => R.every(k => !(M[i][j] && M[j][k]) || M[i][k])));
    document.getElementById("mres").innerHTML = tag("Refleksif", ref) + tag("Simetris", sim) + tag("Antisimetris", ant) + tag("Transitif", tra) +
      tag("Ekuivalensi", ref && sim && tra) + tag("Orde parsial", ref && ant && tra);
  }
  const set = f => { R.forEach(i => R.forEach(j => M[i][j] = f(i, j))); check(); };
  const eq = [[0, 1], [1, 0], [2, 3], [3, 2]];
  document.getElementById("mex1").onclick = () => set((i, j) => i === j || eq.some(p => p[0] === i && p[1] === j));
  document.getElementById("mex2").onclick = () => set((i, j) => i <= j);
  document.getElementById("mreset").onclick = () => set(() => false);
  check();
})();

/* ---------- Kuis ---------- */
(function () {
  const Q = [
    { q: "Fungsi memasangkan setiap anggota domain dengan ...", o: ["tepat satu anggota kodomain", "paling sedikit satu anggota kodomain", "paling banyak dua anggota kodomain", "tidak ada anggota kodomain"], a: 0, e: "Itulah syarat fungsi: tepat satu pasangan untuk tiap anggota domain." },
    { q: "Relasi R = {(1,a),(1,b),(2,a)} dari {1,2} ke {a,b} ...", o: ["fungsi", "bukan fungsi karena 1 punya dua pasangan", "bukan fungsi karena 2 tanpa pasangan", "fungsi bijektif"], a: 1, e: "Anggota domain 1 muncul dengan dua pasangan (a dan b)." },
    { q: "Relasi ekuivalensi adalah relasi yang ...", o: ["refleksif, simetris, transitif", "refleksif, antisimetris, transitif", "simetris dan antisimetris", "hanya transitif"], a: 0, e: "Refleksif + simetris + transitif. Versi antisimetris adalah orde parsial." },
    { q: "f : {1,2,3} → {a,b} dengan f(1)=a, f(2)=b, f(3)=a adalah ...", o: ["injektif saja", "surjektif tetapi tidak injektif", "bijektif", "bukan fungsi"], a: 1, e: "a dan b semuanya terpasang (surjektif), tetapi 1 dan 3 sama-sama menuju a (tidak injektif)." },
    { q: "Jika f(x) = x + 2 dan g(x) = 3x, maka (g ∘ f)(2) = ...", o: ["8", "10", "12", "14"], a: 2, e: "f(2) = 4, lalu g(4) = 12." }
  ];
  const form = document.getElementById("quiz");
  form.innerHTML = Q.map((x, i) => `<fieldset class="q" style="border:0;padding:0"><legend><b>${i + 1}. ${x.q}</b></legend>` +
    x.o.map((t, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${t}</label>`).join("") + `<p class="note" id="e${i}"></p></fieldset>`).join("") +
    `<button type="submit">Lihat skor</button> <button type="button" id="qreset">Ulangi</button><p class="score" id="qscore" aria-live="polite"></p>`;
  form.onsubmit = ev => {
    ev.preventDefault(); let s = 0;
    Q.forEach((x, i) => {
      const c = form.querySelector(`input[name=q${i}]:checked`), ok = c && +c.value === x.a;
      if (ok) s++;
      document.getElementById("e" + i).textContent = (ok ? "Benar. " : "Belum tepat. ") + x.e;
    });
    const n = Q.length, pesan = s === n ? "Sempurna!" : s >= 3 ? "Bagus, tinggal sedikit lagi." : "Coba baca materinya sekali lagi.";
    document.getElementById("qscore").textContent = `Skor: ${s * 100 / n} (${s} dari ${n} benar). ${pesan}`;
  };
  document.getElementById("qreset").onclick = () => { form.reset(); form.querySelectorAll(".note").forEach(p => p.textContent = ""); document.getElementById("qscore").textContent = ""; };
})();
