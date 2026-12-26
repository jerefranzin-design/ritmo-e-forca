(() => {
const ZAP = "5518982026561"; // vazio: os botões levam ao Instagram
const INSTA = "https://www.instagram.com/ritmoeforcaacademia/";
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
document.documentElement.classList.add("js");
const zap = (a) => { a.href = ZAP ? `https://wa.me/${ZAP}?text=${encodeURIComponent(a.dataset.zap)}` : INSTA; a.target = "_blank"; a.rel = "noopener"; };
$$("[data-zap]").forEach(zap);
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

/* entradas */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("v"); io.unobserve(e.target); } }), { threshold: .15 });
$$("[data-v]").forEach((e) => calmo ? e.classList.add("v") : io.observe(e));
})();
/* o que tem: os itens entram uma vez */
;(()=>{const s=document.querySelector(".oq"),g=s&&s.querySelector(".oq__g");if(!g||!("IntersectionObserver" in window))return;s.classList.add("esp");const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){o.disconnect();s.classList.remove("esp")}},{threshold:.12});o.observe(g)})();
/* barra do topo: logo pequena depois da logo grande e menu de tela cheia no celular */
;(()=>{const b=document.querySelector(".bx"),h=b.querySelector(".bx__h"),m=document.getElementById("bx-menu"),t=document.querySelector(".topo"),a=v=>{m.hidden=!v;h.setAttribute("aria-expanded",v);h.setAttribute("aria-label",v?"Fechar menu":"Abrir menu");document.body.style.overflow=v?"hidden":"";r()},r=()=>b.classList.toggle("on",!m.hidden||scrollY>t.offsetHeight*.6);h.addEventListener("click",()=>a(m.hidden));m.querySelectorAll("a").forEach(x=>x.addEventListener("click",()=>a(false)));addEventListener("keydown",e=>{if(e.key=="Escape"&&!m.hidden){a(false);h.focus()}});matchMedia("(min-width:901px)").addEventListener("change",e=>{if(e.matches&&!m.hidden)a(false)});addEventListener("scroll",r,{passive:true});r()})();
