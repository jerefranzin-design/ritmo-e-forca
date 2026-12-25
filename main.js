(() => {
const ZAP = "5518982026561"; // vazio: os botões levam ao Instagram
const INSTA = "https://www.instagram.com/ritmoeforcaacademia/";
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
document.documentElement.classList.add("js");
const zap = (a) => { a.href = ZAP ? `https://wa.me/${ZAP}?text=${encodeURIComponent(a.dataset.zap)}` : INSTA; a.target = "_blank"; a.rel = "noopener"; };
$$("[data-zap]").forEach(zap);
if (!ZAP) $("#enviar").textContent = "Combinar no Instagram";

/* semana (texto da própria academia) */
const M = [7 * 60, 17 * 60 + 30, 18 * 60 + 30];
const S = [
  { d: 1, n: "Segunda", a: "Funcional", h: M }, { d: 2, n: "Terça", a: "Muay thai", h: M }, { d: 3, n: "Quarta", a: "Fortalecimento", h: M },
  { d: 4, n: "Quinta", a: "Muay thai", h: M }, { d: 5, n: "Sexta", a: "Funcional", h: M }, { d: 6, n: "Sábado", a: "Jiu-jitsu", h: [510] }];
const hm = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`;

/* agora, no fuso de Araçatuba */
const quando = new URLSearchParams(location.search).get("quando");
const agora = () => { const d = quando ? new Date(quando + ":00Z") : new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  return quando ? [d.getUTCDay(), d.getUTCHours() * 60 + d.getUTCMinutes()] : [d.getDay(), d.getHours() * 60 + d.getMinutes()]; };
const abre = (d) => d == 0 ? [] : d == 6 ? [[510, 600]] : [[420, 540], [1050, 1170]];
const dia = (k, d) => k == 0 ? "hoje" : k == 1 ? "amanhã" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][d];
/* feriados nacionais e Sexta-feira Santa */
const feriado=d=>{const a=d.getUTCFullYear(),k=d.toISOString().slice(5,10);if(["01-01","04-21","05-01","09-07","10-12","11-02","11-15","11-20","12-25"].includes(k))return true;
  const c=Math.floor(a/100),g=a%19,e=(c-Math.floor(c/4)-Math.floor((8*c+13)/25)+19*g+15)%30,i=e-Math.floor(e/28)*(1-Math.floor(29/(e+1))*Math.floor((21-g)/11)),j=(a+Math.floor(a/4)+i+2-c+Math.floor(c/4))%7,l=i-j,m=3+Math.floor((l+40)/44),pas=Date.UTC(a,m-1,l+28-31*Math.floor(m/4));
  return Date.UTC(a,d.getUTCMonth(),d.getUTCDate())==pas-2*864e5};
const hojeUTC = () => { const x = quando || new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }); return new Date(x.slice(0, 10) + "T00:00Z"); };
function info() {
  if (feriado(hojeUTC())) { $("#agora").textContent = "Hoje é feriado"; $("#agora2").textContent = "Confirme pelo WhatsApp"; $("#prox").textContent = "Veja a semana"; $("#prox2").textContent = "Segunda a sábado"; return; }
  const [d, m] = agora(), t = abre(d).find(([a, b]) => m >= a && m < b);
  $("#agora").textContent = t ? "Aberta" : "Fechada";
  if (t) $("#agora2").textContent = `Até as ${hm(t[1])}`;
  else for (let k = 0; k < 8; k++) { const w = (d + k) % 7, p = abre(w).find(([a]) => k || a > m); if (p) { $("#agora2").textContent = `Abre ${dia(k, w)}, às ${hm(p[0])}`; break; } }
  for (let k = 0; k < 8; k++) { const w = (d + k) % 7, x = S.find((s) => s.d == w), h = x && x.h.find((h) => k || h > m);
    if (h) { $("#prox").textContent = x.a; const q = dia(k, w); $("#prox2").textContent = `${q[0].toUpperCase() + q.slice(1)}, às ${hm(h)}`; break; } }
}
info(); setInterval(info, 30000);

/* corda: curva entre duas pontas, com o meio girando; frente = perto de quem olha */
const curva = (x0, x1, y, amp, c) => { const k = y + amp * c * 4 / 3, w = x1 - x0; return `M${x0} ${y}C${x0 + w * .16} ${k} ${x1 - w * .16} ${k} ${x1} ${y}`; };

/* abertura: a fita se desenha, a linha da logo vira corda, dois pulos, e a corda pousa como linha */
const logo = $("#logo"), fig = $("#figura"), ct = $("#ctras"), cf = $("#cfrente"), letras = $$("#nome path");
let rodando = 0;
function corda(voltas, dur, fim, passa) {
  const t0 = performance.now(); let v = -1; rodando = 1;
  const q = (t) => { const p = Math.min(1, (t - t0) / dur), g = p * voltas, a = Math.PI + g * 2 * Math.PI, c = Math.cos(a), frente = Math.sin(a) > 0;
    const s = p < .06 ? p / .06 : 1, d = curva(212 - 158 * s, 212 + 158 * s, 128, 106, c);
    (frente ? cf : ct).setAttribute("d", d); (frente ? ct : cf).setAttribute("d", "");
    const f = Math.abs((g % 1) - .5), y = g < voltas && f < .24 ? 24 * (1 - (f / .24) ** 2) : 0;
    fig.setAttribute("transform", `translate(0 ${(-y).toFixed(2)})`);
    const n = Math.floor(g + .5); if (n > v) { v = n; if (n > 0) passa(n); }
    if (p < 1) requestAnimationFrame(q); else pousa(t, fim); };
  requestAnimationFrame(q);
}
function pousa(t0, fim) { // a corda desce do alto e estica na linha da marca
  const q = (t) => { const p = Math.min(1, (t - t0) / 520), e = p * p * (3 - 2 * p), y = 128 + 161.5 * e, am = -106 * (1 - e) + Math.sin(p * Math.PI) * 14;
    ct.setAttribute("d", ""); cf.setAttribute("d", curva(54 + 30.5 * e, 370 - 26.5 * e, y, am, 1));
    if (p < 1) requestAnimationFrame(q); else { cf.setAttribute("d", ""); rodando = 0; fim(); } };
  requestAnimationFrame(q);
}
if (!calmo) {
  logo.classList.add("abre");
  const mostra = (a, b) => letras.slice(a, b).forEach((l, i) => setTimeout(() => l.classList.add("on"), i * 45));
  const pronta = () => { letras.forEach((l) => l.classList.add("on")); logo.classList.add("fim"); };
  setTimeout(() => corda(2, 1300, pronta, (n) => n == 1 ? mostra(0, 6) : mostra(6, 11)), 1250);
  setTimeout(() => { if (!logo.classList.contains("fim")) { pronta(); } }, 5000);
}
logo.addEventListener("click", () => { if (rodando || (!calmo && !logo.classList.contains("fim")) || calmo) return; $("#fio").style.opacity = 0; corda(1, 800, () => { $("#fio").style.opacity = ""; }, () => {}); });

/* pular corda */
const W = 760, cena = $("#cena"), palco = $("#palco"), aviso = $("#aviso"), bt = $("#pular"), atl = $("#atleta"), enf = $("#enfeite"), pa = $("#atras path"), pf = $("#frente path");
let cel = false; const PX = 380, CHAO = 467, Y = 245, AMP = 222;
const mede = () => { cel = innerWidth < 821; cena.setAttribute("viewBox", cel ? "150 0 460 500" : "0 0 760 500"); desenha(); };
let ang = 0, girando = false, pulos = 0, tPulo = -1, preso = 0, ult = 0, erros = 0, raf = 0, quase = 0;
const DUR = 640, ALT = 92;
const altura = (t) => { const p = (t - tPulo) / DUR; return tPulo < 0 || p >= 1 || p < 0 ? 0 : ALT * 4 * p * (1 - p); };
function desenha(t = 0) {
  const x0 = cel ? 172 : 40, x1 = W - x0, c = Math.cos(ang), z = Math.sin(ang), h = altura(t), tr = preso ? Math.sin(t / 28) * 5 * Math.max(0, 1 - (t - preso) / 600) : 0;
  const d = curva(x0, x1, Y, AMP, c), f = z < 0; // indo para o chão ela vem pela frente; depois do chão sobe por trás
  (f ? pf : pa).setAttribute("d", d); (f ? pa : pf).setAttribute("d", "");
  enf.setAttribute("transform", `translate(${PX} ${(Y + AMP * c).toFixed(1)}) scale(${(1 - .12 * z).toFixed(3)})`); enf.style.opacity = f ? 1 : .55;
  const p = tPulo < 0 ? 1 : (t - tPulo) / DUR, am = p >= 1 && p < 1.25 ? Math.sin((p - 1) / .25 * Math.PI) * .07 : 0;
  atl.setAttribute("transform", `translate(${tr.toFixed(1)} ${(-h).toFixed(1)}) translate(${PX} ${CHAO}) scale(${1 + am} ${1 - am}) translate(${-PX} ${-CHAO})`);
  $("#sombra").setAttribute("rx", (70 - h * .3).toFixed(1));
  $("#m1").setAttribute("cx", x0); $("#m2").setAttribute("cx", x1); $("#m1").setAttribute("cy", Y); $("#m2").setAttribute("cy", Y);
}
const periodo = () => 2000 - pulos * 70;
function quadro(t) {
  const dt = Math.min(40, t - ult); ult = t;
  if (preso) { if (t - preso > 900) { preso = 0; ang = Math.PI; aviso.textContent = "Lá vem ela de novo."; } }
  else if (girando) {
    const a = ang; ang += dt / periodo() * 2 * Math.PI;
    const falta = (2 * Math.PI - ang) / (2 * Math.PI) * periodo();
    palco.classList.toggle("ja", falta < 430 && falta > 60 && tPulo < 0);
    if (a < 2 * Math.PI && ang >= 2 * Math.PI) {
      ang -= 2 * Math.PI; palco.classList.remove("ja");
      if (altura(t) > 12) acertou(); else quase = t;
    }
    if (quase) { // 110 ms de folga para o toque atrasado
      if (tPulo >= 0) { quase = 0; acertou(); }
      else if (t - quase > 110) { quase = 0; erros++; ang = 0; preso = t; tPulo = -1; if (erros > 2) { para("A corda parou. Toque para tentar de novo."); preso = 0; } else aviso.textContent = "A corda pegou no pé."; } }
  }
  if (tPulo >= 0 && t - tPulo > DUR * 1.25) tPulo = -1;
  desenha(t);
  raf = girando || preso || tPulo >= 0 || ang ? requestAnimationFrame(quadro) : 0;
}
function para(m) { girando = false; quase = 0; ang = 0; aviso.textContent = m; bt.textContent = pulos >= 6 ? "Pular de novo" : "Começar"; palco.classList.remove("ja"); }
function acertou() {
  erros = 0; pulos++; abreDia(pulos - 1); aviso.textContent = `${S[pulos - 1].n}: ${S[pulos - 1].a}.`;
  if (pulos >= 6) { para("Semana completa. Escolha o dia."); }
}
function toque() {
  const t = performance.now();
  if (!girando && !preso) { if (pulos >= 6) { pulos = 0; $$("#dias button").forEach((b) => b.classList.remove("on")); if (escolha >= 0) abreDia(escolha); }
    girando = true; erros = 0; ang = Math.PI * 1.02; bt.textContent = "Pular"; aviso.textContent = "Lá vem a corda."; ult = t; }
  else if (!preso && tPulo < 0) tPulo = t;
  if (!raf) { ult = t; raf = requestAnimationFrame(quadro); }
}
palco.addEventListener("pointerdown", (e) => { if (e.button) return; if (e.pointerType == "mouse" || e.target.closest("button")) toque(); else inicio = [e.clientX, e.clientY, 1]; });
let inicio = [0, 0, 0]; // no desenho, um toque curto pula; arrastar continua rolando a página
palco.addEventListener("pointerup", (e) => { if (inicio[2] && Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) < 14) toque(); inicio[2] = 0; });
palco.addEventListener("pointercancel", () => { inicio[2] = 0; });
bt.addEventListener("click", (e) => { if (e.detail === 0) toque(); }); // teclado
new IntersectionObserver(([e]) => { if (!e.isIntersecting && girando) para("A corda está parada."); }).observe(palco);

/* escolha do dia e da hora: funciona também sem jogar */
let escolha = -1, hora = -1;
const ol = $("#dias"); S.forEach((s, i) => { const li = document.createElement("li"); li.innerHTML = `<button type="button" aria-pressed="false" aria-label="${s.n}, ${s.a}"><span>${s.n}</span><i><em>${s.a}</em></i></button>`; ol.append(li); $("button", li).addEventListener("click", () => { abreDia(i); escolhe(i, s.h.length > 1 ? s.h.indexOf(hora) >= 0 ? hora : -1 : s.h[0]); }); });
function abreDia(i) { $$("#dias button")[i].classList.add("on"); }
function escolhe(i, h) {
  escolha = i; hora = h; const s = S[i];
  $$("#dias button").forEach((b, j) => b.setAttribute("aria-pressed", j == i));
  const c = $("#horas"); c.innerHTML = ""; s.h.forEach((x) => { const b = document.createElement("button"); b.type = "button"; b.textContent = hm(x); b.setAttribute("aria-pressed", x == h); b.addEventListener("click", () => escolhe(i, x)); c.append(b); });
  frase();
}
function frase() {
  const s = S[escolha], a = $("#enviar"), p = s && `${s.d == 6 ? "no" : "na"} ${s.n.toLowerCase()}${hora > 0 ? `, às ${hm(hora)}` : ""}`;
  $("#frase").textContent = s ? `Quero treinar ${s.a.toLowerCase()} ${p}.` : "Toque em um dia para ver o treino e combinar.";
  a.dataset.zap = s ? `Olá! Vi o site da Ritmo & Força e quero treinar ${s.a.toLowerCase()} ${p}.` : "Olá! Vi o site da Ritmo & Força e quero saber dos treinos da semana."; zap(a);
}
frase(); mede(); addEventListener("resize", mede);

/* entradas */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("v"); io.unobserve(e.target); } }), { threshold: .15 });
$$("[data-v]").forEach((e) => calmo ? e.classList.add("v") : io.observe(e));
})();
