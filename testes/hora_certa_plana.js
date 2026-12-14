// Teste: com as tarifas dos três postos iguais à convencional, a conta da Tarifa Hora Certa tem de bater com o motor validado (diferença de centavos).
// Rode com: node testes/hora_certa_plana.js
// Com as tarifas dos três postos iguais à convencional, a conta da Hora Certa tem de bater com o motor validado.
const path = require('path'); require(path.join(__dirname, '..', 'motor.js')); require(path.join(__dirname, '..', 'simulador.js'));
const S = globalThis.Simulador;
const orig = JSON.parse(JSON.stringify(S.HC));
for (const [id, t] of Object.entries(S.TAR)) for (const sg of ["B1","B2","B3"]) {
  const c = t[sg]; const row = [c.TUSD, c.TE, c.TE_SCEE, c.FIOB, orig[id].TEEc];
  S.HC[id][sg] = [row.slice(), row.slice(), row.slice()];
}
let n = 0, maxd = 0, pior = null;
const dists = Object.keys(S.TAR), classes = ["residencial","comercial","industrial","rural"];
for (const dist of dists) for (const classe of classes) for (const perfil of ["novo","gd2","gd1"]) for (const ano of [2026,2027,2028,2029]) {
  if (perfil === "novo" && ano < 2027) continue;
  for (const consumo of [60, 140, 400, 1000, 2500]) for (const ger of [0, 300, 900, 4000]) for (const lig of ["mono","tri"]) for (const sim of [0, 0.4, 0.8]) {
    for (const bandeira of [0, 0.04463]) {
      const e = { grupo: "B", dist, classe, perfil, ano, consumo, geracao: ger, ligacao: lig, fatorEcr: 0.524, cbsIbs: 0.105, bandeira, cosipSem: 30, cosipCom: 20 };
      if (S.DIST[dist].uf === "PR") e.cenario = ano >= 2028 && perfil === "gd1" ? "tributada" : "isenta";
      const rb = S.calcB({ ...e, simult: sim });
      for (const postos of [{ P: 0, I: 0, FP: 100 }, { P: 15, I: 8, FP: 77 }]) {
        const simFP = Math.min(1, sim / (postos.FP / 100));
        if (sim > postos.FP / 100) continue;
        const rh = S.calcHC({ ...e, hc: true, postos, simFP, hcBase: "hc" });
        const d1 = Math.abs(rh.total - rb.total), d2 = Math.abs(rh.semHC - rb.semSolar);
        const d = Math.max(d1, d2); n++;
        if (d > maxd) { maxd = d; pior = { dist, classe, perfil, ano, consumo, ger, lig, sim, postos, bandeira, hc: rh.total, motor: rb.total, semHC: rh.semHC, semMotor: rb.semSolar, linhasHC: rh.linhas.map(l=>l.id+':'+l.valor).join(' '), linhasM: rb.linhas.map(l=>l.id+':'+l.valor).join(' ') }; }
      }
    }
  }
}
console.log("casos", n, "maior diferença R$", maxd.toFixed(2));
console.log(pior);
