/* Tela do simulador. Contas: Simulador (simulador.js) sobre o motor (motor.js). */
{
const M = window.Motor, S = window.Simulador, LT = window.Leitor;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = (v) => (Math.abs(v) < 0.005 ? 0 : v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const brl0 = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const num = (v, d = 0) => (+v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v, d = 0) => num(v * 100, d) + "%";
const meses = (m) => { if (m == null) return "mais de 30 anos"; const a = Math.floor(m / 12), r = m % 12; return (a ? `${a} ${a > 1 ? "anos" : "ano"}` : "") + (a && r ? " e " : "") + (r ? `${r} ${r > 1 ? "meses" : "mês"}` : ""); };
const radio = (n) => document.querySelector(`input[name=${n}]:checked`)?.value;
const setRadio = (n, v) => { const el = document.querySelector(`input[name=${n}][value="${v}"]`); if (el) el.checked = true; };
const nb = (id, d = 0) => { const x = parseFloat(String($(id).value).replace(",", ".")); return Number.isFinite(x) ? x : d; };
const use = (n) => (window.claude && typeof window.claude.use === "function" ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
const hoje = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; };

const CLASSE = { residencial: "Residencial", comercial: "Comercial", industrial: "Industrial", rural: "Rural" };
const LIG = { mono: "monofásica", bi: "bifásica", tri: "trifásica" };
const PERFIL = { novo: "sistema novo", gd2: "GD II", gd1: "GD I" };
const COR = { hc_fp: "var(--c-min)", hc_i: "var(--c-int)", hc_p: "var(--c-dem)", bandeira: "#d4a017", minimo: "var(--c-min)", fp: "var(--c-min)", p: "var(--c-dem)", demanda: "#7b8bb0", fiob: "var(--c-fiob)", icms: "var(--c-icms)", federais: "var(--c-fed)", ecr: "var(--c-ecr)", reservado: "#9aa9c4", cip: "var(--c-cip)" };
const CURTO = { hc_fp: "Fora ponta", hc_i: "Intermediário", hc_p: "Ponta", bandeira: "Bandeira", minimo: "Mínimo", fp: "Fora ponta", p: "Ponta", demanda: "Demanda", fiob: "Fio B", icms: "ICMS", federais: "Tributos", ecr: "ECR", reservado: "Reservado", cip: "Iluminação" };
const MERCADO = { CELESC: [184818, 2132756.51], "COPEL-DIS": [353290, 6964045.33] };

/* ---------------- distribuidoras ---------------- */
$("dist").innerHTML = ["SC", "PR"].map((uf) => `<optgroup label="${uf === "SC" ? "Santa Catarina" : "Paraná"}">` +
  S.DISTRIBUIDORAS.filter((d) => d.uf === uf).map((d) => `<option value="${esc(d.id)}">${esc(d.nome)}${d.coop ? (d.id.startsWith("C") ? " (cooperativa)" : "") : ""}</option>`).join("") + "</optgroup>").join("");
$("batModelo").innerHTML = S.BATERIAS.map((b) => `<option value="${b.id}">${esc(b.nome)}</option>`).join("");

/* ---------------- estado ---------------- */
const CHAVE = "solturi-simulador-v2";
const CAMPOS = ["cliente", "endereco", "uc", "consultor", "dist", "consumo", "reservado", "descRes", "fp", "ponta", "demContr", "demMed", "geracao", "diurno", "simultNum", "inicioComp", "cipSem", "cipCom", "fator", "cbs", "pis", "invest", "entrada", "prazo", "parcela", "carencia", "taxa", "batModelo", "batUtil", "batEfic", "hcP", "hcI", "hcFP", "hcSimNum", "hcProd", "arbInvest", "arbPerda"];
const RADIOS = ["classe", "tensao", "modal", "lig", "perfil", "ano", "forma", "bandeira", "batModo"];
const CHECKS = ["irrigante", "semEcr", "usarTaxa", "batRel", "simultManual", "beneficiaria", "hc", "hcSimEditado"];
let batQtd = 0;
function ler() {
  const st = {}; for (const k of CAMPOS) st[k] = $(k).value; for (const r of RADIOS) st[r] = radio(r); for (const c of CHECKS) st[c] = $(c).checked;
  st.batQtd = batQtd;
  return st;
}
function salvar(st) { try { localStorage.setItem(CHAVE, JSON.stringify(st)); } catch (e) {} }
function aplicarEstado(st) {
  for (const k of CAMPOS) if (st[k] != null) $(k).value = st[k];
  for (const r of RADIOS) if (st[r]) setRadio(r, st[r]);
  for (const c of CHECKS) $(c).checked = !!st[c];
  sincronizarSimult();
  batQtd = st.batQtd || 0;
  if (!S.BATERIAS.some((b) => b.id === $("batModelo").value)) { $("batModelo").value = S.BATERIAS[0].id; $("batUtil").value = S.BATERIAS[0].util; }
  if (!$("batUtil").value) $("batUtil").value = (S.BATERIAS.find((b) => b.id === $("batModelo").value) || S.BATERIAS[0]).util;
}
/* consumo simultâneo: segue o consumo de dia, a não ser que o consultor marque "Informar manual";
   na unidade beneficiária (sistema em outra unidade) é sempre 0% */
function sincronizarSimult() {
  const benef = $("beneficiaria").checked, manual = $("simultManual").checked && !benef, diurno = nb("diurno", 50);
  if (benef) $("simultNum").value = 0;
  else if (!manual) $("simultNum").value = diurno;
  $("simult").value = Math.min(100, Math.max(0, nb("simultNum")));
  $("simult").disabled = $("simultNum").disabled = !manual;
  // Tarifa Hora Certa: na beneficiária não há geração no local (o cálculo usa 0%; o valor digitado fica guardado)
  $("hcSim").value = Math.min(100, Math.max(0, nb("hcSimNum")));
  $("hcSim").disabled = $("hcSimNum").disabled = benef;
  $("simultManual").disabled = benef;
  $("dicaBenef").classList.toggle("esconde", !benef);
  $("dicaSimult").textContent = benef ? "Unidade beneficiária: todo o consumo passa pelo medidor e é compensado com os créditos que vêm da unidade geradora."
    : manual ? "Do consumo total, quanto acontece enquanto o sol gera. Essa energia não passa pelo medidor: não paga Fio B, ICMS, tributos nem ECR."
    : `Igual ao consumo de dia (${diurno}%). Essa energia não passa pelo medidor: não paga Fio B, ICMS, tributos nem ECR. Para usar outro valor, marque Informar manual.`;
}
$("batUtil").value = S.BATERIAS[0].util;
const PADRAO = ler();
function restaurar() {
  let st; try { st = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { st = null; }
  if (st) aplicarEstado(st);
}

/* ---------------- entrada do simulador ---------------- */
function cenarioPR(st) {
  if (st.perfil === "novo") return "isenta";
  if (st.inicioComp) { const [y, m] = st.inicioComp.split("-").map(Number); return (+st.ano - y) * 12 + (1 - m) >= 48 ? "tributada" : "isenta"; }
  return M.cenarioSugerido("copel", st.perfil);
}
function entrada(st) {
  const d = S.DIST[st.dist], grupo = st.tensao === "mt" && st.modal === "verde" ? "A" : "B";
  const e = {
    grupo, dist: st.dist, perfil: st.perfil, ano: +st.ano, fatorEcr: st.semEcr ? 0 : nb("fator", 52.4) / 100, cbsIbs: nb("cbs", 10.5) / 100,
    geracao: Math.max(0, nb("geracao")), simult: Math.min(100, Math.max(0, nb("simultNum"))) / 100, noturno: (100 - nb("diurno", 50)) / 100,
    cosipSem: Math.max(0, nb("cipSem")), cosipCom: st.cipCom === "" ? Math.max(0, nb("cipSem")) : Math.max(0, nb("cipCom")),
    bandeira: (S.BANDEIRAS.find((b) => b.id === st.bandeira) || S.BANDEIRAS[0]).valor,
  };
  if (st.pis !== "" && +st.ano < 2027) e.pisCofins = nb("pis") / 100;
  if (d.uf === "PR") e.cenario = cenarioPR(st);
  if (grupo === "A") Object.assign(e, { fp: Math.max(0, nb("fp")), p: Math.max(0, nb("ponta")), demContr: Math.max(0, nb("demContr")), demMed: st.demMed === "" ? undefined : Math.max(0, nb("demMed")), classe: st.classe });
  else Object.assign(e, { classe: st.classe, consumo: Math.max(0, nb("consumo")), ligacao: st.tensao === "mt" ? "tri" : st.lig,
    reservado: st.classe === "rural" && st.irrigante ? Math.max(0, nb("reservado")) : 0, descReservado: nb("descRes", 60) / 100 });
  if (st.hc && grupo === "B") {
    const postos = { P: Math.max(0, nb("hcP")), I: Math.max(0, nb("hcI")), FP: Math.max(0, nb("hcFP")) }, sh = S.partilha(postos);
    const simFP = st.beneficiaria ? 0 : Math.min(100, Math.max(0, nb("hcSimNum"))) / 100;
    Object.assign(e, { hc: true, postos, simFP, beneficiaria: !!st.beneficiaria, simult: sh.FP * simFP });
    e.noturno = 1 - e.simult;
  }
  return e;
}
const consumoTotal = (e) => (e.grupo === "A" ? e.fp + e.p : e.consumo);

/* ---------------- interface que depende das escolhas ---------------- */
function ajustarTela(st) {
  const mt = st.tensao === "mt", verde = mt && st.modal === "verde", d = S.DIST[st.dist], t = S.TAR[st.dist];
  $("grupoModal").classList.toggle("esconde", !mt);
  $("grupoLig").classList.toggle("esconde", mt);
  $("grupoConsB").classList.toggle("esconde", verde);
  $("grupoConsA").classList.toggle("esconde", !verde);
  $("grupoIrrig").classList.toggle("esconde", st.classe !== "rural" || verde);
  $("grupoRes").classList.toggle("esconde", !st.irrigante);
  const a26 = document.querySelector("input[name=ano][value='2026']");
  a26.disabled = st.perfil === "novo"; if (a26.disabled && a26.checked) { setRadio("ano", "2027"); st.ano = "2027"; }
  $("grupoInicio").classList.toggle("esconde", !(d.uf === "PR" && st.perfil !== "novo"));
  if (d.uf === "PR" && st.perfil !== "novo") $("dicaInicio").textContent = (st.inicioComp ? "" : "Sem o mês, vale a sugestão. ") + (cenarioPR(st) === "tributada" ? `Em janeiro de ${st.ano} já passou de 48 meses: TE compensada paga ICMS.` : "Dentro dos 48 meses: TE compensada isenta de ICMS.");
  $("grupoCbs").classList.toggle("esconde", +st.ano < 2027);
  $("grupoPis").classList.toggle("esconde", +st.ano >= 2027);
  $("pis").placeholder = num((d.uf === "SC" ? M.dados.celesc : M.dados.copel).pis_cofins_2026.aliquota * 100, 2) + " (padrão)";
  $("fator").disabled = st.semEcr;
  $("dicaDist").textContent = `${d.uf} · tarifas ANEEL REH ${t.reh}, vigentes até ${t.fim.split("-").reverse().join("/")}`;
  $("grupoFin").classList.toggle("esconde", st.forma === "vista");
  $("grupoEntrada").classList.toggle("esconde", st.forma !== "entrada");
  $("grupoTaxa").classList.toggle("esconde", !st.usarTaxa);
  $("parcela").disabled = st.usarTaxa;
  const diurno = nb("diurno", 50);
  $("perfilTxt").textContent = `${diurno}% dia · ${100 - diurno}% noite`;
  const s = nb("simultNum");
  ajustarHC(st, mt && st.modal === "verde");
  $("alertaSimult").classList.toggle("esconde", s <= diurno);
  $("alertaSimult").textContent = `O consumo simultâneo (${s}%) está acima do consumo diurno (${diurno}%). Confira os dois valores.`;
}

/* ---------------- Tarifa Hora Certa: tela ---------------- */
const hcLigada = (st) => !!st.hc && !(st.tensao === "mt" && st.modal === "verde");
function ajustarHC(st, verde) {
  const on = !!st.hc, aplica = on && !verde, d = S.DIST[st.dist];
  $("btnHC").setAttribute("aria-pressed", on);
  $("btnHC").textContent = on ? "Tarifa Hora Certa ligada" : "Tarifa Hora Certa";
  $("hcFaixa").classList.toggle("esconde", !on);
  $("grupoHC").classList.toggle("esconde", !aplica);
  $("grupoDiurno").classList.toggle("esconde", aplica);
  $("grupoSimult").classList.toggle("esconde", aplica);
  $("t-horacerta").classList.toggle("esconde", !aplica);
  if (!aplica && $("t-horacerta").getAttribute("aria-selected") === "true") abrirAba("economia");
  if (!aplica) return;
  const h = S.horarios(st.dist);
  $("hcHorario").textContent = `${d.nome}, dias úteis: ponta ${h.p}; intermediário ${h.i}; fora de ponta nas demais horas. Sábados, domingos e feriados nacionais: tudo fora de ponta.` + (h.confirmar ? ` Horário suposto igual ao da ${d.uf === "SC" ? "Celesc" : "Copel"}: confira na fatura ou na distribuidora.` : "");
  const P = Math.max(0, nb("hcP")), I = Math.max(0, nb("hcI")), FP = Math.max(0, nb("hcFP")), soma = P + I + FP;
  const sh = S.partilha({ P, I, FP });
  $("hcBarra").innerHTML = [["FP", "var(--c-min)"], ["I", "var(--c-int)"], ["P", "var(--c-dem)"]].map(([k, c]) => `<i style="width:${sh[k] * 100}%;background:${c}"></i>`).join("");
  const ok = Math.abs(soma - 100) < 0.05;
  $("hcSoma").classList.toggle("esconde", ok);
  $("hcSoma").textContent = soma > 0 ? `A soma dos postos é ${num(soma, 1)}%. O cálculo usa as proporções (${pct(sh.P, 1)} ponta, ${pct(sh.I, 1)} intermediário, ${pct(sh.FP, 1)} fora de ponta). Ajuste para fechar 100%.` : "Informe a parte do consumo em cada posto.";
  const C = Math.max(0, nb("consumo")), sim = st.beneficiaria ? 0 : Math.min(100, Math.max(0, nb("hcSimNum"))) / 100;
  const kFP = C * sh.FP, kSim = kFP * sim;
  $("hcDicaSim").textContent = st.beneficiaria
    ? "Unidade beneficiária: sem geração no local, todo o consumo passa pelo medidor e é compensado com os créditos que vêm da geradora (gerados no fora de ponta)."
    : `${num(kSim)} kWh por mês na hora do sol (${pct(C ? kSim / C : 0)} do consumo total): não passam pelo medidor. Os outros ${num(kFP - kSim)} kWh fora de ponta (noite, madrugada e fins de semana sem sol) vêm da rede e são compensados sem conversão.`;
  $("hcDicaBase").textContent = "A conta sem solar também é calculada na Tarifa Hora Certa, com o mesmo consumo por posto: a economia compara as duas contas no mesmo faturamento. A conta de hoje, na convencional, aparece na aba Hora Certa.";
}

/* ---------------- economia ---------------- */
let ult = null;
function calcular() {
  sincronizarSimult();
  const st = ler();
  ajustarTela(st);
  salvar(st);
  const e = entrada(st);
  const C = consumoTotal(e);
  if (!(C > 0)) { $("pctEco").innerHTML = `—<small>informe o consumo</small>`; ult = null; $("ecoBatBox").classList.add("esconde"); return; }
  let r, rSem;
  try { r = S.calc(e); rSem = S.calc({ ...e, fatorEcr: 0 }); } catch (err) { $("heroiRot").textContent = err.message; return; }
  ult = { st, e, r, rSem };
  $("dicaGer").textContent = st.beneficiaria
    ? (e.geracao > 0 ? `Créditos destinados a esta unidade: cobrem ${pct(e.geracao / C)} do consumo.` + (r.kwh.sobra > 1 ? ` Sobram ${num(r.kwh.sobra)} kWh por mês.` : "") : "Informe quantos kWh por mês a unidade geradora vai destinar a esta unidade.")
    : e.geracao > 0 ? `A geração cobre ${pct(e.geracao / C)} do consumo.` + (r.kwh.sobra > 1 ? ` Sobram ${num(r.kwh.sobra)} kWh de créditos por mês.` : "") : "Informe a geração média do sistema ofertado.";
  $("painelSimult").classList.toggle("esconde", !!st.beneficiaria);
  const av = $("avisoClasse"), est = [];
  if (st.tensao === "mt" && st.modal === "verde") est.push("Grupo A verde é estimativa (modelo simplificado, conferido com uma fatura sem Fio B de ponta)." + (st.hc ? " A Tarifa Hora Certa vale para a baixa tensão; o Grupo A verde já é horário." : ""));
  if (e.hc && st.tensao === "mt") est.push("Grupo A optante pelo B na Tarifa Hora Certa: enquadramento a confirmar (a norma trata dos subgrupos B1, B2 e B3).");
  if (e.hc && S.DIST[st.dist].coop) est.push(`${S.DIST[st.dist].nome}: tarifa Hora Certa oficial da ANEEL (REH ${S.TAR[st.dist].reh}).`);
  if (st.tensao === "mt" && st.modal === "optante") est.push("Optante pelo Grupo B: conta calculada com a tarifa do Grupo B e ligação trifásica.");
  if (S.DIST[st.dist].coop) est.push(`${S.DIST[st.dist].nome}: tarifa oficial da ANEEL; ICMS e PIS/Cofins supostos iguais aos da Celesc.`);
  av.classList.toggle("esconde", !est.length); av.textContent = est.join(" ");

  // baterias primeiro: com "Com bateria" marcado, a aba Economia mostra a conta com as baterias
  renderBaterias();
  const vb = vistaBateria();
  ult.vb = vb; ult.rv = vb ? vb.r : r;
  sincronizarEcoBat();
  const rv = ult.rv;
  renderHeroi(st, e, rv, vb);
  renderBarras(rv);
  renderCards(st, e, rv, vb ? vb.rSem : rSem);
  renderBandeiras(st, e);
  renderFluxo(e, rv, vb ? r : null);
  renderTabela(e, rv);
  ult.curva = [];
  const comBat = vb ? (x) => ({ ...x, bat: S.energiaBateria(x, vb.bat, vb.q, vb.efic) }) : (x) => x;
  for (let s = 0; s <= 100; s += 5) { try { const x = S.calc(comBat(e.hc ? { ...e, simFP: s / 100, simult: S.partilha(e.postos).FP * s / 100 } : { ...e, simult: s / 100 })); ult.curva.push({ s, v: x.pct }); } catch (err) {} }
  $("simultSub").textContent = e.hc ? "Percentual de economia conforme a parte do consumo fora de ponta que acontece com o sol gerando, na Tarifa Hora Certa." : "Percentual de economia conforme o consumo simultâneo, com os demais dados iguais.";
  desenharSimult();
  if (e.hc) renderHC();
  renderRetorno();
  renderCalculo(st);
  renderCfgEfeito();
  $("bfPct").textContent = pct(rv.pct);
  $("bfConta").textContent = `${brl(rv.semSolar)} → ${brl(rv.total)}`;
}
/* economia com bateria na aba Economia: vale com a bateria carregando com o solar e "Com bateria" marcado */
function vistaBateria() {
  if (!bateriaNaConta()) return null;
  const { bat, efic } = ultBat, q = batQtd, l = ultBat.tb.linhas[q];
  const eb = { ...ult.e, bat: S.energiaBateria(ult.e, bat, q, efic) };
  return { q, bat, efic, e: eb, r: l.r, base: ultBat.tb.base, rSem: S.calc({ ...eb, fatorEcr: 0 }) };
}
function sincronizarEcoBat() {
  const pode = !!(ult && modoBat() === "solar" && !ult.st.beneficiaria && batQtd > 0 && ultBat);
  $("ecoBatBox").classList.toggle("esconde", !pode);
  if (!pode) return;
  setRadio("ecoBat", $("batRel").checked ? "com" : "sem");
  $("ecoBatCom").textContent = `Com ${batQtd} ${batQtd > 1 ? "baterias" : "bateria"}`;
}

function nomeLinha(l, r) {
  if (l.id === "minimo") return r.kwh.naoCompensado > (r.K || 0) + 1e-6 ? "Energia da rede não compensada (tarifa cheia)" : "Custo de disponibilidade (mínimo)";
  return l.nome;
}
function renderHeroi(st, e, r, vb) {
  const qb = vb ? `${vb.q} ${vb.q > 1 ? "baterias" : "bateria"}` : "";
  $("heroiRot").textContent = `Economia na conta de luz em ${st.ano}` + (e.hc ? " · Tarifa Hora Certa" : "") + (vb ? ` · com ${qb}` : "");
  $("kSem").textContent = e.hc ? "Sem solar, na Hora Certa" : "Sem energia solar";
  $("kCom").textContent = vb ? (e.hc ? "Com solar e bateria, na Hora Certa" : "Com solar e bateria") : e.hc ? "Com solar, na Hora Certa" : "Com energia solar";
  $("pctEco").innerHTML = `${esc(pct(r.pct))}<small>de economia</small>`;
  $("vSem").textContent = brl(r.semSolar) + "/mês";
  $("vCom").textContent = brl(r.total) + "/mês";
  $("vEco").textContent = brl(r.economia) + "/mês";
  $("kEco").textContent = `Economia por mês · ${brl(r.economia * 12)} por ano`;
  const d = S.DIST[st.dist];
  const pills = [`${d.nome} · ${CLASSE[st.classe]}`, e.grupo === "A" ? `A4 verde · ${num(e.fp + e.p)} kWh` : `${num(e.consumo)} kWh/mês`, st.beneficiaria ? `${num(e.geracao)} kWh de créditos` : `geração ${num(e.geracao)} kWh`, st.beneficiaria ? "unidade beneficiária" : e.hc ? `${num(e.simFP * 100)}% do fora ponta simultâneo` : `${num(e.simult * 100)}% simultâneo`, PERFIL[st.perfil]].concat(e.hc ? ["Tarifa Hora Certa", `ponta ${pct(r.sh.P)} · interm. ${pct(r.sh.I)} · fora ${pct(r.sh.FP)}`] : []).concat(vb ? [`${qb} WEG`] : []).concat(st.bandeira !== "verde" ? ["bandeira " + (S.BANDEIRAS.find((b) => b.id === st.bandeira)?.nome || "").toLowerCase()] : []);
  $("pilulas").innerHTML = pills.map((t) => `<span class="pil">${esc(t)}</span>`).join("");
}
function renderBarras(r) {
  const ids = r.linhas.filter((l) => !["consumo", "creditos"].includes(l.id)).map((l) => l.id);
  const L = Object.fromEntries(r.linhas.map((l) => [l.id, l]));
  const w = (v) => (r.semSolar > 0 ? Math.max(0, (v / r.semSolar) * 100) : 0);
  $("barras").innerHTML =
    `<div class="br"><span class="bl">Sem solar</span><div class="bt"><i style="width:100%;background:var(--c-cip)"></i></div><b class="bv num">${esc(brl(r.semSolar))}</b></div>` +
    `<div class="br"><span class="bl">Com solar</span><div class="bt">${ids.map((id) => `<i title="${esc(CURTO[id] || id)}" style="width:${w(L[id].valor)}%;background:${COR[id] || "#999"}"></i>`).join("")}</div><b class="bv num">${esc(brl(r.total))}</b></div>`;
  $("legenda").innerHTML = ids.filter((id) => L[id].valor > 0).map((id) => `<span><i style="background:${COR[id] || "#999"}"></i>${esc(id === "minimo" && r.kwh.naoCompensado > (r.K || 0) + 1e-6 ? "Rede" : id === "federais" ? L.federais.nome : CURTO[id] || id)} <b class="num">${esc(brl(L[id].valor))}</b></span>`).join("");
}
function renderCards(st, e, r, rSem) {
  const L = Object.fromEntries(r.linhas.map((l) => [l.id, l])), comp = r.kwh.compensado;
  const ecrAplica = st.perfil !== "gd1" && +st.ano >= 2027;
  const parc = M.PARCELA_FIO_B[+st.ano] * 100;
  if (e.hc) {
    const pk = r.porKwh, kp = r.kwh.postos, r6 = (v) => num(v, 4);
    $("cards").innerHTML = [
      { id: "fiob", k: "Fio B", v: L.fiob.valor, d: st.perfil === "gd1" ? "GD I não paga Fio B até 2045." : `${parc}% do Fio B de cada posto: R$ ${r6(pk.fioB)} fora ponta, ${r6(pk.fioBI)} intermediário e ${r6(pk.fioBP)} ponta, por kWh compensado.` },
      { id: "icms", k: "ICMS", v: L.icms.valor, d: "Sobre a TUSD de cada posto compensado: a ponta paga mais ICMS por kWh." },
      { id: "ecr", k: "ECR", v: L.ecr.valor, ecr: true, d: !ecrAplica ? (st.perfil === "gd1" ? "GD I não paga ECR nestas distribuidoras." : "O ECR começa em janeiro de 2027.") : st.semEcr ? "Simulação sem ECR." : `Fator de ${num(nb("fator", 52.4), 1)}% sobre a TUSD + TE SCEE − Fio B de cada posto.` },
      { id: "hc_p", k: "Créditos na ponta", v: null, txt: r.fa.P < 0.9999 ? `${num(1 / r.fa.P, 2)} kWh` : "1 kWh", d: r.fa.P < 0.9999 ? `de crédito gerado fora de ponta para cada kWh consumido na ponta. ${num(kp.P.comp)} kWh de ponta compensados usaram ${num(kp.P.creditos)} kWh de crédito.` : `Na ${S.DIST[st.dist].nome} a TE é igual nos postos: o crédito vale o mesmo na ponta.` },
    ].map((c) => `<div class="card${c.ecr ? " ecr" : ""}"><div class="k"><i style="background:${COR[c.id]}"></i>${c.k}${c.ecr && ecrAplica && !st.semEcr ? ' <span class="selo">prévia</span>' : ""}</div><div class="v num">${esc(c.txt ?? brl(c.v))}</div><div class="d">${esc(c.d)}</div></div>`).join("");
    return;
  }
  $("cards").innerHTML = [
    { id: "fiob", k: "Fio B", v: L.fiob.valor, d: st.perfil === "gd1" ? "GD I não paga Fio B até 2045." : e.grupo === "A" ? `No Grupo A verde o Fio B fica na ponta: ${num(r.kwh.compP || 0, 1)} kWh de ponta compensados (${parc}% em ${st.ano}).` : `Sobre ${num(comp, 1)} kWh compensados (${parc}% do Fio B em ${st.ano}).` },
    { id: "icms", k: "ICMS", v: L.icms.valor, d: `Sobre a energia compensada. O ICMS da parte que paga tarifa cheia está dentro dela.` },
    { id: "ecr", k: "ECR", v: L.ecr.valor, ecr: true, d: !ecrAplica ? (st.perfil === "gd1" ? "GD I não paga ECR nestas distribuidoras." : "O ECR começa em janeiro de 2027.") : st.semEcr ? "Simulação sem ECR." : `Fator de ${num(nb("fator", 52.4), 1)}%. Sem ECR a conta seria ${brl(rSem.total)}.` },
  ].map((c) => `<div class="card${c.ecr ? " ecr" : ""}"><div class="k"><i style="background:${COR[c.id]}"></i>${c.k}${c.ecr && ecrAplica && !st.semEcr ? ' <span class="selo">prévia</span>' : ""}</div><div class="v num">${esc(brl(c.v))}</div><div class="d">${esc(c.d)}</div></div>`).join("");
}
const COR_BAND = { verde: "#2f9e6b", amarela: "#e0b31a", vermelha1: "#d9502b", vermelha2: "#a5281b" };
function renderBandeiras(st, e) {
  const cmp = S.comparaBandeiras(e);
  ult.bandeiras = cmp;
  const max = Math.max(...cmp.map((b) => b.sem), 1);
  $("bandeiras").innerHTML = `<div class="lb cab"><span>Bandeira</span><span>Sem solar</span><span>Com solar</span><span>Fica no bolso</span></div>` +
    cmp.map((b) => `<div class="lb${b.id === st.bandeira ? " sel" : ""}"><span class="nm"><i style="background:${COR_BAND[b.id]}"></i>${esc(b.nome)}</span>` +
      `<span class="vv"><small class="ml">Sem solar</small><span class="num">+ ${esc(brl(b.sem))}/mês</span><u style="width:${Math.max(2, (b.sem / max) * 100)}%"></u></span>` +
      `<span class="vv"><small class="ml">Com solar</small><span class="num">+ ${esc(brl(b.com))}/mês</span><u class="c" style="width:${Math.max(2, (b.com / max) * 100)}%"></u></span>` +
      `<span class="pr"><small class="ml">Fica no bolso</small>${b.id === "verde" ? "—" : esc(brl(b.sem - b.com)) + "/mês"}</span></div>`).join("");
}
function renderFluxo(e, r, base) {
  if (e.hc) return renderFluxoHC(e, r);
  const k = r.kwh, C = consumoTotal(e), comp = k.compensado, cheia = Math.max(0, k.rede - comp);
  const hora = Math.min(base ? base.kwh.naHora : k.naHora, C), daBat = base ? Math.max(0, C - hora - k.rede) : 0;
  const partes = [
    { q: hora, cor: "var(--c-hora)", t: "Usado na hora do sol", d: "não passa pelo medidor" },
    { q: daBat, cor: "var(--c-bat)", t: "Da bateria", d: "guardado de dia, usado à noite" },
    { q: comp, cor: "var(--c-fiob)", t: "Da rede, compensado", d: "paga Fio B, ICMS, tributos e ECR" },
    { q: cheia, cor: "var(--c-icms)", t: "Da rede, tarifa cheia", d: r.minimoAplicado && cheia <= (r.K || 0) + 1e-6 ? "custo de disponibilidade" : "a geração não cobre" },
  ].filter((p) => p.q > 0.05);
  $("fluxoBar").innerHTML = partes.map((p) => { const w = (p.q / C) * 100; return `<i style="width:${w}%;background:${p.cor}">${w >= 12 ? Math.round(w) + "%" : ""}</i>`; }).join("");
  $("fluxoLeg").innerHTML = partes.map((p) => `<div><i style="background:${p.cor}"></i><span><b>${num(p.q)} kWh</b> ${esc(p.t)}<br><span class="mut">${esc(p.d)}</span></span></div>`).join("") +
    (k.sobra > 1 ? `<div><i style="background:var(--c-bat)"></i><span><b>${num(k.sobra)} kWh</b> de créditos sobram<br><span class="mut">ficam guardados por 60 meses</span></span></div>` : "");
  $("fluxoTit").textContent = `Para onde vão os ${num(C)} kWh do mês`;
}
function renderFluxoHC(e, r) {
  const k = r.kwh, C = e.consumo, kp = k.postos, cheia = Math.max(0, k.rede - k.compensado);
  const partes = [
    { q: k.simultaneo, cor: "var(--c-hora)", t: "Usado na hora do sol", d: "fora de ponta, não passa pelo medidor" },
    { q: k.bateria, cor: "var(--c-bat)", t: "Da bateria", d: "primeiro na ponta" },
    { q: kp.FP.comp, cor: "var(--c-fiob)", t: "Fora ponta, compensado", d: "1 kWh de crédito por kWh" },
    { q: kp.I.comp, cor: "var(--c-int)", t: "Intermediário, compensado", d: r.fa.I < 0.9999 ? `${num(kp.I.creditos)} kWh de crédito` : "1 kWh de crédito por kWh" },
    { q: kp.P.comp, cor: "var(--c-dem)", t: "Ponta, compensado", d: r.fa.P < 0.9999 ? `usou ${num(kp.P.creditos)} kWh de crédito` : "1 kWh de crédito por kWh" },
    { q: cheia, cor: "var(--c-icms)", t: "Da rede, tarifa cheia", d: r.minimoAplicado && cheia <= (r.K || 0) + 1e-6 ? "custo de disponibilidade" : "a geração não cobre" },
  ].filter((p) => p.q > 0.05);
  $("fluxoBar").innerHTML = partes.map((p) => { const w = (p.q / C) * 100; return `<i style="width:${w}%;background:${p.cor}">${w >= 12 ? Math.round(w) + "%" : ""}</i>`; }).join("");
  $("fluxoLeg").innerHTML = partes.map((p) => `<div><i style="background:${p.cor}"></i><span><b>${num(p.q)} kWh</b> ${esc(p.t)}<br><span class="mut">${esc(p.d)}</span></span></div>`).join("") +
    (k.sobra > 1 ? `<div><i style="background:var(--c-bat)"></i><span><b>${num(k.sobra)} kWh</b> de créditos sobram<br><span class="mut">ficam guardados por 60 meses</span></span></div>` : "");
  $("fluxoTit").textContent = `Para onde vão os ${num(C)} kWh do mês, por posto`;
}
function renderTabela(e, r) {
  const conf = r.aConfirmar, idx = Object.fromEntries(conf.map((c, i) => [c.id, i + 1]));
  const marca = (l) => (l.aConfirmar?.length ? `<sup class="ac" title="A confirmar">${l.aConfirmar.map((a) => idx[a]).filter(Boolean).join(",")}</sup>` : "");
  const qtd = (l) => (l.id === "cip" || !l.qtd ? "—" : num(l.qtd, l.id === "demanda" ? 0 : 1));
  const tar = (l) => (l.tarifa == null || !l.tarifa ? "—" : num(Math.abs(l.tarifa), l.id === "demanda" ? 2 : 6));
  $("tabela").innerHTML = `<thead><tr><th>Item da conta</th><th class="n">${e.grupo === "A" ? "kWh ou kW" : "kWh"}</th><th class="n">R$/un.</th><th class="n">Valor</th></tr></thead><tbody>` +
    r.linhas.map((l) => `<tr class="${["consumo", "creditos"].includes(l.id) || !l.valor ? "mudo" : ""}"><td>${COR[l.id] ? `<span class="sw" style="background:${COR[l.id]}"></span>` : ""}${esc(nomeLinha(l, r))}${marca(l)}</td><td class="n">${qtd(l)}</td><td class="n">${tar(l)}</td><td class="n">${esc(brl(l.valor))}</td></tr>`).join("") +
    `<tr class="tot"><td>Total com solar</td><td></td><td></td><td class="n">${esc(brl(r.total))}</td></tr><tr class="sem"><td>Conta sem solar</td><td></td><td></td><td class="n">${esc(brl(r.semSolar))}</td></tr></tbody>`;
  const fixo = e.hc ? ["Na Tarifa Hora Certa a fatura mostra consumo e créditos de cada posto; eles se anulam e sobram as linhas acima. Valores são estimativa."] : e.grupo === "B" ? ["Consumo da rede e créditos se anulam na fatura; o que sobra são as linhas abaixo deles."] : [];
  $("avisos").innerHTML = [...r.avisos.map((t) => t.replace(/(\d)\.(\d)/g, "$1,$2")), ...fixo, `Tarifas ${r.regra.ato.replace("REH ANEEL", "REH")}, vigentes até ${r.regra.vig_fim.split("-").reverse().join("/")}.`].map((t) => `<li>${esc(t)}</li>`).join("");
  $("confWrap").classList.toggle("esconde", !conf.length);
  $("aConfirmar").innerHTML = conf.map((c) => `<li>${esc(c.texto)} <b>Adotado: ${esc(c.padrao)}.</b></li>`).join("");
}

/* ---------------- aba Hora Certa ---------------- */
function renderHC() {
  if (!ult || !ult.e.hc) return;
  const { st, e, r } = ult, d = S.DIST[st.dist], k = r.kwh, C = e.consumo, ano = +st.ano;
  // enquadramento
  const lista = [];
  let txt;
  if (st.perfil === "novo") {
    txt = `Sistema novo: com a geração ligada a partir de 05/04/2027 (90 dias depois da publicação da resolução; data indicada pela ANEEL, a conferir no ato definitivo), a unidade entra na Tarifa Hora Certa qualquer que seja o consumo, sem opção de tarifa plana.`;
    if (st.beneficiaria) lista.push("Unidade beneficiária dos créditos de uma geração nova: também entra na Hora Certa sem opção de saída.");
    const et = S.etapaHC(C);
    lista.push(et ? `Sem solar, com ${num(C)} kWh/mês, o cliente entraria na etapa ${et.etapa} (${et.faixa}) em ${et.inicio}, pela média do ano de ${et.ref}.` : `Sem solar, com ${num(C)} kWh/mês (abaixo de 500), o cliente continuaria na tarifa convencional.`);
    lista.push("Se a geração for ligada antes do marco, vale a regra das unidades que já têm GD: entra pela energia importada da rede, com opção de tarifa plana.");
  } else {
    const imp = k.rede, inj = k.injetado, crit = Math.max(imp, inj), et = S.etapaHC(crit), num = (v) => Math.floor(v + 1e-9).toLocaleString("pt-BR");
    txt = et ? `Sistema existente (${PERFIL[st.perfil]}): pela energia ${inj > imp ? "injetada" : "importada da rede antes da compensação"} (${num(crit)} kWh/mês), entra na etapa ${et.etapa} em ${et.inicio}, pela média do ano de ${et.ref}, depois de pelo menos três ciclos de faturamento informativo.`
      : `Sistema existente (${PERFIL[st.perfil]}): a energia importada da rede (${num(imp)} kWh/mês) e a injetada (${num(inj)} kWh/mês) ficam abaixo de 500 kWh/mês. O cliente continua na convencional e só vai para a Hora Certa se pedir.`;
    lista.push(st.perfil === "gd1" ? "GD I pode optar pela tarifa plana até 31/12/2045." : "GD II pode optar pela tarifa plana temporária por até três anos na etapa (comunicado de 11/12/2026; a NT 14/2026 previa dois anos). Depois volta para a Hora Certa.");
    lista.push("A tarifa plana custa um pouco mais que a convencional (TUSD transporte × 1,08 e TE energia × 1,10) e não é simulada aqui.");
  }
  lista.push("A economia compara a conta sem solar e a conta com solar no mesmo faturamento, as duas na Tarifa Hora Certa e com o mesmo consumo por posto.");
  lista.push("Ficam fora do enquadramento automático: baixa renda (Tarifa Social), desconto social, iluminação pública e pré-pagamento.");
  $("hcEnq").textContent = txt;
  $("hcEnqLista").innerHTML = lista.map((t) => `<li>${esc(t)}</li>`).join("");

  // as quatro contas
  const dif = (a, b) => `${a >= b ? "+" : "−"} ${brl(Math.abs(a - b))}`;
  $("hcFigs").innerHTML = [
    { k: "Sem solar · Hora Certa", v: brl(r.semHC), d: `base da economia; ${dif(r.semHC, r.conv.sem)} contra a convencional`, c: "dest" },
    { k: "Sem solar · convencional", v: brl(r.conv.sem), d: "conta de hoje, para comparação" },
    { k: "Com solar · convencional", v: brl(r.conv.com), d: "se a conta continuasse convencional" },
    { k: "Com solar · Hora Certa", v: brl(r.total), d: `${dif(r.total, r.conv.com)} por mês contra a convencional`, c: "lar" },
  ].map((f) => `<div class="fg ${f.c || ""}"><div class="k">${esc(f.k)}</div><div class="v num">${esc(f.v)}</div><div class="d">${esc(f.d)}</div></div>`).join("");

  // dimensionamento
  let dim = null;
  try { dim = S.dimensionarHC(e); } catch (err) { dim = null; }
  ult.dimHC = dim;
  const prod = Math.max(1, nb("hcProd", 110)), kwp = (g) => num(g / prod, 2);
  const benef = !!st.beneficiaria, gNome = benef ? "créditos" : "geração";
  if (dim && C > 0) {
    $("hcDimFigs").innerHTML = [
      { k: "Na Tarifa Hora Certa", v: `${num(dim.hc)} kWh`, d: "por mês" + (benef ? " de créditos" : ` · ≈ ${kwp(dim.hc)} kWp`), c: "lar" },
      { k: "Na convencional", v: `${num(dim.conv)} kWh`, d: "por mês" + (benef ? " de créditos" : ` · ≈ ${kwp(dim.conv)} kWp`) },
      { k: "Diferença", v: `${dim.extra >= 0 ? "+" : "−"} ${num(Math.abs(dim.extra))} kWh`, d: dim.conv > 0 ? `por mês · ${dim.extra >= 0 ? "+" : "−"}${pct(Math.abs(dim.extra) / dim.conv, 1)}` + (benef ? "" : ` · ≈ ${kwp(Math.abs(dim.extra))} kWp`) : "" },
      { k: benef ? "Créditos informados" : "Geração informada", v: `${num(e.geracao)} kWh`, d: dim.hc > 0 ? `por mês · ${pct(e.geracao / dim.hc)} do necessário na Hora Certa` : "por mês" },
    ].map((f) => `<div class="fg ${f.c || ""}"><div class="k">${esc(f.k)}</div><div class="v num">${esc(f.v)}</div><div class="d">${esc(f.d)}</div></div>`).join("");
    $("hcDimSub").textContent = `${benef ? "Créditos que levam" : "Geração que leva"} a conta ao mínimo, com o mesmo perfil. ` +
      (dim.extraP > 0.5 ? `Na ponta, cada kWh consumido usa ${num(1 / r.fa.P, 2)} kWh de crédito: são ${num(dim.extraP)} kWh/mês a mais só por causa da ponta` + (dim.extraI > 0.5 ? ` e ${num(dim.extraI)} kWh/mês pelo intermediário.` : ".") : `Na ${d.nome} a TE é igual nos três postos: o crédito não perde valor na ponta, mas a ponta compensada paga mais Fio B, ICMS e ECR.`);
    $("hcUsarGer").textContent = `Usar ${num(Math.round(dim.hc))} kWh/mês`;
    $("hcUsarDica").textContent = `Coloca ${num(Math.round(dim.hc))} kWh/mês no campo de ${gNome} e refaz a simulação.`;
    $("hcUsarGer").disabled = Math.abs(Math.round(dim.hc) - e.geracao) < 1;
  }

  // valor de cada kWh por posto
  const v = S.valorPorPosto(e), r4 = (x) => num(x, 4);
  $("hcAnoTab").textContent = st.ano;
  const linhaV = (nome, x, cor) => `<tr><td>${cor ? `<span class="sw" style="background:${cor}"></span>` : ""}${esc(nome)}</td><td class="n">${r4(x.cheia)}</td><td class="n">${r4(x.custo)}</td><td class="n">${r4(x.economia)}</td><td class="n">${num(x.creditos, 2)}</td><td class="n"><b>${r4(x.valorInjetado)}</b></td></tr>`;
  $("hcTabValor").innerHTML = `<thead><tr><th>Onde o kWh é usado</th><th class="n">Tarifa cheia</th><th class="n">Custo compensado</th><th class="n">Economia por kWh</th><th class="n">Crédito por kWh</th><th class="n">Valor do kWh injetado</th></tr></thead><tbody>` +
    `<tr><td><span class="sw" style="background:var(--c-hora)"></span>Na hora do sol</td><td class="n">${r4(v.FP.cheia)}</td><td class="n">0</td><td class="n">${r4(v.FP.cheia)}</td><td class="n">—</td><td class="n"><b>${r4(v.FP.cheia)}</b></td></tr>` +
    linhaV("Fora de ponta", v.FP, "var(--c-min)") + linhaV("Intermediário", v.I, "var(--c-int)") + linhaV("Ponta", v.P, "var(--c-dem)") +
    `<tr class="mudo"><td>Convencional</td><td class="n">${r4(v.conv.cheia)}</td><td class="n">${r4(v.conv.custo)}</td><td class="n">${r4(v.conv.economia)}</td><td class="n">1,00</td><td class="n">${r4(v.conv.valorInjetado)}</td></tr></tbody>`;
  $("hcTabNota").textContent = `R$ por kWh. Na hora do sol o kWh não passa pelo medidor. Custo compensado = Fio B (${st.perfil === "gd1" ? "GD I não paga" : num((M.PARCELA_FIO_B[ano] ?? 1) * 100) + "% em " + ano}) + ICMS + ${ano < 2027 ? "PIS/Cofins" : "CBS + IBS"}` + (st.perfil !== "gd1" && ano >= 2027 && !st.semEcr ? " + ECR" : "") + `. ICMS na alíquota cheia de ${num(v.aliquota * 100)}%. Valor do kWh injetado = economia por kWh ÷ crédito por kWh.`;

  // curva: conta com solar conforme a ponta
  const Ipct = S.partilha(e.postos).I * 100, A0 = k.simultaneo, curP = S.partilha(e.postos).P * 100;
  const maxP = Math.min(100 - Ipct, Math.max(30, Math.ceil((curP + 10) / 5) * 5)), pts = [];
  for (let p = 0; p <= maxP + 1e-9; p += maxP <= 40 ? 2 : 5) {
    const FP = 100 - Ipct - p; if (FP < 0) break;
    const kFP = C * FP / 100, simFP = kFP > 0 ? Math.min(1, A0 / kFP) : 0;
    try { const x = S.calc({ ...e, postos: { P: p, I: Ipct, FP }, simFP, simult: FP / 100 * simFP }); pts.push({ p, hc: x.total, conv: x.conv.com }); } catch (err) {}
  }
  ult.curvaPonta = { pts, cur: curP, curV: r.total, curConv: r.conv.com };
  $("figPontaLeg").innerHTML = `<span><i style="background:var(--lar)"></i>Com solar na Hora Certa</span><span><i style="background:var(--azul2)"></i>Com solar na convencional</span>`;
  desenharPonta();

  // impactos
  const vp = v, fa = r.fa, et = S.etapaHC(C);
  let mover = null;
  const sh = S.partilha(e.postos);
  if (sh.P > 0.011 && !st.beneficiaria) {
    const dlt = 1, FP2 = sh.FP * 100 + dlt, A2 = k.simultaneo + C * dlt / 100;
    try { const x = S.calc({ ...e, postos: { P: sh.P * 100 - dlt, I: sh.I * 100, FP: FP2 }, simFP: Math.min(1, A2 / (C * FP2 / 100)), simult: A2 / C }); mover = (r.total - x.total) / (C * dlt / 100); } catch (err) {}
  }
  const imp = [];
  imp.push(fa.P < 0.9999
    ? `<b>O crédito vale menos na ponta.</b> O que o sistema injeta entra no posto fora de ponta. Usado na ponta, é convertido pela TE Energia (${num(fa.P, 3)}): cada kWh consumido na ponta pede ${num(1 / fa.P, 2)} kWh de crédito` + (fa.I < 0.9999 ? ` e no intermediário ${num(1 / fa.I, 2)} kWh.` : ". No intermediário a TE é a mesma do fora de ponta: sem perda.")
    : `<b>Sem perda na conversão dos créditos.</b> Na ${esc(d.nome)} a TE é igual nos três postos (para as permissionárias a relação foi fixada em 1), então 1 kWh injetado compensa 1 kWh em qualquer posto. A relação pode mudar no Ciclo 2.`);
  if (dim) imp.push(`<b>É preciso mais ${benef ? "crédito" : "geração"} para zerar a conta:</b> ${num(dim.hc)} kWh/mês na Hora Certa contra ${num(dim.conv)} na convencional (${dim.extra >= 0 ? "+" : "−"}${num(Math.abs(dim.extra))} kWh/mês` + (benef ? "" : `, cerca de ${kwp(Math.abs(dim.extra))} kWp`) + `). Quanto maior a ponta, maior a diferença.`);
  imp.push(`<b>O kWh compensado custa mais na ponta.</b> Fio B, ICMS, ${ano < 2027 ? "PIS/Cofins" : "CBS + IBS"} e ECR seguem a TUSD de cada posto: R$ ${num(vp.FP.custo, 4)} por kWh fora de ponta, ${num(vp.I.custo, 4)} no intermediário e ${num(vp.P.custo, 4)} na ponta, contra ${num(vp.conv.custo, 4)} na convencional.`);
  imp.push(`<b>A energia usada na hora do sol continua sendo a de maior valor</b>, mas vale menos que hoje: evita a tarifa fora de ponta (R$ ${num(vp.FP.cheia, 4)} por kWh) em vez da convencional (R$ ${num(vp.conv.cheia, 4)}). Um kWh injetado vale de R$ ${num(Math.min(vp.FP.valorInjetado, vp.I.valorInjetado, vp.P.valorInjetado), 4)} a ${num(Math.max(vp.FP.valorInjetado, vp.I.valorInjetado, vp.P.valorInjetado), 4)}, conforme o posto em que é usado.`);
  imp.push(`<b>Consumo fora de ponta sem sol</b> (noite depois do intermediário, madrugada, fins de semana à noite): vem da rede e é compensado sem conversão, com o menor Fio B dos três postos. É por isso que a simultaneidade é informada só sobre o fora de ponta.`);
  if (mover != null) imp.push(`<b>Deslocar carga da ponta para a hora do sol</b> (chuveiro, aquecedor, carro elétrico, bombas): cada kWh tirado da ponta e usado com o sol gerando reduz a conta em cerca de R$ ${num(mover, 2)}. É a alavanca mais barata; a curva de ponta acima mostra o efeito.`);
  imp.push(`<b>Baterias ganham valor:</b> na Hora Certa a bateria descarrega primeiro na ponta, onde o kWh é mais caro e o crédito vale menos. Veja a aba Baterias WEG.`);
  imp.push(`<b>Enquadramento:</b> ${st.perfil === "novo" ? "todo sistema novo ligado a partir do marco (a ANEEL indica 05/04/2027) e suas beneficiárias entram na Hora Certa sem opção de tarifa plana, mesmo com consumo baixo." : "unidades com GD entram pela energia importada da rede antes da compensação (ou pela injetada, se for maior), nas etapas de 2028, 2029 e 2031."} ` + (et ? `Este cliente, sem solar, estaria na etapa ${et.etapa} (${et.inicio}).` : "Sem solar, este cliente ficaria fora do enquadramento automático."));
  imp.push(`<b>Unidade beneficiária (autoconsumo remoto):</b> todo o consumo passa pelo medidor e os créditos chegam do fora de ponta da geradora, convertidos nos postos da beneficiária. Beneficiária com muita ponta pede mais créditos.`);
  imp.push(`<b>Perfil por posto é estimativa até haver medição:</b> a distribuidora instala medidor de quatro postos e mostra pelo menos três ciclos de faturamento informativo antes do efeito na conta. Refaça o dimensionamento com esses dados.`);
  imp.push(`<b>Postos podem mudar:</b> no Ciclo 2 cada distribuidora pode propor novos horários, outro intermediário e até um posto solar, em até 120 dias da vigência da resolução. A ponta continua com 3 horas seguidas. Sábados, domingos e feriados nacionais são fora de ponta.`);
  imp.push(`<b>Custo de disponibilidade:</b> o mínimo de ${r.K} kWh é cobrado na tarifa fora de ponta (premissa). Com sobra de geração, o crédito excedente fica guardado por 60 meses e vale para qualquer posto, com a conversão.`);
  imp.push(`<b>Referência da ANEEL:</b> nas cerca de 730 mil unidades com GD estudadas, a conta subiria em média R$ 118 por mês em 2028 sem mudança de hábitos (NT 18/2026). Não é previsão individual.`);
  $("hcImpactos").innerHTML = imp.map((t) => `<li>${t}</li>`).join("");
}
function desenharPonta() {
  const s = $("figPonta"), W = s.clientWidth, H = s.clientHeight;
  if (!W || !H || !ult?.curvaPonta?.pts?.length) return;
  const { pts, cur, curV } = ult.curvaPonta;
  const ml = W < 520 ? 66 : 76, mr = 18, mt = 26, mb = 32;
  const vals = pts.flatMap((p) => [p.hc, p.conv]).concat(curV);
  const lo0 = Math.min(...vals), hi0 = Math.max(...vals), st = passoBom(Math.max(1, hi0 - lo0) / 1, 4);
  const lo = Math.max(0, Math.floor(lo0 / st) * st), hi = Math.ceil(hi0 / st) * st + (hi0 % st === 0 ? st : 0);
  const pmax = pts[pts.length - 1].p;
  const X = (p) => ml + (p / pmax) * (W - ml - mr), Y = (v) => mt + (1 - (v - lo) / (hi - lo || 1)) * (H - mt - mb);
  let g = "";
  for (let v = lo; v <= hi + 1e-9; v += st) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml - 8}" y="${Y(v) + 4}" text-anchor="end">${esc(brl0(v))}</text>`;
  const passoX = pmax <= 40 ? (W < 520 ? 10 : 5) : 10;
  for (let p = 0; p <= pmax + 1e-9; p += passoX) g += `<text x="${X(p)}" y="${H - 8}" text-anchor="${p + passoX > pmax ? "end" : "middle"}">${p}%${p === 0 ? " na ponta" : ""}</text>`;
  const linha = (f, cor, w) => `<path d="${pts.map((p, i) => `${i ? "L" : "M"}${X(p.p).toFixed(1)},${Y(f(p)).toFixed(1)}`).join("")}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linejoin="round"/>`;
  g += linha((p) => p.conv, "var(--azul2)", 3) + linha((p) => p.hc, "var(--lar)", 3.5);
  const cx = X(Math.min(cur, pmax)), cy = Y(curV), lbl = `${num(cur)}% na ponta → ${brl(curV)}/mês`, lw = lbl.length * 7;
  const lx = Math.min(Math.max(cx, ml + lw / 2), W - mr - lw / 2), ly = cy - 14 < mt ? cy + 24 : cy - 14;
  g += `<line x1="${cx}" x2="${cx}" y1="${cy}" y2="${H - mb}" stroke="var(--lar)" stroke-dasharray="4 4"/><circle cx="${cx}" cy="${cy}" r="7" fill="var(--lar)" stroke="var(--panel)" stroke-width="3"/><text x="${lx}" y="${ly}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${esc(lbl)}</text>`;
  s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.innerHTML = g;
}

/* ---------------- baterias ---------------- */
let ultBat = null;
// baterias entram no retorno, no relatório e no resumo só se marcadas e se a unidade tem geração no local
const modoBat = () => radio("batModo") || "solar";
const bateriaNaConta = () => !!(ult && modoBat() === "solar" && !ult.st.beneficiaria && ult.st.batRel && batQtd > 0 && ultBat);
// bateria sem geração própria: vai para o relatório e o resumo se marcada
const arbitragemNaConta = () => !!(ult && modoBat() === "ponta" && ult.st.batRel && batQtd > 0 && ultArb && ultArb.sel);
function bateriaAtual() {
  const b = S.BATERIAS.find((x) => x.id === $("batModelo").value) || S.BATERIAS[0];
  return { ...b, util: nb("batUtil", b.util) || b.util };
}
function renderBaterias() {
  if (!ult) return;
  const bat = bateriaAtual(), efic = Math.min(1, Math.max(0.5, nb("batEfic", 90) / 100));
  if (batQtd > bat.max) batQtd = bat.max;
  $("batQtd").textContent = batQtd;
  $("batNota").textContent = `${bat.nome}: ${bat.nota}. Até ${bat.max} unidades nesta simulação.`;
  const arb = modoBat() === "ponta";
  $("arbPainel").classList.toggle("esconde", !arb);
  $("batRelTxt").textContent = arb ? "Incluir no relatório" : "Incluir na economia, no retorno e no relatório";
  if (arb) return renderArbitragem(bat, efic);
  $("batTit").textContent = "Baterias para cobrir o consumo da noite";
  $("arbBloco").classList.add("esconde"); $("arbAviso").classList.add("esconde");
  ultArb = null;
  const tb = S.tabelaBaterias(ult.e, bat, efic);
  ultBat = { bat, efic, tb };
  const base = tb.base, sel = tb.linhas[batQtd], semSobra = base.kwh.injetado < 1, benef = !!ult.st.beneficiaria;
  $("batBenef").classList.toggle("esconde", !benef);
  $("batTexto").textContent = ult.e.hc
    ? "A bateria guarda o que sobraria para a rede durante o dia e entrega depois. Na Tarifa Hora Certa ela descarrega primeiro na ponta, depois no intermediário e na noite fora de ponta: é onde o kWh é mais caro e o crédito vale menos. Essa energia deixa de pagar Fio B, ICMS, tributos e ECR."
    : "A bateria guarda o que sobraria para a rede durante o dia e entrega à noite. Essa energia deixa de pagar Fio B, ICMS, tributos e ECR. No Grupo A verde, a bateria descarrega primeiro no horário de ponta.";
  $("batFigs").classList.toggle("esconde", benef);
  $("batTabPainel").classList.toggle("esconde", benef);
  for (const id of ["batMenos", "batMais", "batRel"]) $(id).disabled = benef;
  $("batSug").textContent = tb.sugestao ? `Usar sugestão (${tb.sugestao})` : "Sem sugestão";
  $("batSug").disabled = !tb.sugestao || benef;
  const noite = ult.e.grupo === "A" ? Math.max(ult.e.p, (ult.e.fp + ult.e.p) * ult.e.noturno) : ult.e.hc ? base.kwh.rede : Math.min(base.kwh.rede, ult.e.consumo * ult.e.noturno);
  $("batFigs").innerHTML = [
    { k: batQtd ? `Economia com ${batQtd} ${batQtd > 1 ? "baterias" : "bateria"}` : "Economia só com solar", v: pct(sel.pct), d: batQtd ? `antes ${pct(base.pct)}; conta de ${brl(sel.total)}` : "escolha a quantidade de baterias", c: "verde" },
    { k: "Ganho das baterias", v: brl(sel.ganho) + "/mês", d: `${brl(sel.ganho * 12)} por ano` },
    ult.e.hc ? { k: "Ponta coberta", v: `${num(sel.r.kwh.bateriaPonta || 0)} kWh`, d: `de ${num(base.kwh.postos.P.rede)} kWh de ponta; ${num(sel.kwh)} kWh da bateria no total` } : { k: "Noite coberta", v: `${num(sel.kwh)} kWh`, d: `de ${num(noite)} kWh por mês consumidos à noite` },
  ].map((f) => `<div class="fg ${f.c || ""}"><div class="k">${esc(f.k)}</div><div class="v num">${esc(f.v)}</div><div class="d">${esc(f.d)}</div></div>`).join("");
  $("batTabela").innerHTML = `<thead><tr><th>Baterias</th><th class="n">kWh à noite</th><th class="n">Conta com solar</th><th class="n">Economia</th><th class="n">Ganho/mês</th></tr></thead><tbody>` +
    tb.linhas.map((l) => `<tr class="${l.q === batQtd ? "sel" : ""}"><td>${l.q === 0 ? "Só solar" : l.q}${l.q === tb.sugestao && l.q ? ' <span class="selo">sugestão</span>' : ""}</td><td class="n">${num(l.kwh)}</td><td class="n">${esc(brl(l.total))}</td><td class="n">${esc(pct(l.pct, 1))}</td><td class="n">${esc(brl(l.ganho))}</td></tr>`).join("") + "</tbody>";
  $("batRodape").textContent = semSobra ? "Não sobra energia solar de dia para carregar baterias: aumente a geração ou reduza o consumo simultâneo." :
    `De dia sobram ${num(base.kwh.injetado)} kWh por mês para a rede. A sugestão é a menor quantidade que alcança 95% do ganho possível.`;
}

/* ---------------- bateria sem geração própria ---------------- */
let ultArb = null;
function renderArbitragem(bat, efic) {
  const e = ult.e, aplica = S.arbitragemAplica(e), A = e.grupo === "A";
  $("batTit").textContent = "Bateria sem geração própria: carrega fora de ponta, usa na ponta";
  $("batTexto").textContent = A
    ? "Sem geração própria, a bateria carrega com energia da rede no fora de ponta (de madrugada) e descarrega no horário de ponta dos dias úteis, quando o kWh do Grupo A verde é mais caro. A demanda contratada não muda."
    : "Sem geração própria, a bateria carrega com energia da rede no fora de ponta (de madrugada) e descarrega na ponta e depois no intermediário dos dias úteis, quando o kWh da Tarifa Hora Certa é mais caro. Sábados, domingos e feriados não têm ponta.";
  $("batBenef").classList.add("esconde");
  $("arbAviso").classList.toggle("esconde", aplica);
  $("arbBloco").classList.toggle("esconde", !aplica);
  for (const id of ["batFigs", "batTabPainel", "arbPainel"]) $(id).classList.toggle("esconde", !aplica);
  for (const id of ["batMenos", "batMais", "batRel"]) $(id).disabled = !aplica;
  if (!aplica) {
    ultArb = null;
    $("arbAvisoTxt").textContent = "Na tarifa convencional o kWh custa o mesmo em qualquer horário: carregar fora de ponta e usar na ponta não reduz a conta, e as perdas da bateria aumentam o consumo. Ligue a Tarifa Hora Certa (ou simule o Grupo A verde) para ver o ganho.";
    $("batSug").disabled = true;
    return;
  }
  const tb = S.tabelaArbitragem(e, bat, efic), sel = tb.linhas[batQtd];
  const invest = Math.max(0, nb("arbInvest")), perda = Math.min(20, Math.max(0, nb("arbPerda", 2))) / 100;
  const serie = batQtd ? S.serieArbitragem(e, bat, batQtd, efic, perda) : null;
  const pb = serie ? S.payback(serie, invest) : null, e10 = serie ? serie.slice(0, 120).reduce((s, x) => s + x.economia, 0) : 0;
  const roi = serie && invest > 0 ? (e10 - invest) / invest : null;
  ultArb = { tb, sel, invest, perda, serie, pb, e10, roi, bat, efic, qtd: batQtd };
  $("batSug").textContent = tb.sugestao ? `Usar sugestão (${tb.sugestao})` : "Sem sugestão";
  $("batSug").disabled = !tb.sugestao;
  const en = sel.en, porKwh = sel.kwh > 0 ? sel.ganho / sel.kwh : 0;
  $("batFigs").innerHTML = [
    { k: batQtd ? `Ganho com ${batQtd} ${batQtd > 1 ? "baterias" : "bateria"}` : "Ganho da bateria", v: brl(sel.ganho) + "/mês", d: batQtd ? `conta de ${brl(tb.sem)} para ${brl(sel.com)}; cobre ${num(sel.kwhP)} de ${num(tb.k.P)} kWh de ponta` : "escolha a quantidade de baterias", c: "verde" },
    { k: "Payback", v: pb ? `${pb} meses` : "—", d: !batQtd ? "escolha a quantidade" : pb ? meses(pb) : invest ? "não se paga em 25 anos" : "informe o valor do sistema", c: "dest" },
    { k: "Economia em 10 anos", v: brl0(e10), d: "com reajuste das tarifas e perda de capacidade" },
    { k: "Retorno em 10 anos", v: roi == null ? "—" : `${roi >= 0 ? "+" : "−"}${pct(Math.abs(roi))}`, d: roi == null ? (batQtd ? "informe o valor do sistema" : "escolha a quantidade") : `sobre ${brl0(invest)} investidos` },
  ].map((f) => `<div class="fg ${f.c || ""}"><div class="k">${esc(f.k)}</div><div class="v num">${esc(f.v)}</div><div class="d">${esc(f.d)}</div></div>`).join("");
  $("batTabela").innerHTML = `<thead><tr><th>Baterias</th><th class="n">Ponta coberta</th>${A ? "" : '<th class="n">Intermediário</th>'}<th class="n">Conta com bateria</th><th class="n">Ganho/mês</th><th class="n">Ganho/ano</th></tr></thead><tbody>` +
    tb.linhas.map((l) => `<tr class="${l.q === batQtd ? "sel" : ""}"><td>${l.q === 0 ? "Sem bateria" : l.q}${l.q === tb.sugestao && l.q ? ' <span class="selo">sugestão</span>' : ""}</td><td class="n">${num(l.kwhP)} kWh</td>${A ? "" : `<td class="n">${num(l.en ? l.en.DI : 0)} kWh</td>`}<td class="n">${esc(brl(l.com))}</td><td class="n">${esc(brl(l.ganho))}</td><td class="n">${esc(brl0(l.ganho * 12))}</td></tr>`).join("") + "</tbody>";
  $("batRodape").textContent = (en ? `A bateria carrega ${num(en.Dc)} kWh por mês no fora de ponta, com ${num(en.perdas)} kWh de perdas (eficiência de ${pct(efic)}), e entrega ${num(en.D)} kWh na ${A ? "ponta" : "ponta e no intermediário"}: cerca de R$ ${num(porKwh, 2)} de ganho por kWh deslocado. ` : "") +
    `Um ciclo por dia útil (${S.DIAS_UTEIS} por mês). A sugestão é a menor quantidade que alcança 95% do ganho possível; acima dela a bateria já cobre ${A ? "a ponta" : "a ponta e o intermediário"}.`;
  $("arbTit").textContent = pb ? `A bateria se paga em ${meses(pb)}` : "Economia acumulada da bateria";
  $("arbNota").textContent = `Conta sem bateria e com bateria no mesmo faturamento (${A ? "Grupo A verde" : "Tarifa Hora Certa"}), com reajuste anual projetado das tarifas e perda de capacidade de ${num(perda * 100, 1)}% ao ano. Sem manutenção nem troca de equipamentos.`;
  desenharArb();
}
function desenharArb() {
  if (!ultArb || !ultArb.serie) { const s = $("figArb"); if (s) s.innerHTML = ""; return; }
  graficoAcumulado($("figArb"), { serie: ultArb.serie, meta: ultArb.invest, metaTxt: "Investimento", pm: ultArb.pb, maxN: 300 });
}

/* ---------------- pagamento e retorno ---------------- */
function renderRetorno() {
  if (!ult) return;
  const st = ult.st, e = { ...ult.e };
  const invest = Math.max(0, nb("invest"));
  const comBat = bateriaNaConta();
  if (comBat) e.bat = S.energiaBateria(ult.e, ultBat.bat, batQtd, ultBat.efic);
  let serie;
  try { serie = S.serieMensal(e); } catch (err) { $("figsRet").innerHTML = `<p>${esc(err.message)}</p>`; return; }
  const pb = S.payback(serie, invest), e25 = serie.slice(0, 300).reduce((s, x) => s + x.economia, 0);
  let fin = null;
  if (st.forma !== "vista") {
    const entradaV = st.forma === "entrada" ? Math.max(0, nb("entrada")) : 0;
    const modo = st.usarTaxa ? "taxa" : "parcela";
    fin = M.calcularFinanciamento({ valor: invest, entrada: entradaV, prazo: Math.round(nb("prazo", 72)), carencia: Math.round(nb("carencia")), modo, taxa: nb("taxa", 1.9) / 100, parcela: nb("parcela") });
  }
  const figs = [];
  let pbFin = null, fluxo = null;
  if (fin && fin.ok) {
    pbFin = M.paybackFinanciado(serie, fin); fluxo = M.fluxoNoBolso(serie, fin, Math.round(nb("prazo", 72)));
    figs.push({ k: "Payback financiado", v: pbFin ? `${pbFin} meses` : "—", d: pbFin ? `${meses(pbFin)}, com juros de ${brl0(fin.juros)}` : "não se paga em 30 anos", dest: true });
    figs.push({ k: `Parcela (${Math.round(nb("prazo", 72))}x)`, v: brl(fin.parcela), d: `taxa de ${num(fin.taxa * 100, 2)}% a.m.; total ${brl0(fin.totalPago)}` });
  }
  figs.push({ k: "Payback à vista", v: pb ? `${pb} meses` : "—", d: pb ? meses(pb) : invest ? "não se paga em 30 anos" : "informe o valor do kit", dest: !fin || !fin.ok });
  figs.push({ k: "Economia em 25 anos", v: brl0(e25), d: comBat ? "com as baterias" : "com reajuste das tarifas" });
  $("figsRet").innerHTML = figs.map((f) => `<div class="fg${f.dest ? " dest" : ""}"><div class="k">${esc(f.k)}</div><div class="v num">${esc(f.v)}</div><div class="d">${esc(f.d)}</div></div>`).join("");
  const bolso = $("bolso");
  if (fin && !fin.ok) { bolso.classList.remove("esconde"); bolso.textContent = (!st.usarTaxa && !(nb("parcela") > 0)) ? "Informe o valor da parcela da proposta, ou marque para calcular pela taxa." : "Financiamento: " + fin.erro; }
  else if (fluxo) {
    const p = fluxo.primeiraParcela, sobra = p.sobra;
    bolso.classList.remove("esconde");
    bolso.innerHTML = `No mês ${fin.primeiraParcelaMes}, com a 1ª parcela: conta com solar <b>${esc(brl(p.comSolar))}</b> + parcela <b>${esc(brl(p.parcela))}</b> = <b>${esc(brl(p.comSolar + p.parcela))}</b>, contra <b>${esc(brl(p.semSolar))}</b> sem solar. ` +
      (sobra >= 0 ? `Sobram <b>${esc(brl(sobra))}</b> no mês: a economia já paga a parcela.` : `Faltam <b>${esc(brl(-sobra))}</b> no mês` + (fluxo.mesEconomiaPagaParcela && fluxo.mesEconomiaPagaParcela <= fluxo.mesQuitacao ? `; a economia passa a pagar a parcela no mês ${fluxo.mesEconomiaPagaParcela}.` : `; durante o financiamento a economia não cobre a parcela inteira. Quitação em ${fluxo.anoQuitacao}.`));
  } else bolso.classList.add("esconde");
  const meta = fin && fin.ok ? fin.totalPago : invest, pm = fin && fin.ok ? pbFin : pb;
  ult.pay = { serie, meta, metaTxt: fin && fin.ok ? "Total pago com juros" : "Investimento", pm, pb, pbFin, fin, invest, e25, comBat };
  $("payTit").textContent = pm ? `O sistema se paga em ${meses(pm)}` : "Economia acumulada";
  desenharPay();
}

/* ---------------- como calculamos ---------------- */
function renderCalculo(st) {
  const t = S.TAR[st.dist], d = S.DIST[st.dist], f6 = (v) => num(v, 5);
  $("tabTarifas").innerHTML = `<thead><tr><th>Subgrupo</th><th class="n">TUSD</th><th class="n">TE</th><th class="n">TE SCEE</th><th class="n">Fio B</th></tr></thead><tbody>` +
    ["B1", "B2", "B3"].map((s) => `<tr><td>${s}</td><td class="n">${f6(t[s].TUSD)}</td><td class="n">${f6(t[s].TE)}</td><td class="n">${f6(t[s].TE_SCEE)}</td><td class="n">${f6(t[s].FIOB)}</td></tr>`).join("") +
    `<tr><td>A4 verde fora ponta</td><td class="n">${f6(t.A4.TUSD_FP)}</td><td class="n">${f6(t.A4.TE_FP)}</td><td class="n">${f6(t.A4.TE_SCEE_FP)}</td><td class="n">${f6(t.A4.FIOB_FP)}</td></tr>` +
    `<tr><td>A4 verde ponta</td><td class="n">${f6(t.A4.TUSD_P)}</td><td class="n">${f6(t.A4.TE_P)}</td><td class="n">${f6(t.A4.TE_SCEE_P)}</td><td class="n">${f6(t.A4.FIOB_P)}</td></tr>` +
    `<tr><td>A4 demanda (R$/kW)</td><td class="n">${num(t.A4.DEM, 2)}</td><td></td><td></td><td class="n">${num(t.A4.FIOB_DEM, 2)}</td></tr></tbody>`;
  const hc = S.HC[st.dist], sg = ["B1", "B2", "B3"], nomeSg = { B1: "B1 residencial", B2: "B2 rural", B3: "B3 demais" };
  $("tabTarifasHC").innerHTML = `<thead><tr><th>Subgrupo e posto</th><th class="n">TUSD</th><th class="n">TE</th><th class="n">TE SCEE</th><th class="n">Fio B</th><th class="n">TE Energia</th></tr></thead><tbody>` +
    sg.flatMap((s) => S.POSTOS.map((p, i) => `<tr${i === 0 ? ' style="border-top:2px solid var(--line)"' : ""}><td>${nomeSg[s]} · ${S.NOME_POSTO[p].toLowerCase()}</td>${hc[s][i].map((v) => `<td class="n">${num(v, 5)}</td>`).join("")}</tr>`)).join("") + "</tbody>";
  const m = MERCADO[st.dist];
  $("mercado").textContent = (m ? `Na ${d.nome}, ${num(m[0])} sistemas de geração distribuída (${num(m[1] / 1e6, 2)} GW). ` : "") + "No Brasil, 4.868.074 sistemas (56,26 GW), 3,86 milhões deles residenciais.";
}

/* ---------------- gráficos ---------------- */
const passoBom = (max, n) => { const raw = max / n, p = 10 ** Math.floor(Math.log10(raw || 1)), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
const curtoR = (v) => (v >= 1e6 ? `R$ ${num(v / 1e6, 1)} mi` : v >= 1e3 ? `R$ ${num(v / 1e3, v >= 1e4 ? 0 : 1)} mil` : `R$ ${num(v)}`);
function desenharSimult() {
  const s = $("figSimult"), W = s.clientWidth, H = s.clientHeight;
  if (!W || !H || !ult?.curva?.length) return;
  const pts = ult.curva, cur = Math.round((ult.e.hc ? ult.e.simFP : ult.e.simult) * 100), curV = (ult.rv || ult.r).pct;
  const ml = 52, mr = 18, mt = 26, mb = 32;
  const vals = pts.map((p) => p.v).concat(curV);
  const lo = Math.max(0, Math.floor(Math.min(...vals) * 10 - 1) / 10), hi = Math.min(1, Math.ceil(Math.max(...vals) * 10 + 0.5) / 10);
  const X = (v) => ml + (v / 100) * (W - ml - mr), Y = (v) => mt + (1 - (v - lo) / (hi - lo || 1)) * (H - mt - mb);
  let g = "";
  for (let v = lo; v <= hi + 1e-9; v += 0.1) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml - 8}" y="${Y(v) + 4}" text-anchor="end">${Math.round(v * 100)}%</text>`;
  for (let v = 0; v <= 100; v += W < 520 ? 25 : 10) g += `<text x="${X(v)}" y="${H - 8}" text-anchor="${v === 100 ? "end" : "middle"}">${v}%</text>`;
  const d = pts.map((p, i) => `${i ? "L" : "M"}${X(p.s).toFixed(1)},${Y(p.v).toFixed(1)}`).join("");
  g += `<path d="${d}L${X(100)},${Y(lo)}L${X(0)},${Y(lo)}Z" fill="var(--azul2)" opacity=".1"/><path d="${d}" fill="none" stroke="var(--azul2)" stroke-width="3" stroke-linejoin="round"/>`;
  const cx = X(cur), cy = Y(curV), lbl = `${cur}% ${ult.e.hc ? "do fora ponta" : "simultâneo"} → ${pct(curV)} de economia`, lw = lbl.length * 7;
  const lx = Math.min(Math.max(cx, ml + lw / 2), W - mr - lw / 2), ly = cy - 14 < mt ? cy + 24 : cy - 14;
  g += `<line x1="${cx}" x2="${cx}" y1="${cy}" y2="${H - mb}" stroke="var(--lar)" stroke-dasharray="4 4"/><circle cx="${cx}" cy="${cy}" r="7" fill="var(--lar)" stroke="var(--panel)" stroke-width="3"/><text x="${lx}" y="${ly}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${esc(lbl)}</text>`;
  s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.innerHTML = g;
}
function desenharPay() { if (ult?.pay) graficoAcumulado($("figPay"), ult.pay); }
function graficoAcumulado(s, { serie, meta, metaTxt, pm, maxN = 360 }) {
  const W = s.clientWidth, H = s.clientHeight;
  if (!W || !H || !serie?.length) return;
  const N = Math.min(maxN, serie.length, Math.max(60, Math.ceil(((pm || 60) * 1.8) / 12) * 12));
  let a = 0; const A = serie.slice(0, N).map((x) => (a += x.economia));
  const ml = W < 520 ? 66 : 80, mr = 22, mt = 22, mb = 32;
  const maxY = Math.max(A[N - 1], meta) * 1.06 || 1, st = passoBom(maxY, 4), y1 = Math.ceil(maxY / st) * st;
  const X = (m) => ml + (m / N) * (W - ml - mr), Y = (v) => mt + (1 - v / y1) * (H - mt - mb);
  let g = "";
  for (let v = 0; v <= y1 + 1e-9; v += st) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml - 8}" y="${Y(v) + 4}" text-anchor="end">${curtoR(v)}</text>`;
  const anos = N / 12, passoA = anos <= 6 ? 1 : anos <= 12 ? 2 : 5;
  for (let k = 0; k <= anos; k += passoA) g += `<text x="${X(k * 12)}" y="${H - 8}" text-anchor="${k + passoA > anos ? "end" : "middle"}">${k === 0 ? "início" : k + (W < 520 ? "a" : k > 1 ? " anos" : " ano")}</text>`;
  g += `<path d="${A.map((v, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join("")}" fill="none" stroke="var(--azul2)" stroke-width="3.5" stroke-linejoin="round"/>`;
  if (meta > 0) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(meta)}" y2="${Y(meta)}" stroke="var(--lar)" stroke-width="2"/><text x="${ml + 8}" y="${Y(meta) - 8}" style="fill:var(--lar2);font-weight:600">${esc(metaTxt)} ${esc(brl0(meta))}</text>`;
  if (pm && pm <= N) g += `<circle cx="${X(pm)}" cy="${Y(meta)}" r="7" fill="var(--lar)" stroke="var(--panel)" stroke-width="3"/><text x="${Math.min(X(pm) + 10, W - mr - 70)}" y="${Y(meta) + 22}" style="fill:var(--ink);font-weight:600">${pm} meses</text>`;
  g += `<text x="${X(N) - 4}" y="${Y(A[N - 1]) - 10}" text-anchor="end" style="fill:var(--azul2);font-weight:600">economia ${esc(curtoR(A[N - 1]))}</text>`;
  s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.innerHTML = g;
}
const roSim = new ResizeObserver(() => desenharSimult()); roSim.observe($("figSimultBox"));
const roPay = new ResizeObserver(() => desenharPay()); roPay.observe($("figPayBox"));
const roPonta = new ResizeObserver(() => desenharPonta()); roPonta.observe($("figPontaBox"));
const roArb = new ResizeObserver(() => desenharArb()); roArb.observe($("figArbBox"));

/* ---------------- abas ---------------- */
const ABAS = ["economia", "horacerta", "baterias", "pagamento", "calculo", "manual", "config"];
const abaVisivel = (a) => !$("t-" + a).classList.contains("esconde");
function abrirAba(id, foco) {
  if (!ABAS.includes(id) || !abaVisivel(id)) id = "economia";
  for (const a of ABAS) { $("t-" + a).setAttribute("aria-selected", a === id); $("p-" + a).classList.toggle("esconde", a !== id); }
  if (foco) $("t-" + id).focus();
  requestAnimationFrame(() => { desenharSimult(); desenharPay(); desenharPonta(); desenharArb(); });
}
for (const a of ABAS) $("t-" + a).addEventListener("click", () => { history.replaceState(null, "", "#" + a); abrirAba(a); });
document.querySelector("[role=tablist]").addEventListener("keydown", (ev) => {
  const i = ABAS.findIndex((a) => $("t-" + a).getAttribute("aria-selected") === "true");
  if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { let j = i; do { j = (j + (ev.key === "ArrowRight" ? 1 : ABAS.length - 1)) % ABAS.length; } while (!abaVisivel(ABAS[j])); history.replaceState(null, "", "#" + ABAS[j]); abrirAba(ABAS[j], true); }
});
window.addEventListener("hashchange", () => abrirAba(location.hash.slice(1)));
// manual: o índice rola até a seção sem mexer no endereço (o # da página escolhe a aba)
for (const b of document.querySelectorAll("[data-man]")) b.addEventListener("click", () => { const alvo = $(b.dataset.man); if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "start" }); });

/* ---------------- leitura da fatura ---------------- */
let sample = null, podeImagem = false, lido = null;
use("sample").then(async (s) => { sample = s; if (s) { try { podeImagem = !!(await s.limits()).images; } catch (e) {} } });
const statusL = (t, erro) => { const el = $("statusLeitura"); el.classList.toggle("esconde", !t); el.textContent = t || ""; el.style.color = erro ? "var(--lar2)" : ""; };
const LIB = { pdf: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", pdfWorker: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js", jspdf: "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js" };
const script = (src, msg) => new Promise((ok, err) => { const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = () => err(new Error(msg)); document.head.appendChild(sc); });
async function carregarPdfJs() {
  if (window.pdfjsLib && window.pdfjsWorker) return;
  // o leitor roda na própria página (o worker de outro endereço não pode ser criado aqui)
  await script(LIB.pdf, "Não deu para carregar o leitor de PDF.");
  await script(LIB.pdfWorker, "Não deu para carregar o leitor de PDF.");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIB.pdfWorker;
}
async function claudeLer(texto, imagens) {
  if (!sample) throw new Error("A leitura inteligente não está disponível aqui. Preencha os campos à mão.");
  if (imagens && !podeImagem) throw new Error("Este navegador não pode enviar imagens ao Claude. Use o PDF original da distribuidora ou preencha à mão.");
  statusL("Lendo a fatura com o Claude… (pode levar até um minuto)");
  const j = await sample.json(LT.promptClaude(texto), imagens ? { images: imagens } : {});
  return LT.normalizar(j);
}
async function lerArquivo(file, forcarClaude) {
  if (!file) return;
  $("lido").classList.add("esconde");
  statusL("Lendo a fatura…");
  try {
    let f = null;
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      await carregarPdfJs();
      const { texto, doc } = await LT.textoPdf(await file.arrayBuffer());
      if (texto.length > 300) {
        f = forcarClaude ? { origem: "leitura pelo Claude" } : LT.lerTexto(texto);
        if (forcarClaude) f = await claudeLer(texto);
        else if (LT.cobertura(f) < 0.8 && sample) { const g = await claudeLer(texto); f = { ...g, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v != null && v !== "")), origem: "leitura local + Claude" }; }
      } else f = await claudeLer(null, await LT.paginasPng(doc, 2));
    } else f = await claudeLer(null, [file]);
    lido = f; mostrarLido(f); statusL("");
  } catch (err) {
    const msg = err?.code === "not_granted" ? "A leitura pelo Claude não foi autorizada. Preencha os campos à mão." : err?.code === "rate_limited" ? "Muitas leituras seguidas. Tente de novo em instantes." : err?.message || "Não deu para ler a fatura.";
    statusL(msg, true);
  }
}
const ROTULOS = [["distribuidora", "Distribuidora", (v, f) => S.DIST[v]?.nome || f.distribuidoraTexto || v], ["nome", "Titular"], ["uc", "Unidade consumidora"], ["endereco", "Endereço", (v, f) => [v, f.cidade, f.uf].filter(Boolean).join(", ")],
  ["classificacao", "Classificação"], ["classe", "Classe", (v) => CLASSE[v] || v], ["grupo", "Grupo", (v, f) => v + (f.subgrupo ? " / " + f.subgrupo : "") + (f.modalidade ? " · " + f.modalidade : "")], ["ligacao", "Ligação", (v) => LIG[v] || v],
  ["consumoMedio", "Consumo médio", (v) => num(v) + " kWh/mês"], ["reservado", "Consumo reservado", (v) => num(v) + " kWh/mês"], ["fpMedia", "Fora de ponta (média)", (v) => num(v) + " kWh"], ["pMedia", "Ponta (média)", (v) => num(v) + " kWh"],
  ["fp", "Fora de ponta (mês)", (v) => num(v) + " kWh"], ["p", "Ponta (mês)", (v) => num(v) + " kWh"], ["demContr", "Demanda contratada", (v) => num(v) + " kW"], ["demMed", "Demanda medida", (v) => num(v, 1) + " kW"],
  ["cosip", "Iluminação pública", (v) => brl(v)], ["tarifaTE", "TE da fatura", (v) => num(v, 6)], ["tarifaTUSD", "TUSD da fatura", (v) => num(v, 6)], ["referencia", "Referência"], ["total", "Total da fatura", (v) => brl(v)]];
function mostrarLido(f) {
  const linhas = ROTULOS.filter(([k]) => f[k] != null && f[k] !== "" && f[k] !== false).map(([k, rot, fmt]) => `<tr><td>${esc(rot)}</td><td>${esc(fmt ? fmt(f[k], f) : f[k])}</td></tr>`).join("");
  const notas = [];
  if (f.temGeracao) notas.push("A conta já mostra energia injetada: o consumo da fatura é só o que veio da rede. Some o que o sistema atual gera e usa na hora.");
  const t = f.distribuidora && S.TAR[f.distribuidora];
  if (t && f.tarifaTE && Math.abs(f.tarifaTE - t.B1.TE) > 0.0005 && (!f.grupo || f.grupo === "B" || f.modalidade === "optante")) notas.push(`A fatura usa TE ${num(f.tarifaTE, 5)}; o simulador usa a tarifa vigente da ANEEL (${num(t.B1.TE, 5)}, REH ${t.reh}).`);
  if (!f.distribuidora && f.distribuidoraTexto) notas.push(`Distribuidora "${f.distribuidoraTexto}" sem tarifa carregada: escolha a mais próxima ou confira.`);
  $("lido").innerHTML = `<b>Dados lidos (${esc(f.origem || "leitura")}). Confira antes de aplicar.</b><table>${linhas || "<tr><td>Nada encontrado</td><td></td></tr>"}</table>${notas.map((n) => `<p class="dica">${esc(n)}</p>`).join("")}` +
    `<div class="bts"><button type="button" class="bt2" id="btAplicar">Aplicar na simulação</button><button type="button" class="bt2 claro" id="btDescartar">Descartar</button>${sample && f.origem === "leitura local" ? '<button type="button" class="bt2 claro" id="btClaude">Ler de novo com o Claude</button>' : ""}</div>`;
  $("lido").classList.remove("esconde");
  $("btAplicar").onclick = () => aplicarLido(f);
  $("btDescartar").onclick = () => { $("lido").classList.add("esconde"); lido = null; };
  if ($("btClaude")) $("btClaude").onclick = () => lerArquivo(ultimoArquivo, true);
}
let ultimoArquivo = null;
function aplicarLido(f) {
  const set = (id, v) => { if (v != null && v !== "") $(id).value = v; };
  set("cliente", f.nome); set("uc", f.uc); set("endereco", [f.endereco, f.cidade, f.uf].filter(Boolean).join(", "));
  if (f.distribuidora && S.DIST[f.distribuidora]) $("dist").value = f.distribuidora;
  if (f.classe) setRadio("classe", f.classe);
  if (f.grupo === "A") { setRadio("tensao", "mt"); setRadio("modal", f.modalidade === "verde" || f.modalidade === "azul" ? "verde" : "optante"); } else if (f.grupo === "B") setRadio("tensao", "bt");
  if (f.ligacao) setRadio("lig", f.ligacao);
  if (f.consumoMedio) set("consumo", Math.round(f.consumoMedio));
  set("fp", f.fpMedia ? Math.round(f.fpMedia) : f.fp ? Math.round(f.fp) : null);
  set("ponta", f.pMedia ? Math.round(f.pMedia) : f.p ? Math.round(f.p) : null);
  set("demContr", f.demContr); set("demMed", f.demMed != null ? Math.round(f.demMed * 10) / 10 : null);
  if (f.cosip != null) { $("cipSem").value = f.cosip; $("cipCom").value = ""; }
  if (f.reservado > 0) { $("irrigante").checked = true; set("reservado", Math.round(f.reservado)); }
  $("lido").classList.add("esconde");
  statusL("Dados aplicados. Informe a geração do sistema ofertado e o perfil de consumo do cliente.");
  agendar();
}
const solta = $("solta");
$("arquivo").addEventListener("change", () => { ultimoArquivo = $("arquivo").files[0]; lerArquivo(ultimoArquivo); });
solta.addEventListener("dragover", (ev) => { ev.preventDefault(); solta.classList.add("sobre"); });
solta.addEventListener("dragleave", () => solta.classList.remove("sobre"));
solta.addEventListener("drop", (ev) => { ev.preventDefault(); solta.classList.remove("sobre"); ultimoArquivo = ev.dataTransfer.files[0]; lerArquivo(ultimoArquivo); });

/* ---------------- relatório PDF ---------------- */
let downloads = null;
use("downloads").then((d) => { downloads = d; });
function dadosRelatorio() {
  const { st, e } = ult, r0 = ult.r, r = ult.rv || ult.r, vb = ult.vb, d = S.DIST[st.dist];
  const cliente = [["Cliente", $("cliente").value || "-"], ["Unidade consumidora", $("uc").value || "-"], ["Endereço", $("endereco").value || "-"], ["Distribuidora", `${d.nome} (${d.uf})`],
    ["Classe", CLASSE[st.classe] + (e.grupo === "A" ? " · Grupo A verde" : st.tensao === "mt" ? " · Grupo A optante pelo B" : ` · ${LIG[e.ligacao]}`)], ["Consultor", $("consultor").value || "-"]];
  const linhasDados = [
    e.grupo === "A" ? ["Consumo", `${num(e.fp)} kWh fora de ponta + ${num(e.p)} kWh de ponta; demanda ${num(e.demContr)} kW`] : ["Consumo médio", `${num(e.consumo)} kWh/mês` + (e.reservado ? ` + ${num(e.reservado)} kWh reservados` : "")],
    ...(st.beneficiaria
      ? [["Unidade beneficiária", "recebe os créditos de um sistema instalado em outra unidade"], ["Créditos destinados", `${num(e.geracao)} kWh/mês`], ["Consumo simultâneo", "0% (sem geração no local)"]]
      : [["Geração média do sistema", `${num(e.geracao)} kWh/mês`], ["Consumo simultâneo", e.hc ? `${num(e.simFP * 100)}% do consumo fora de ponta (${num(e.simult * 100)}% do total)` : `${num(e.simult * 100)}% do consumo`]]),
    e.hc ? ["Consumo por posto", `${pct(r.sh.P)} ponta, ${pct(r.sh.I)} intermediário, ${pct(r.sh.FP)} fora de ponta`] : ["Perfil de consumo", `${num(100 - e.noturno * 100)}% de dia, ${num(e.noturno * 100)}% à noite`],
    ["Situação", PERFIL[st.perfil]], ["Conta simulada", `${st.ano} (Fio B de ${M.PARCELA_FIO_B[+st.ano] * 100}%), bandeira ${(S.BANDEIRAS.find((b) => b.id === st.bandeira)?.nome || "Verde").toLowerCase()}`]];
  const itens = r.linhas.filter((l) => !["consumo", "creditos"].includes(l.id) && l.valor).map((l) => [nomeLinha(l, r), l.valor, l.id === "ecr" && !st.semEcr ? `fator ${num(nb("fator", 52.4), 1)}%, prévia ANEEL` : ""]);
  let retorno = null;
  if (ult.pay && ult.pay.invest > 0) {
    const p = ult.pay;
    retorno = [["Valor do kit fotovoltaico", brl(p.invest)], ["Condição", st.forma === "vista" ? "À vista" : st.forma === "entrada" ? `Entrada de ${brl(nb("entrada"))} + financiamento` : "100% financiado"]];
    if (p.fin && p.fin.ok) retorno.push(["Parcelas", `${Math.round(nb("prazo", 72))}x de ${brl(p.fin.parcela)} (${num(p.fin.taxa * 100, 2)}% a.m.)`], ["Payback financiado", p.pbFin ? `${p.pbFin} meses (${meses(p.pbFin)})` : "acima de 30 anos"]);
    retorno.push(["Payback à vista", p.pb ? `${p.pb} meses (${meses(p.pb)})` : "acima de 30 anos"], ["Economia em 25 anos", brl0(p.e25)]);
  }
  let bateria = null;
  if (bateriaNaConta()) {
    const l = ultBat.tb.linhas[batQtd], b0 = ultBat.tb.base;
    bateria = [["Baterias", `${batQtd} x ${ultBat.bat.nome}`], ["Ganho das baterias", `${brl(l.ganho)}/mês`], ["Economia só com solar", `${pct(b0.pct)} (conta de ${brl(b0.total)}/mês)`], ["Economia com solar e baterias", `${pct(l.pct)} (conta de ${brl(l.total)}/mês)`], ["Energia da noite coberta", `${num(l.kwh)} kWh/mês`]];
  }
  if (arbitragemNaConta()) {
    const a = ultArb, en = a.sel.en;
    bateria = [["Bateria sem geração própria", `${a.qtd} x ${a.bat.nome}`], ["Como funciona", `carrega no fora de ponta e descarrega na ${e.grupo === "A" ? "ponta" : "ponta e no intermediário"}, ${S.DIAS_UTEIS} dias úteis por mês`],
      ["Conta sem bateria", `${brl(a.tb.sem)}/mês`], ["Conta com bateria", `${brl(a.sel.com)}/mês`], ["Ganho da bateria", `${brl(a.sel.ganho)}/mês (${brl0(a.sel.ganho * 12)} por ano)`],
      ["Energia deslocada", `${num(en.D)} kWh/mês (${num(en.DP)} kWh de ponta)`],
      ...(a.invest > 0 ? [["Valor do sistema de baterias", brl(a.invest)], ["Payback", a.pb ? `${a.pb} meses (${meses(a.pb)})` : "acima de 25 anos"], ["Economia em 10 anos", brl0(a.e10)], ["Retorno em 10 anos", `${a.roi >= 0 ? "+" : "−"}${pct(Math.abs(a.roi))}`]] : [])];
  }
  let horaCerta = null;
  if (e.hc) {
    const h = S.horarios(st.dist), dm = ult.dimHC;
    horaCerta = [["Modalidade", "Tarifa Hora Certa (Branca), tarifas ANEEL"], ["Postos nos dias úteis", `ponta ${h.p}; intermediário ${h.i}`],
      ["Sem solar, convencional", `${brl(r0.conv.sem)}/mês`], ["Sem solar, Hora Certa", `${brl(r0.semHC)}/mês`],
      [vb ? "Com solar, convencional (sem bateria)" : "Com solar, convencional", `${brl(r0.conv.com)}/mês`], [vb ? "Com solar, Hora Certa (sem bateria)" : "Com solar, Hora Certa", `${brl(r0.total)}/mês`],
      ["Créditos na ponta", r0.fa.P < 0.9999 ? `${num(1 / r0.fa.P, 2)} kWh de crédito por kWh consumido` : "1 kWh de crédito por kWh (TE igual nos postos)"],
      ...(dm ? [["Geração para zerar a conta", `${num(dm.hc)} kWh/mês na Hora Certa; ${num(dm.conv)} kWh/mês na convencional`]] : []),
      ["Conta sem solar usada na economia", "na Hora Certa, com o mesmo consumo por posto"]];
  }
  const premissas = [
    `Tarifas oficiais da ANEEL (${r.regra.ato.replace("REH ANEEL", "REH")}), sem bandeira tarifária, valores sem reajuste futuro na conta do mês.`,
    `Fio B de 60% em 2026, 75% em 2027 e 90% em 2028 sobre a energia compensada (Lei 14.300/2022). ECR com fator de ${num(nb("fator", 52.4), 1)}%, prévia da ANEEL (Lei 15.269/2025, REN 1.176/2026).`,
    `CBS + IBS de ${num(nb("cbs", 10.5), 1)}% a partir de 2027; ICMS conforme a legislação de ${d.uf}.`,
    "A energia consumida enquanto o sistema gera não passa pelo medidor e não paga Fio B, ICMS, tributos nem ECR.",
    "Payback com reajuste anual projetado das tarifas, bandeira verde, Fio B de 100% a partir de 2029 e perda de 0,5% ao ano na geração.",
    "Bandeiras tarifárias (R$ por 100 kWh, sem tributos): amarela 1,885; vermelha patamar 1 4,463; vermelha patamar 2 7,877. Só a energia que paga tarifa cheia paga bandeira.",
    ...(arbitragemNaConta() ? [`Bateria sem geração própria: um ciclo por dia útil (${S.DIAS_UTEIS} por mês), carga com energia da rede no fora de ponta e descarga na ponta${e.grupo === "A" ? "" : " e depois no intermediário"}; eficiência de ${pct(ultArb.efic)} ida e volta e perda de capacidade de ${num(ultArb.perda * 100, 1)}% ao ano; conta sem e com bateria no mesmo faturamento, com reajuste anual projetado das tarifas.`] : []),
    ...(e.hc ? [
      `Tarifa Hora Certa: tarifas da modalidade Branca da ANEEL (REH ${S.TAR[st.dist].reh}). Créditos injetados no fora de ponta, usados primeiro no mesmo posto e convertidos pela relação da TE Energia nos outros postos (REN 1.000/2021, art. 655-G). Fio B, ICMS, tributos e ECR pela TUSD de cada posto; custo de disponibilidade na tarifa fora de ponta.`,
      "Enquadramento conforme comunicados da ANEEL de 11/12/2026 (CP 046/2025); a resolução definitiva ainda não foi publicada e os postos podem mudar no Ciclo 2. O perfil por posto é estimativa até a medição por posto.",
    ] : []),
  ];
  const bandeiras = (ult.bandeiras || []).filter((b) => b.id !== "verde").map((b) => [b.nome, b.sem, b.com]);
  return { cliente, consultor: $("consultor").value.trim(), data: hoje(), linhasDados, itens, retorno, bateria, horaCerta, premissas, bandeiras,
    resultado: { pct: r.pct, sem: r.semSolar, com: r.total, ref: `Conta de ${st.ano}${st.perfil === "gd1" ? "" : ", Fio B de " + M.PARCELA_FIO_B[+st.ano] * 100 + "%"}${e.hc ? " · Tarifa Hora Certa" : ""}${vb ? ` · com ${vb.q} ${vb.q > 1 ? "baterias" : "bateria"}` : ""}` } };
}
const msgTopo = (t) => { const el = $("msgTopo"); el.textContent = t; el.classList.toggle("esconde", !t); if (t) setTimeout(() => el.classList.add("esconde"), 6000); };
$("btnPdf").addEventListener("click", async () => {
  if (!ult) return;
  const b = $("btnPdf"); b.disabled = true; b.textContent = "Gerando…";
  if (!downloads) downloads = await use("downloads");
  const foraDoClaude = !window.claude;
  if (!downloads && !foraDoClaude) { msgTopo("O download do PDF não está disponível nesta visualização. Abra o simulador pelo Claude."); b.disabled = false; b.textContent = "Gerar relatório em PDF"; return; }
  try {
    if (!window.jspdf) await script(LIB.jspdf, "Não deu para carregar o gerador de PDF.");
    const blob = await window.Relatorio.gerar(dadosRelatorio());
    const nome = ($("cliente").value || "cliente").normalize("NFKC").replace(/[^\p{L}\p{N} ._-]/gu, "").trim().slice(0, 60) || "cliente";
    const arquivo = `Simulacao Solturi - ${nome}.pdf`;
    if (downloads) await downloads.save({ filename: arquivo, data: blob });
    else {
      // aberto fora do Claude (GitHub Pages ou arquivo local): download normal do navegador
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = arquivo; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    msgTopo("Relatório salvo.");
  } catch (err) {
    msgTopo(err?.code === "declined" ? "Download cancelado." : err?.code ? "Não deu para salvar o PDF aqui (" + err.code + ")." : "Não deu para gerar o PDF.");
  } finally { b.disabled = false; b.textContent = "Gerar relatório em PDF"; }
});

/* ---------------- novo atendimento ---------------- */
function msgAcao(texto, rotulo, acao) {
  const el = $("msgTopo");
  el.innerHTML = `${esc(texto)} <button type="button" class="btn" id="msgBt" style="min-height:36px;margin-left:8px">${esc(rotulo)}</button>`;
  el.classList.remove("esconde");
  $("msgBt").onclick = () => { acao(); el.classList.add("esconde"); };
  clearTimeout(msgAcao.t); msgAcao.t = setTimeout(() => el.classList.add("esconde"), 10000);
}
$("btnNovo").addEventListener("click", () => {
  const antes = ler(), consultor = $("consultor").value;
  aplicarEstado({ ...PADRAO, consultor, hc: antes.hc, cliente: "", endereco: "", uc: "", inicioComp: "", reservado: "", demMed: "", cipCom: "", pis: "", parcela: "", batQtd: 0 });
  for (const id of ["cliente", "endereco", "uc", "inicioComp", "reservado", "demMed", "cipCom", "pis", "parcela"]) $(id).value = "";
  $("arquivo").value = ""; $("lido").classList.add("esconde"); statusL(""); lido = null;
  if (document.body.classList.contains("apres")) $("btnApres").click();
  history.replaceState(null, "", "#economia"); abrirAba("economia");
  calcular(); window.scrollTo({ top: 0, behavior: "smooth" });
  msgAcao("Dados limpos para um novo atendimento.", "Desfazer", () => { aplicarEstado(antes); calcular(); });
});

/* ---------------- resumo e apresentação ---------------- */
function resumo() {
  if (!ult) return "";
  const { st, e } = ult, r = ult.rv || ult.r, vb = ult.vb, L = Object.fromEntries(r.linhas.map((l) => [l.id, l]));
  const out = ["*Simulação Solturi Energia Solar*"];
  if ($("cliente").value) out.push(`Cliente: ${$("cliente").value}` + ($("uc").value ? ` · UC ${$("uc").value}` : ""));
  out.push(`${S.DIST[st.dist].nome} · ${CLASSE[st.classe]} · consumo ${num(consumoTotal(e))} kWh/mês · ` + (st.beneficiaria ? `unidade beneficiária com ${num(e.geracao)} kWh/mês de créditos` : `geração ${num(e.geracao)} kWh/mês · ${num(e.simult * 100)}% simultâneo`), "");
  out.push(`*${pct(r.pct)} de economia${vb ? ` com ${vb.q} x ${vb.bat.nome}` : ""}*`, `Sem energia solar: ${brl(r.semSolar)}/mês`, `Com energia solar${vb ? " e baterias" : ""} (${st.ano}): ${brl(r.total)}/mês`);
  if (e.hc) out.push(`Tarifa Hora Certa: ${pct(ult.r.sh.P)} na ponta, ${pct(ult.r.sh.I)} no intermediário, ${pct(ult.r.sh.FP)} fora de ponta. Na convencional a conta com solar${vb ? ", sem bateria," : ""} seria ${brl(ult.r.conv.com)}/mês.`);
  for (const id of ["fiob", "icms", "ecr"]) if (L[id]?.valor > 0) out.push(`• ${id === "ecr" ? `ECR (fator ${num(nb("fator", 52.4), 1)}%, prévia ANEEL)` : L[id].nome}: ${brl(L[id].valor)}`);
  out.push(`Economia: ${brl(r.economia)}/mês, ${brl(r.economia * 12)}/ano`);
  const v2 = (ult.bandeiras || []).find((b) => b.id === "vermelha2");
  if (v2) out.push(`Na bandeira vermelha 2: sem solar a conta sobe ${brl(v2.sem)}/mês; com solar, só ${brl(v2.com)}/mês`);
  if (bateriaNaConta()) { const l = ultBat.tb.linhas[batQtd], b0 = ultBat.tb.base; out.push(`Só com solar, sem bateria: ${pct(b0.pct)} de economia, conta de ${brl(b0.total)}/mês. As baterias somam ${brl(l.ganho)}/mês.`); }
  if (arbitragemNaConta()) { const a = ultArb; out.push(`Bateria sem geração própria (${a.qtd} x ${a.bat.nome}): carrega fora de ponta e usa na ponta; ganho de ${brl(a.sel.ganho)}/mês` + (a.pb ? `, payback de ${meses(a.pb)}` : "")); }
  if (ult.pay?.pm) out.push(`Payback${ult.pay.fin?.ok ? " financiado" : ""}: ${ult.pay.pm} meses (${meses(ult.pay.pm)})`);
  out.push("", "Simulação sem vínculo com a distribuidora ou com a ANEEL.");
  if ($("consultor").value) out.push(`Consultor: ${$("consultor").value}`);
  return out.join("\n");
}
/* modo noite e dia: fica guardado neste navegador */
const CHAVE_TEMA = "solturi-tema";
const temaAtual = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
function aplicarTema(t) {
  if (t) document.documentElement.dataset.theme = t;
  const escuro = temaAtual() === "dark";
  $("btnTema").textContent = escuro ? "Modo dia" : "Modo noite";
  $("btnTema").setAttribute("aria-pressed", escuro);
  requestAnimationFrame(() => { desenharSimult(); desenharPay(); desenharPonta(); });
}
let temaSalvo = null; try { temaSalvo = localStorage.getItem(CHAVE_TEMA); } catch (e) {}
if (temaSalvo !== "dark" && temaSalvo !== "light") temaSalvo = null;
$("btnTema").addEventListener("click", () => {
  temaSalvo = temaAtual() === "dark" ? "light" : "dark";
  try { localStorage.setItem(CHAVE_TEMA, temaSalvo); } catch (e) {}
  aplicarTema(temaSalvo);
});
aplicarTema(temaSalvo);
// a escolha feita no botão vale mesmo se a janela do Claude trocar o tema depois
new MutationObserver(() => { if (temaSalvo && document.documentElement.dataset.theme !== temaSalvo) document.documentElement.dataset.theme = temaSalvo; else aplicarTema(); })
  .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
$("btnApres").addEventListener("click", () => {
  const on = document.body.classList.toggle("apres");
  $("btnApres").setAttribute("aria-pressed", on); $("btnApres").textContent = on ? "Sair da apresentação" : "Modo apresentação";
  $("apresCab").textContent = $("cliente").value ? `Proposta para ${$("cliente").value}` + ($("consultor").value ? ` · ${$("consultor").value}` : "") : "Sua conta de luz com energia solar";
  if (on && ["calculo", "manual", "config"].some((x) => $("t-" + x).getAttribute("aria-selected") === "true")) abrirAba("economia");
  window.scrollTo({ top: 0, behavior: "smooth" });
  requestAnimationFrame(() => { desenharSimult(); desenharPay(); });
});

/* ---------------- eventos ---------------- */
let pend = 0;
const agendar = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; calcular(); }); };
$("simult").addEventListener("input", () => { $("simultNum").value = $("simult").value; agendar(); });
// ao marcar beneficiária, sai do modo manual: ao desmarcar, o simultâneo volta a seguir o consumo de dia
$("beneficiaria").addEventListener("change", () => { if ($("beneficiaria").checked) $("simultManual").checked = false; });
$("simultNum").addEventListener("input", () => { $("simult").value = Math.min(100, Math.max(0, nb("simultNum"))); agendar(); });
$("batModelo").addEventListener("change", () => { const b = S.BATERIAS.find((x) => x.id === $("batModelo").value); $("batUtil").value = b.util; batQtd = Math.min(batQtd, b.max); agendar(); });
$("batMenos").addEventListener("click", () => { batQtd = Math.max(0, batQtd - 1); agendar(); });
// ao escolher a primeira bateria (com o solar), ela já entra na economia, no retorno e no relatório
const entrouBateria = (antes) => { if (!antes && batQtd > 0 && modoBat() === "solar") $("batRel").checked = true; };
$("batMais").addEventListener("click", () => { const antes = batQtd; batQtd = Math.min(bateriaAtual().max, batQtd + 1); entrouBateria(antes); agendar(); });
$("batSug").addEventListener("click", () => { const tb = modoBat() === "ponta" ? ultArb?.tb : ultBat?.tb; if (tb?.sugestao) { const antes = batQtd; batQtd = tb.sugestao; entrouBateria(antes); agendar(); } });
for (const el of document.querySelectorAll("input[name=ecoBat]")) el.addEventListener("change", () => { $("batRel").checked = radio("ecoBat") === "com"; agendar(); });
// Tarifa Hora Certa
$("btnHC").addEventListener("click", () => {
  const liga = !$("hc").checked;
  $("hc").checked = liga;
  // ao ligar pela primeira vez, o simultâneo do fora de ponta parte do consumo simultâneo informado
  if (liga && !$("hcSimEditado").checked) {
    const fp = Math.max(1, nb("hcFP", 77));
    $("hcSimNum").value = Math.min(100, Math.max(0, Math.round((nb("simultNum") / fp) * 100)));
    $("hcSim").value = $("hcSimNum").value;
  }
  agendar();
});
const completarFP = () => { const fp = 100 - Math.max(0, nb("hcP")) - Math.max(0, nb("hcI")); if (fp >= 0) $("hcFP").value = Math.round(fp * 10) / 10; };
$("hcP").addEventListener("input", completarFP);
$("hcI").addEventListener("input", completarFP);
$("hcSim").addEventListener("input", () => { $("hcSimNum").value = $("hcSim").value; $("hcSimEditado").checked = true; agendar(); });
$("hcSimNum").addEventListener("input", () => { $("hcSim").value = Math.min(100, Math.max(0, nb("hcSimNum"))); $("hcSimEditado").checked = true; });
$("hcPresets").addEventListener("click", (ev) => {
  const b = ev.target.closest("button[data-p]"); if (!b) return;
  $("hcP").value = b.dataset.p; $("hcI").value = b.dataset.i; completarFP();
  if (!$("beneficiaria").checked) { $("hcSimNum").value = b.dataset.s; $("hcSim").value = b.dataset.s; $("hcSimEditado").checked = true; }
  agendar();
});
$("hcProd").addEventListener("input", agendar);
for (const el of document.querySelectorAll("input[name=batModo]")) el.addEventListener("change", agendar);
for (const id of ["arbInvest", "arbPerda"]) $(id).addEventListener("input", agendar);
$("arbLigarHC").addEventListener("click", () => { if (!$("hc").checked) $("btnHC").click(); });
$("hcUsarGer").addEventListener("click", () => {
  if (!ult?.dimHC) return;
  $("geracao").value = Math.round(ult.dimHC.hc);
  agendar();
  msgTopo(`Geração ajustada para ${num(Math.round(ult.dimHC.hc))} kWh/mês.`);
});
for (const id of ["form", "formFin"]) { $(id).addEventListener("input", agendar); $(id).addEventListener("change", agendar); }
for (const id of ["batUtil", "batEfic", "batRel"]) { $(id).addEventListener("input", agendar); $(id).addEventListener("change", agendar); }
const ioHeroi = new IntersectionObserver(([en]) => $("barraFixa").classList.toggle("on", !en.isIntersecting && !!ult), { threshold: 0 });
ioHeroi.observe($("heroi"));

/* ---------------- aba Configuração: reajuste das tarifas no retorno (fica salvo neste navegador) ---------------- */
const CHAVE_REAJ = "solturi-reajuste-v1";
const ROT_REAJ = { 2027: "2027", 2028: "2028", depois: "2029 em diante" };
const pct2 = (v) => num(v * 100, 2) + "%";
function preencherCfg(rj) {
  for (const k of S.ANOS_REAJUSTE) { $("cfgIpca" + k).value = +(rj.ipca[k] * 100).toFixed(2); $("cfgReal" + k).value = +(rj.real[k] * 100).toFixed(2); }
}
function mostrarCfg() {
  const rj = S.lerReajuste(), P = S.REAJUSTE_PADRAO;
  for (const k of S.ANOS_REAJUSTE) $("cfgTot" + k).textContent = pct2((1 + rj.ipca[k]) * (1 + rj.real[k]) - 1);
  const padrao = S.ANOS_REAJUSTE.every((k) => Math.abs(rj.ipca[k] - P.ipca[k]) < 1e-9 && Math.abs(rj.real[k] - P.real[k]) < 1e-9);
  $("cfgStatus").textContent = padrao ? `Usando o padrão: IPCA do ${P.fonte} e aumento real de ${pct2(P.real.depois)} ao ano.` : "Percentuais personalizados, salvos neste navegador.";
  $("cfgPadrao").disabled = padrao;
  return padrao;
}
function aplicarCfg() {
  const v = (id) => { const x = parseFloat(String($(id).value).replace(",", ".")); return Number.isFinite(x) ? x / 100 : NaN; };
  const rj = S.definirReajuste({ ipca: Object.fromEntries(S.ANOS_REAJUSTE.map((k) => [k, v("cfgIpca" + k)])), real: Object.fromEntries(S.ANOS_REAJUSTE.map((k) => [k, v("cfgReal" + k)])) });
  try { if (mostrarCfg()) localStorage.removeItem(CHAVE_REAJ); else localStorage.setItem(CHAVE_REAJ, JSON.stringify(rj)); } catch (e) {}
  agendar();
}
function renderCfgEfeito() {
  const p = ult?.pay, figs = [];
  if (p) {
    figs.push({ k: "Payback à vista", v: p.pb ? `${p.pb} meses` : "—", d: p.pb ? meses(p.pb) : p.invest ? "não se paga em 30 anos" : "informe o valor do kit em Pagamento e retorno", c: "dest" });
    if (p.fin?.ok) figs.push({ k: "Payback financiado", v: p.pbFin ? `${p.pbFin} meses` : "—", d: p.pbFin ? meses(p.pbFin) : "não se paga em 30 anos" });
    figs.push({ k: "Economia em 25 anos", v: brl0(p.e25), d: p.comBat ? "com as baterias e os percentuais acima" : "com os percentuais acima" });
  }
  if (ultArb?.serie) figs.push({ k: "Payback da bateria sem geração", v: ultArb.pb ? `${ultArb.pb} meses` : "—", d: ultArb.pb ? meses(ultArb.pb) : ultArb.invest ? "não se paga em 25 anos" : "informe o valor do sistema" });
  $("cfgEfeito").innerHTML = figs.length ? figs.map((f) => `<div class="fg ${f.c || ""}"><div class="k">${esc(f.k)}</div><div class="v num">${esc(f.v)}</div><div class="d">${esc(f.d)}</div></div>`).join("") : '<p class="dica">Preencha a simulação para ver o efeito.</p>';
}
$("cfgLinhas").innerHTML = S.ANOS_REAJUSTE.map((k) => `<tr><th scope="row">${ROT_REAJ[k]}</th>` +
  `<td><div class="unid"><input class="inp num" id="cfgIpca${k}" type="number" inputmode="decimal" step="0.01" min="-20" max="50" aria-label="IPCA projetado, reajuste em ${ROT_REAJ[k]}"><span>%</span></div></td>` +
  `<td><div class="unid"><input class="inp num" id="cfgReal${k}" type="number" inputmode="decimal" step="0.01" min="-20" max="50" aria-label="Aumento real, reajuste em ${ROT_REAJ[k]}"><span>%</span></div></td>` +
  `<td class="n num" id="cfgTot${k}"></td></tr>`).join("");
{ let salvo = null; try { salvo = JSON.parse(localStorage.getItem(CHAVE_REAJ) || "null"); } catch (e) {} preencherCfg(S.definirReajuste(salvo)); mostrarCfg(); }
$("cfgLinhas").addEventListener("input", aplicarCfg);
// ao sair do campo, mostra o valor que ficou valendo (campo vazio ou fora da faixa volta ao padrão)
$("cfgLinhas").addEventListener("change", () => preencherCfg(S.lerReajuste()));
$("cfgPadrao").addEventListener("click", () => { preencherCfg(S.definirReajuste(null)); aplicarCfg(); });

restaurar();
abrirAba(location.hash.slice(1) || "economia");
calcular();
window.SolturiApp = { dadosRelatorio, resumo };
}
