/* Simulador Solturi: camada sobre o motor (window.Motor).
   - tarifas oficiais da ANEEL (componentes tarifárias 2026) de 27 distribuidoras de SC e PR
   - Tarifa Hora Certa (modalidade Branca): três postos, créditos convertidos pela TE Energia, Fio B, ICMS, CBS e ECR por posto
   - ICMS por estado e classe (faturas reais da Celesc), geração informada, Grupo A verde,
     baterias WEG, payback mês a mês e financiamento. */
(function (global) {
"use strict";
const M = global.Motor;
const TAR = {"CELESC":{"ini":"2026-08-22","fim":"2027-08-21","reh":"3.602","B1":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.132790301,"TE_SCEE":0.04043},"B2":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.132790301,"TE_SCEE":0.04043},"B3":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.132790301,"TE_SCEE":0.04043},"A4":{"TE_FP":0.32908,"TUSD_FP":0.17119,"FIOB_FP":0,"TE_P":0.52711,"TUSD_P":1.18924,"FIOB_P":0.649752237,"DEM":20.27,"FIOB_DEM":8.858284786,"TE_SCEE_FP":0.04031,"TE_SCEE_P":0.04031}},"CEJAMA":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.762","B1":{"TE":0.21145,"TUSD":0.5587,"FIOB":0.262009787,"TE_SCEE":0.02127},"B2":{"TE":0.21145,"TUSD":0.5587,"FIOB":0.262009787,"TE_SCEE":0.02127},"B3":{"TE":0.21145,"TUSD":0.5587,"FIOB":0.262009787,"TE_SCEE":0.02127},"A4":{"TE_FP":0.21145,"TUSD_FP":0.12722,"FIOB_FP":0,"TE_P":0.21145,"TUSD_P":2.34395,"FIOB_P":1.282465075,"DEM":36.98,"FIOB_DEM":14.59497842,"TE_SCEE_FP":0.02127,"TE_SCEE_P":0.02127}},"CERAL ANITÁPOLIS":{"ini":"2026-11-30","fim":"2027-11-29","reh":"4.509","B1":{"TE":0.21434,"TUSD":0.67922,"FIOB":0.232049553,"TE_SCEE":-0.00037},"B2":{"TE":0.21434,"TUSD":0.67922,"FIOB":0.232049553,"TE_SCEE":-0.00037},"B3":{"TE":0.21434,"TUSD":0.67922,"FIOB":0.232049553,"TE_SCEE":-0.00037},"A4":{"TE_FP":0.21434,"TUSD_FP":0.17603,"FIOB_FP":0,"TE_P":0.21434,"TUSD_P":2.59736,"FIOB_P":1.135818761,"DEM":43.67,"FIOB_DEM":12.926100274,"TE_SCEE_FP":-0.00037,"TE_SCEE_P":-0.00037}},"CERBRANORTE":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.764","B1":{"TE":0.2198,"TUSD":0.43178,"FIOB":0.169714446,"TE_SCEE":0.03136},"B2":{"TE":0.2198,"TUSD":0.43178,"FIOB":0.169714446,"TE_SCEE":0.03136},"B3":{"TE":0.2198,"TUSD":0.43178,"FIOB":0.169714446,"TE_SCEE":0.03136},"A4":{"TE_FP":0.2198,"TUSD_FP":0.14131,"FIOB_FP":0,"TE_P":0.2198,"TUSD_P":1.46242,"FIOB_P":0.830705592,"DEM":21.18,"FIOB_DEM":9.453769076,"TE_SCEE_FP":0.03136,"TE_SCEE_P":0.03136}},"CEREJ":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.765","B1":{"TE":0.29664,"TUSD":0.76292,"FIOB":0.306471592,"TE_SCEE":-0.00063},"B2":{"TE":0.29664,"TUSD":0.76292,"FIOB":0.306471592,"TE_SCEE":-0.00063},"B3":{"TE":0.29664,"TUSD":0.76292,"FIOB":0.306471592,"TE_SCEE":-0.00063},"A4":{"TE_FP":0.29664,"TUSD_FP":0.16792,"FIOB_FP":0,"TE_P":0.29664,"TUSD_P":3.32637,"FIOB_P":1.771021844,"DEM":43.89,"FIOB_DEM":20.577231215,"TE_SCEE_FP":-0.00063,"TE_SCEE_P":-0.00063}},"CERGAL":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.767","B1":{"TE":0.25937,"TUSD":0.60643,"FIOB":0.35161005,"TE_SCEE":0.0303},"B2":{"TE":0.25937,"TUSD":0.60643,"FIOB":0.35161005,"TE_SCEE":0.0303},"B3":{"TE":0.25937,"TUSD":0.60643,"FIOB":0.35161005,"TE_SCEE":0.0303},"A4":{"TE_FP":0.25937,"TUSD_FP":0.13127,"FIOB_FP":0,"TE_P":0.25937,"TUSD_P":2.4472,"FIOB_P":1.721033883,"DEM":33.82,"FIOB_DEM":19.585976261,"TE_SCEE_FP":0.0303,"TE_SCEE_P":0.0303}},"CERGAPA":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.768","B1":{"TE":0.25304,"TUSD":0.29207,"FIOB":0,"TE_SCEE":0.02808},"B2":{"TE":0.25304,"TUSD":0.29207,"FIOB":0,"TE_SCEE":0.02808},"B3":{"TE":0.25304,"TUSD":0.29207,"FIOB":0,"TE_SCEE":0.02808},"A4":{"TE_FP":0.25304,"TUSD_FP":0.14548,"FIOB_FP":0,"TE_P":0.25304,"TUSD_P":0.77848,"FIOB_P":0,"DEM":15.16,"FIOB_DEM":0,"TE_SCEE_FP":0.02808,"TE_SCEE_P":0.02808}},"CERGRAL":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.769","B1":{"TE":0.23506,"TUSD":0.25523,"FIOB":0.000285448,"TE_SCEE":0.03019},"B2":{"TE":0.23506,"TUSD":0.25523,"FIOB":0.000285448,"TE_SCEE":0.03019},"B3":{"TE":0.23506,"TUSD":0.25523,"FIOB":0.000285448,"TE_SCEE":0.03019},"A4":{"TE_FP":0.23506,"TUSD_FP":0.14184,"FIOB_FP":0,"TE_P":0.23506,"TUSD_P":0.60095,"FIOB_P":0.001397189,"DEM":10.68,"FIOB_DEM":0.015900589,"TE_SCEE_FP":0.03019,"TE_SCEE_P":0.03019}},"CERMOFUL":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.778","B1":{"TE":0.30403,"TUSD":0.61388,"FIOB":0.338976847,"TE_SCEE":0.0254},"B2":{"TE":0.30403,"TUSD":0.61388,"FIOB":0.338976847,"TE_SCEE":0.0254},"B3":{"TE":0.30403,"TUSD":0.61388,"FIOB":0.338976847,"TE_SCEE":0.0254},"A4":{"TE_FP":0.30403,"TUSD_FP":0.13534,"FIOB_FP":0,"TE_P":0.30403,"TUSD_P":2.51444,"FIOB_P":1.745933847,"DEM":43.94,"FIOB_DEM":23.802792232,"TE_SCEE_FP":0.0254,"TE_SCEE_P":0.0254}},"CERPALO":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.771","B1":{"TE":0.32119,"TUSD":0.69852,"FIOB":0.398262371,"TE_SCEE":0.00354},"B2":{"TE":0.32119,"TUSD":0.69852,"FIOB":0.398262371,"TE_SCEE":0.00354},"B3":{"TE":0.32119,"TUSD":0.69852,"FIOB":0.398262371,"TE_SCEE":0.00354},"A4":{"TE_FP":0.32119,"TUSD_FP":0.13352,"FIOB_FP":0,"TE_P":0.32119,"TUSD_P":3.33119,"FIOB_P":2.301457114,"DEM":41.8,"FIOB_DEM":26.740343149,"TE_SCEE_FP":0.00354,"TE_SCEE_P":0.00354}},"CERSAD DISTRIBUI":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.772","B1":{"TE":0.13946,"TUSD":0.26556,"FIOB":0,"TE_SCEE":0.02853},"B2":{"TE":0.13946,"TUSD":0.26556,"FIOB":0,"TE_SCEE":0.02853},"B3":{"TE":0.13946,"TUSD":0.26556,"FIOB":0,"TE_SCEE":0.02853},"A4":{"TE_FP":0.13946,"TUSD_FP":0.11705,"FIOB_FP":0,"TE_P":0.13946,"TUSD_P":0.89593,"FIOB_P":0,"DEM":24.78,"FIOB_DEM":0,"TE_SCEE_FP":0.02853,"TE_SCEE_P":0.02853}},"CERSUL":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.773","B1":{"TE":0.31999,"TUSD":0.3906,"FIOB":0.158905524,"TE_SCEE":0.03478},"B2":{"TE":0.31999,"TUSD":0.3906,"FIOB":0.158905524,"TE_SCEE":0.03478},"B3":{"TE":0.31999,"TUSD":0.3906,"FIOB":0.158905524,"TE_SCEE":0.03478},"A4":{"TE_FP":0.31999,"TUSD_FP":0.13707,"FIOB_FP":0,"TE_P":0.31999,"TUSD_P":1.20967,"FIOB_P":0.777798637,"DEM":20.27,"FIOB_DEM":8.851715816,"TE_SCEE_FP":0.03478,"TE_SCEE_P":0.03478}},"CERTREL":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.774","B1":{"TE":0.21719,"TUSD":1.00701,"FIOB":0.611834907,"TE_SCEE":-0.00145},"B2":{"TE":0.21719,"TUSD":1.00701,"FIOB":0.611834907,"TE_SCEE":-0.00145},"B3":{"TE":0.21719,"TUSD":1.00701,"FIOB":0.611834907,"TE_SCEE":-0.00145},"A4":{"TE_FP":0.21719,"TUSD_FP":0.17105,"FIOB_FP":0,"TE_P":0.21719,"TUSD_P":4.30203,"FIOB_P":2.994761903,"DEM":61.29,"FIOB_DEM":34.081667521,"TE_SCEE_FP":-0.00145,"TE_SCEE_P":-0.00145}},"COOPERA":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.775","B1":{"TE":0.16433,"TUSD":0.55827,"FIOB":0.350431229,"TE_SCEE":-0.00055},"B2":{"TE":0.16433,"TUSD":0.55827,"FIOB":0.350431229,"TE_SCEE":-0.00055},"B3":{"TE":0.16433,"TUSD":0.55827,"FIOB":0.350431229,"TE_SCEE":-0.00055},"A4":{"TE_FP":0.16433,"TUSD_FP":0.1286,"FIOB_FP":0,"TE_P":0.16433,"TUSD_P":2.08842,"FIOB_P":1.715264103,"DEM":29.31,"FIOB_DEM":19.520471305,"TE_SCEE_FP":-0.00055,"TE_SCEE_P":-0.00055}},"COOPERALIANÇA":{"ini":"2026-08-29","fim":"2027-08-28","reh":"3.398","B1":{"TE":0.25829,"TUSD":0.49944,"FIOB":0.186965574,"TE_SCEE":0.03352},"B2":{"TE":0.25829,"TUSD":0.49944,"FIOB":0.186965574,"TE_SCEE":0.03352},"B3":{"TE":0.25829,"TUSD":0.49944,"FIOB":0.186965574,"TE_SCEE":0.03352},"A4":{"TE_FP":0.24665,"TUSD_FP":0.17119,"FIOB_FP":0,"TE_P":0.38797,"TUSD_P":1.18924,"FIOB_P":0.648058885,"DEM":20.27,"FIOB_DEM":10.331512603,"TE_SCEE_FP":0.03365,"TE_SCEE_P":0.03365}},"COOPERCOCAL":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.781","B1":{"TE":0.32933,"TUSD":0.46694,"FIOB":0.264482831,"TE_SCEE":0.0307},"B2":{"TE":0.32933,"TUSD":0.46694,"FIOB":0.264482831,"TE_SCEE":0.0307},"B3":{"TE":0.32933,"TUSD":0.46694,"FIOB":0.264482831,"TE_SCEE":0.0307},"A4":{"TE_FP":0.32933,"TUSD_FP":0.12514,"FIOB_FP":0,"TE_P":0.32933,"TUSD_P":1.78589,"FIOB_P":1.362245033,"DEM":28.07,"FIOB_DEM":18.571858005,"TE_SCEE_FP":0.0307,"TE_SCEE_P":0.0307}},"COOPERMILA":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.776","B1":{"TE":0.23114,"TUSD":0.49649,"FIOB":0.136672224,"TE_SCEE":0.0359},"B2":{"TE":0.23114,"TUSD":0.49649,"FIOB":0.136672224,"TE_SCEE":0.0359},"B3":{"TE":0.23114,"TUSD":0.49649,"FIOB":0.136672224,"TE_SCEE":0.0359},"A4":{"TE_FP":0.23114,"TUSD_FP":0.16411,"FIOB_FP":0,"TE_P":0.23114,"TUSD_P":2.0601,"FIOB_P":0.789794105,"DEM":27.76,"FIOB_DEM":9.17663777,"TE_SCEE_FP":0.0359,"TE_SCEE_P":0.0359}},"COOPERZEM":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.782","B1":{"TE":0.20964,"TUSD":0.2744,"FIOB":0.059610846,"TE_SCEE":0.02829},"B2":{"TE":0.20964,"TUSD":0.2744,"FIOB":0.059610846,"TE_SCEE":0.02829},"B3":{"TE":0.20964,"TUSD":0.2744,"FIOB":0.059610846,"TE_SCEE":0.02829},"A4":{"TE_FP":0.20964,"TUSD_FP":0.13131,"FIOB_FP":0,"TE_P":0.20964,"TUSD_P":0.70949,"FIOB_P":0.307031572,"DEM":12.81,"FIOB_DEM":4.185845143,"TE_SCEE_FP":0.02829,"TE_SCEE_P":0.02829}},"COORSEL":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.777","B1":{"TE":0.21196,"TUSD":0.37778,"FIOB":0.077494169,"TE_SCEE":0.03286},"B2":{"TE":0.21196,"TUSD":0.37778,"FIOB":0.077494169,"TE_SCEE":0.03286},"B3":{"TE":0.21196,"TUSD":0.37778,"FIOB":0.077494169,"TE_SCEE":0.03286},"A4":{"TE_FP":0.21196,"TUSD_FP":0.13283,"FIOB_FP":0,"TE_P":0.21196,"TUSD_P":1.37023,"FIOB_P":0.379312629,"DEM":24.84,"FIOB_DEM":4.316729335,"TE_SCEE_FP":0.03286,"TE_SCEE_P":0.03286}},"Ceraçá":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.763","B1":{"TE":0.28684,"TUSD":0.47505,"FIOB":0.122485088,"TE_SCEE":0.0176},"B2":{"TE":0.28684,"TUSD":0.47505,"FIOB":0.122485088,"TE_SCEE":0.0176},"B3":{"TE":0.28684,"TUSD":0.47505,"FIOB":0.122485088,"TE_SCEE":0.0176},"A4":{"TE_FP":0.28684,"TUSD_FP":0.14995,"FIOB_FP":0,"TE_P":0.28684,"TUSD_P":1.79564,"FIOB_P":0.707810499,"DEM":23.98,"FIOB_DEM":8.223982823,"TE_SCEE_FP":0.0176,"TE_SCEE_P":0.0176}},"CODESAM":{"ini":"2026-09-30","fim":"2027-09-29","reh":"3.780","B1":{"TE":0.2785,"TUSD":0.38768,"FIOB":0.168317526,"TE_SCEE":0.03182},"B2":{"TE":0.2785,"TUSD":0.38768,"FIOB":0.168317526,"TE_SCEE":0.03182},"B3":{"TE":0.2785,"TUSD":0.38768,"FIOB":0.168317526,"TE_SCEE":0.03182},"A4":{"TE_FP":0.2785,"TUSD_FP":0.12208,"FIOB_FP":0,"TE_P":0.2785,"TUSD_P":1.43783,"FIOB_P":0.866936101,"DEM":26.1,"FIOB_DEM":11.819176267,"TE_SCEE_FP":0.03182,"TE_SCEE_P":0.03182}},"DCELT":{"ini":"2026-08-29","fim":"2027-08-28","reh":"3.380","B1":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.142511762,"TE_SCEE":0.04043},"B2":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.142511762,"TE_SCEE":0.04043},"B3":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.142511762,"TE_SCEE":0.04043},"A4":{"TE_FP":0.30437,"TUSD_FP":0.14669,"FIOB_FP":0,"TE_P":0.49252,"TUSD_P":1.41348,"FIOB_P":0.346420006,"DEM":20.35,"FIOB_DEM":7.009685513,"TE_SCEE_FP":0.02987,"TE_SCEE_P":0.02987}},"EFLJC":{"ini":"2026-08-29","fim":"2027-08-28","reh":"3.392","B1":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.280538558,"TE_SCEE":0.04043},"B2":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.280538558,"TE_SCEE":0.04043},"B3":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.280538558,"TE_SCEE":0.04043},"A4":{"TE_FP":0.3193,"TUSD_FP":0.17119,"FIOB_FP":0,"TE_P":0.54619,"TUSD_P":1.18924,"FIOB_P":0.438763184,"DEM":20.27,"FIOB_DEM":6.463500655,"TE_SCEE_FP":0.00417,"TE_SCEE_P":0.00417}},"EFLUL":{"ini":"2026-08-29","fim":"2027-08-28","reh":"3.395","B1":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.197768441,"TE_SCEE":0.04043},"B2":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.197768441,"TE_SCEE":0.04043},"B3":{"TE":0.34571,"TUSD":0.41404,"FIOB":0.197768441,"TE_SCEE":0.04043},"A4":{"TE_FP":0.24638,"TUSD_FP":0.17119,"FIOB_FP":0,"TE_P":0.38911,"TUSD_P":1.18924,"FIOB_P":0.356006557,"DEM":20.27,"FIOB_DEM":13.108750365,"TE_SCEE_FP":0.03123,"TE_SCEE_P":0.03123}},"COPEL-DIS":{"ini":"2026-06-24","fim":"2027-06-23","reh":"3.592","B1":{"TE":0.31085,"TUSD":0.45717,"FIOB":0.2145356,"TE_SCEE":0.0302},"B2":{"TE":0.31085,"TUSD":0.45717,"FIOB":0.2145356,"TE_SCEE":0.0302},"B3":{"TE":0.31085,"TUSD":0.45717,"FIOB":0.2145356,"TE_SCEE":0.0302},"A4":{"TE_FP":0.29575,"TUSD_FP":0.14659,"FIOB_FP":0,"TE_P":0.47555,"TUSD_P":1.46339,"FIOB_P":1.018535062,"DEM":25.33,"FIOB_DEM":16.079775956,"TE_SCEE_FP":0.03009,"TE_SCEE_P":0.03009}},"COCEL":{"ini":"2026-06-29","fim":"2027-06-28","reh":"3.595","B1":{"TE":0.29303,"TUSD":0.44134,"FIOB":0.153571441,"TE_SCEE":0.03221},"B2":{"TE":0.29303,"TUSD":0.44134,"FIOB":0.153571441,"TE_SCEE":0.03221},"B3":{"TE":0.29303,"TUSD":0.44134,"FIOB":0.153571441,"TE_SCEE":0.03221},"A4":{"TE_FP":0.27903,"TUSD_FP":0.12436,"FIOB_FP":0,"TE_P":0.44749,"TUSD_P":1.39731,"FIOB_P":0.422332002,"DEM":16.82,"FIOB_DEM":5.446109187,"TE_SCEE_FP":0.03224,"TE_SCEE_P":0.03224}},"ESS":{"ini":"2026-07-12","fim":"2027-07-11","reh":"3.599","B1":{"TE":0.32156,"TUSD":0.49268,"FIOB":0.200814806,"TE_SCEE":0.03124},"B2":{"TE":0.32156,"TUSD":0.49268,"FIOB":0.200814806,"TE_SCEE":0.03124},"B3":{"TE":0.32156,"TUSD":0.49268,"FIOB":0.200814806,"TE_SCEE":0.03124},"A4":{"TE_FP":0.3058,"TUSD_FP":0.14535,"FIOB_FP":0,"TE_P":0.49245,"TUSD_P":1.38143,"FIOB_P":0.711280351,"DEM":26.14,"FIOB_DEM":13.934808954,"TE_SCEE_FP":0.03103,"TE_SCEE_P":0.03103}}};
// Tarifa Hora Certa (modalidade Branca) por posto: [fora ponta, intermediário, ponta] x [TUSD, TE, TE SCEE, Fio B, TE Energia], R$/kWh sem tributos.
// Dados abertos da ANEEL (tarifas de aplicação e componentes tarifárias 2026), consulta de 13/12/2026.
const HC = {"COORSEL":{"B1":[[0.28537,0.21196,0.03286,0.041846852,0.167564059],[0.50233,0.21196,0.03286,0.125540575,0.167564059],[0.71929,0.21196,0.03286,0.20923424,0.167564059]],"B2":[[0.29541,0.21196,0.03286,0.045721554,0.167564059],[0.53241,0.21196,0.03286,0.137164738,0.167564059],[0.76949,0.21196,0.03286,0.228607807,0.167564059]],"B3":[[0.31351,0.21196,0.03286,0.05269609,0.167564059],[0.58668,0.21196,0.03286,0.158088173,0.167564059],[0.8599,0.21196,0.03286,0.26348018,0.167564059]],"TEEc":0.167564059},"Ceraçá":{"B1":[[0.36033,0.28684,0.0176,0.066141851,0.258198203],[0.62989,0.28684,0.0176,0.198425913,0.258198203],[0.89952,0.28684,0.0176,0.330709735,0.258198203]],"B2":[[0.37267,0.28684,0.0176,0.072266176,0.258198203],[0.66722,0.28684,0.0176,0.216798558,0.258198203],[0.96178,0.28684,0.0176,0.36133106,0.258198203]],"B3":[[0.39766,0.28684,0.0176,0.084514796,0.258198203],[0.74214,0.28684,0.0176,0.253544027,0.258198203],[1.08668,0.28684,0.0176,0.422573439,0.258198203]],"TEEc":0.258198203},"CODESAM":{"B1":[[0.28608,0.2785,0.03182,0.095941111,0.235442013],[0.55545,0.2785,0.03182,0.28782307,0.235442013],[0.82482,0.2785,0.03182,0.479705029,0.235442013]],"B2":[[0.2908,0.2785,0.03182,0.099307346,0.235442013],[0.56963,0.2785,0.03182,0.297922168,0.235442013],[0.84845,0.2785,0.03182,0.49653686,0.235442013]],"B3":[[0.31207,0.2785,0.03182,0.114455928,0.235442013],[0.63343,0.2785,0.03182,0.343367785,0.235442013],[0.95478,0.2785,0.03182,0.572279773,0.235442013]],"TEEc":0.235442013},"DCELT":{"B1":[[0.33169,0.3292,0.04043,0.081231664,0.250721869],[0.55002,0.3292,0.04043,0.243695086,0.250721869],[0.76835,0.52723,0.04043,0.406158414,0.431241614]],"B2":[[0.33552,0.3292,0.04043,0.088357257,0.250721869],[0.56151,0.3292,0.04043,0.265071865,0.250721869],[0.7875,0.52723,0.04043,0.441786378,0.431241614]],"B3":[[0.35276,0.3292,0.04043,0.095482849,0.250721869],[0.61322,0.3292,0.04043,0.286448548,0.250721869],[0.87369,0.52723,0.04043,0.477414342,0.431241614]],"TEEc":0.265765181},"EFLJC":{"B1":[[0.33169,0.3292,0.04043,0.168323174,0.305647834],[0.55002,0.3292,0.04043,0.504969521,0.305647834],[0.76835,0.52723,0.04043,0.841615771,0.525714275]],"B2":[[0.33552,0.3292,0.04043,0.148685452,0.305647834],[0.56151,0.3292,0.04043,0.446056357,0.305647834],[0.7875,0.52723,0.04043,0.743427261,0.525714275]],"B3":[[0.35276,0.3292,0.04043,0.199182395,0.305647834],[0.61322,0.3292,0.04043,0.597547184,0.305647834],[0.87369,0.52723,0.04043,0.99591207,0.525714275]],"TEEc":0.323986704},"EFLUL":{"B1":[[0.33169,0.3292,0.04043,0.112728021,0.18806117],[0.55002,0.3292,0.04043,0.338184063,0.18806117],[0.76835,0.52723,0.04043,0.563640105,0.323465212]],"B2":[[0.33552,0.3292,0.04043,0.122616491,0.18806117],[0.56151,0.3292,0.04043,0.367849377,0.18806117],[0.7875,0.52723,0.04043,0.613082263,0.323465212]],"B3":[[0.35276,0.3292,0.04043,0.142393335,0.18806117],[0.61322,0.3292,0.04043,0.42717991,0.18806117],[0.87369,0.52723,0.04043,0.711966484,0.323465212]],"TEEc":0.19934484},"COPEL-DIS":{"B1":[[0.33817,0.29587,0.0302,0.11584919,0.256290362],[0.61756,0.29587,0.0302,0.347547665,0.256290362],[0.89695,0.47567,0.0302,0.57924614,0.440819422]],"B2":[[0.3537,0.29587,0.0302,0.128721416,0.256290362],[0.66413,0.29587,0.0302,0.386164156,0.256290362],[0.97455,0.47567,0.0302,0.643606895,0.440819422]],"B3":[[0.36146,0.29587,0.0302,0.135157436,0.256290362],[0.68741,0.29587,0.0302,0.405472307,0.256290362],[1.01336,0.47567,0.0302,0.675787179,0.440819422]],"TEEc":0.271667783},"CELESC":{"B1":[[0.33169,0.3292,0.04043,0.075690534,0.266884026],[0.55002,0.3292,0.04043,0.227071496,0.266884026],[0.76835,0.52723,0.04043,0.378452458,0.459040524]],"B2":[[0.33552,0.3292,0.04043,0.078346312,0.266884026],[0.56151,0.3292,0.04043,0.235038937,0.266884026],[0.7875,0.52723,0.04043,0.391731562,0.459040524]],"B3":[[0.35276,0.3292,0.04043,0.090297422,0.266884026],[0.61322,0.3292,0.04043,0.270892265,0.266884026],[0.87369,0.52723,0.04043,0.451487213,0.459040524]],"TEEc":0.282897067},"COCEL":{"B1":[[0.25108,0.27899,0.03221,0.047607182,0.241558289],[0.593,0.27899,0.03221,0.238035708,0.241558289],[1.8752,0.44745,0.03221,0.952142731,0.415480256]],"B2":[[0.25935,0.27899,0.03221,0.05221428,0.241558289],[0.54061,0.27899,0.03221,0.208857119,0.241558289],[2.04065,0.44745,0.03221,1.044285494,0.415480256]],"B3":[[0.32001,0.27899,0.03221,0.085999966,0.241558289],[0.47443,0.27899,0.03221,0.171999933,0.241558289],[1.70976,0.44745,0.03221,0.859999866,0.415480256]],"TEEc":0.256051786},"ESS":{"B1":[[0.36804,0.30601,0.03124,0.11446443,0.255131358],[0.69848,0.30601,0.03124,0.343393391,0.255131358],[1.02892,0.49266,0.03124,0.572322251,0.438825935]],"B2":[[0.37384,0.30601,0.03124,0.118480752,0.255131358],[0.71588,0.30601,0.03124,0.355442257,0.255131358],[1.05791,0.49266,0.03124,0.592403762,0.438825935]],"B3":[[0.39123,0.30601,0.03124,0.130529619,0.255131358],[0.76805,0.30601,0.03124,0.391588957,0.255131358],[1.14487,0.49266,0.03124,0.652648194,0.438825935]],"TEEc":0.270439239},"CEJAMA":{"B1":[[0.37636,0.21145,0.02127,0.141485076,0.176089296],[0.80441,0.21145,0.02127,0.424455723,0.176089296],[1.2325,0.21145,0.02127,0.707426122,0.176089296]],"B2":[[0.39619,0.21145,0.02127,0.154585606,0.176089296],[0.86384,0.21145,0.02127,0.463757249,0.176089296],[1.33158,0.21145,0.02127,0.772928461,0.176089296]],"B3":[[0.43185,0.21145,0.02127,0.178166596,0.176089296],[0.97086,0.21145,0.02127,0.534499911,0.176089296],[1.50997,0.21145,0.02127,0.890832979,0.176089296]],"TEEc":0.176089296},"CERAL ANITÁPOLIS":{"B1":[[0.48746,0.21434,-0.00037,0.125306795,0.199017618],[0.93771,0.21434,-0.00037,0.375920353,0.199017618],[1.38797,0.21434,-0.00037,0.626533729,0.199017618]],"B2":[[0.5083,0.21434,-0.00037,0.136909222,0.199017618],[1.00017,0.21434,-0.00037,0.410727879,0.199017618],[1.49217,0.21434,-0.00037,0.684546171,0.199017618]],"B3":[[0.54584,0.21434,-0.00037,0.157793805,0.199017618],[1.11278,0.21434,-0.00037,0.473381292,0.199017618],[1.67979,0.21434,-0.00037,0.788968474,0.199017618]],"TEEc":0.199017618},"CERBRANORTE":{"B1":[[0.32127,0.2198,0.03136,0.091645792,0.17673963],[0.58073,0.2198,0.03136,0.274937447,0.17673963],[0.84018,0.2198,0.03136,0.458228961,0.17673963]],"B2":[[0.33328,0.2198,0.03136,0.100131486,0.17673963],[0.61673,0.2198,0.03136,0.300394671,0.17673963],[0.90023,0.2198,0.03136,0.500657643,0.17673963]],"B3":[[0.35491,0.2198,0.03136,0.115405891,0.17673963],[0.68161,0.2198,0.03136,0.346217602,0.17673963],[1.00834,0.2198,0.03136,0.577029172,0.17673963]],"TEEc":0.17673963},"CEREJ":{"B1":[[0.53558,0.29664,-0.00063,0.165494488,0.282568963],[1.06966,0.29664,-0.00063,0.496484009,0.282568963],[1.60382,0.29664,-0.00063,0.827473027,0.282568963]],"B2":[[0.5601,0.29664,-0.00063,0.180818099,0.282568963],[1.14367,0.29664,-0.00063,0.542454465,0.282568963],[1.72724,0.29664,-0.00063,0.904091082,0.282568963]],"B3":[[0.6096,0.29664,-0.00063,0.211465531,0.282568963],[1.29207,0.29664,-0.00063,0.634395837,0.282568963],[1.97464,0.29664,-0.00063,1.057326563,0.282568963]],"TEEc":0.282568963},"CERGAL":{"B1":[[0.40535,0.25937,0.0303,0.189869288,0.216700712],[0.87746,0.25937,0.0303,0.569608354,0.216700712],[1.34958,0.25937,0.0303,0.949346831,0.216700712]],"B2":[[0.4272,0.25937,0.0303,0.207449726,0.216700712],[0.943,0.25937,0.0303,0.62234967,0.216700712],[1.45885,0.25937,0.0303,1.037249515,0.216700712]],"B3":[[0.46655,0.25937,0.0303,0.239094968,0.216700712],[1.06105,0.25937,0.0303,0.717284314,0.216700712],[1.65558,0.25937,0.0303,1.195474053,0.216700712]],"TEEc":0.216700712},"CERGAPA":{"B1":[[0.25018,0.25304,0.02808,0,0.213148076],[0.3485,0.25304,0.02808,0,0.213148076],[0.44678,0.25304,0.02808,0,0.213148076]],"B2":[[0.25474,0.25304,0.02808,0,0.213148076],[0.36212,0.25304,0.02808,0,0.213148076],[0.46954,0.25304,0.02808,0,0.213148076]],"B3":[[0.26292,0.25304,0.02808,0,0.213148076],[0.3867,0.25304,0.02808,0,0.213148076],[0.51052,0.25304,0.02808,0,0.213148076]],"TEEc":0.213148076},"CERGRAL":{"B1":[[0.2251,0.23506,0.03019,0.000154142,0.193147468],[0.29586,0.23506,0.03019,0.000462426,0.193147468],[0.36661,0.23506,0.03019,0.00077071,0.193147468]],"B2":[[0.22837,0.23506,0.03019,0.000168414,0.193147468],[0.30565,0.23506,0.03019,0.000505243,0.193147468],[0.38298,0.23506,0.03019,0.000842072,0.193147468]],"B3":[[0.23427,0.23506,0.03019,0.000194105,0.193147468],[0.32336,0.23506,0.03019,0.000582314,0.193147468],[0.41247,0.23506,0.03019,0.000970523,0.193147468]],"TEEc":0.193147468},"CERMOFUL":{"B1":[[0.42688,0.30403,0.0254,0.193217046,0.267418692],[0.92264,0.30403,0.0254,0.579650609,0.267418692],[1.41839,0.30403,0.0254,0.966084173,0.267418692]],"B2":[[0.43558,0.30403,0.0254,0.19999635,0.267418692],[0.94873,0.30403,0.0254,0.599989315,0.267418692],[1.46188,0.30403,0.0254,0.999982016,0.267418692]],"B3":[[0.47472,0.30403,0.0254,0.230504277,0.267418692],[1.06615,0.30403,0.0254,0.691512832,0.267418692],[1.65757,0.30403,0.0254,1.15252165,0.267418692]],"TEEc":0.267418692},"CERSAD DISTRIBUI":{"B1":[[0.21484,0.13946,0.02853,0,0.100600274],[0.34932,0.13946,0.02853,0,0.100600274],[0.4838,0.13946,0.02853,0,0.100600274]],"B2":[[0.2172,0.13946,0.02853,0,0.100600274],[0.35639,0.13946,0.02853,0,0.100600274],[0.49559,0.13946,0.02853,0,0.100600274]],"B3":[[0.22781,0.13946,0.02853,0,0.100600274],[0.38824,0.13946,0.02853,0,0.100600274],[0.54867,0.13946,0.02853,0,0.100600274]],"TEEc":0.100600274},"CERPALO":{"B1":[[0.45953,0.32119,0.00354,0.21506139,0.305852591],[1.02084,0.32119,0.00354,0.645185137,0.305852591],[1.5822,0.32119,0.00354,1.075307836,0.305852591]],"B2":[[0.48538,0.32119,0.00354,0.234974548,0.305852591],[1.09869,0.32119,0.00354,0.704923968,0.305852591],[1.712,0.32119,0.00354,1.174873469,0.305852591]],"B3":[[0.53738,0.32119,0.00354,0.274800947,0.305852591],[1.25464,0.32119,0.00354,0.824402518,0.305852591],[1.97195,0.32119,0.00354,1.374004331,0.305852591]],"TEEc":0.305852591},"CERSUL":{"B1":[[0.2939,0.31999,0.03478,0.08580897,0.273652249],[0.52094,0.31999,0.03478,0.257426909,0.273652249],[0.74798,0.31999,0.03478,0.42904477,0.273652249]],"B2":[[0.30441,0.31999,0.03478,0.093754185,0.273652249],[0.55247,0.31999,0.03478,0.281262829,0.273652249],[0.80054,0.31999,0.03478,0.468771161,0.273652249]],"B3":[[0.32333,0.31999,0.03478,0.108055823,0.273652249],[0.60923,0.31999,0.03478,0.324167314,0.273652249],[0.89514,0.31999,0.03478,0.540278688,0.273652249]],"TEEc":0.273652249},"CERTREL":{"B1":[[0.65037,0.21719,-0.00145,0.330390628,0.206064627],[1.48764,0.21719,-0.00145,0.991172231,0.206064627],[2.32483,0.21719,-0.00145,1.651953487,0.206064627]],"B2":[[0.68916,0.21719,-0.00145,0.360982313,0.206064627],[1.60386,0.21719,-0.00145,1.082947458,0.206064627],[2.51863,0.21719,-0.00145,1.804912083,0.206064627]],"B3":[[0.75891,0.21719,-0.00145,0.416047865,0.206064627],[1.81317,0.21719,-0.00145,1.248142729,0.206064627],[2.86752,0.21719,-0.00145,2.080238026,0.206064627]],"TEEc":0.206064627},"COOPERA":{"B1":[[0.37719,0.16433,-0.00055,0.189232924,0.154981749],[0.80233,0.16433,-0.00055,0.567698668,0.154981749],[1.22746,0.16433,-0.00055,0.9461641,0.154981749]],"B2":[[0.39687,0.16433,-0.00055,0.20675421,0.154981749],[0.86137,0.16433,-0.00055,0.620263461,0.154981749],[1.32587,0.16433,-0.00055,1.033771986,0.154981749]],"B3":[[0.4323,0.16433,-0.00055,0.238293377,0.154981749],[0.96766,0.16433,-0.00055,0.71487982,0.154981749],[1.50302,0.16433,-0.00055,1.191466054,0.154981749]],"TEEc":0.154981749},"COOPERALIANÇA":{"B1":[[0.36621,0.24652,0.03352,0.106570359,0.185955941],[0.71941,0.24652,0.03352,0.319711192,0.185955941],[1.0726,0.38783,0.03352,0.532851909,0.319844218]],"B2":[[0.38171,0.24652,0.03352,0.115918707,0.185955941],[0.76588,0.24652,0.03352,0.347756005,0.185955941],[1.15005,0.38783,0.03352,0.579593302,0.319844218]],"B3":[[0.40649,0.24652,0.03352,0.130875948,0.185955941],[0.84023,0.24652,0.03352,0.392627728,0.185955941],[1.27398,0.38783,0.03352,0.654379625,0.319844218]],"TEEc":0.197113297},"COOPERMILA":{"B1":[[0.36476,0.23114,0.0359,0.073802922,0.178474071],[0.67429,0.23114,0.0359,0.221409021,0.178474071],[0.98389,0.23114,0.0359,0.369014802,0.178474071]],"B2":[[0.37893,0.23114,0.0359,0.080636578,0.178474071],[0.71715,0.23114,0.0359,0.241909671,0.178474071],[1.05537,0.23114,0.0359,0.40318289,0.178474071]],"B3":[[0.40763,0.23114,0.0359,0.094303762,0.178474071],[0.80317,0.23114,0.0359,0.282911224,0.178474071],[1.19878,0.23114,0.0359,0.471518812,0.178474071]],"TEEc":0.178474071},"COOPERCOCAL":{"B1":[[0.33377,0.32933,0.0307,0.150755403,0.287585658],[0.68682,0.32933,0.0307,0.452265797,0.287585658],[1.03986,0.32933,0.0307,0.753776192,0.287585658]],"B2":[[0.33996,0.32933,0.0307,0.156044878,0.287585658],[0.7054,0.32933,0.0307,0.468134841,0.287585658],[1.07083,0.32933,0.0307,0.780224598,0.287585658]],"B3":[[0.36784,0.32933,0.0307,0.179848342,0.287585658],[0.78901,0.32933,0.0307,0.539545025,0.287585658],[1.21019,0.32933,0.0307,0.899241914,0.287585658]],"TEEc":0.287585658},"COOPERZEM":{"B1":[[0.23111,0.20964,0.02829,0.033978225,0.169910518],[0.34588,0.20964,0.02829,0.101934582,0.169910518],[0.46065,0.20964,0.02829,0.16989094,0.169910518]],"B2":[[0.23313,0.20964,0.02829,0.035170401,0.169910518],[0.35192,0.20964,0.02829,0.10551125,0.169910518],[0.47072,0.20964,0.02829,0.175852052,0.169910518]],"B3":[[0.24219,0.20964,0.02829,0.040535379,0.169910518],[0.3791,0.20964,0.02829,0.121606138,0.169910518],[0.51602,0.20964,0.02829,0.202676942,0.169910518]],"TEEc":0.169910518}};
const arred2 = M.arred2;
const rN = (x, n) => Math.round(x * 10 ** n) / 10 ** n;

const DISTRIBUIDORAS = [
  ["CELESC", "Celesc", "SC"], ["COPEL-DIS", "Copel", "PR"], ["COCEL", "Cocel", "PR"], ["ESS", "Energisa Sul-Sudeste", "PR"],
  ["CEJAMA", "Cejama", "SC"], ["CERAL ANITÁPOLIS", "Ceral Anitápolis", "SC"], ["CERBRANORTE", "Cerbranorte", "SC"], ["CEREJ", "Cerej", "SC"],
  ["CERGAL", "Cergal", "SC"], ["CERGAPA", "Cergapa", "SC"], ["CERGRAL", "Cergral", "SC"], ["CERMOFUL", "Cermoful", "SC"], ["CERPALO", "Cerpalo", "SC"],
  ["CERSAD DISTRIBUI", "Cersad", "SC"], ["CERSUL", "Cersul", "SC"], ["CERTREL", "Certrel", "SC"], ["COOPERA", "Coopera", "SC"],
  ["COOPERALIANÇA", "Cooperaliança", "SC"], ["COOPERCOCAL", "Coopercocal", "SC"], ["COOPERMILA", "Coopermila", "SC"], ["COOPERZEM", "Cooperzem", "SC"],
  ["COORSEL", "Coorsel", "SC"], ["Ceraçá", "Ceraçá", "SC"], ["CODESAM", "Codesam", "SC"], ["DCELT", "DCELT", "SC"], ["EFLJC", "EFLJC", "SC"], ["EFLUL", "EFLUL", "SC"],
].map(([id, nome, uf]) => ({ id, nome, uf, coop: !["CELESC", "COPEL-DIS", "COCEL", "ESS"].includes(id) }));
const DIST = Object.fromEntries(DISTRIBUIDORAS.map((d) => [d.id, d]));

// ICMS por estado e classe. SC: faturas da Celesc (residencial 12% até 150 kWh; rural 12% até 500 kWh; comercial e industrial 17%).
const ICMS = {
  SC: { residencial: [{ ate_kwh: 150, aliquota: 0.12 }, { ate_kwh: null, aliquota: 0.17 }], rural: [{ ate_kwh: 500, aliquota: 0.12 }, { ate_kwh: null, aliquota: 0.17 }],
        comercial: [{ ate_kwh: null, aliquota: 0.17 }], industrial: [{ ate_kwh: null, aliquota: 0.17 }], grupoA: 0.17 },
  PR: { residencial: [{ ate_kwh: 30, aliquota: 0 }, { ate_kwh: null, aliquota: 0.19 }], rural: [{ ate_kwh: null, aliquota: 0.19 }],
        comercial: [{ ate_kwh: null, aliquota: 0.19 }], industrial: [{ ate_kwh: null, aliquota: 0.19 }], grupoA: 0.19 },
};
const SUBGRUPO = { residencial: "B1", rural: "B2", comercial: "B3", industrial: "B3" };
// Bandeiras tarifárias (R$/kWh sem tributos). Só a energia que paga tarifa cheia paga bandeira:
// a energia compensada recebe o crédito da bandeira e a usada na hora nem passa pelo medidor.
const BANDEIRAS = [
  { id: "verde", nome: "Verde", valor: 0 }, { id: "amarela", nome: "Amarela", valor: 0.01885 },
  { id: "vermelha1", nome: "Vermelha patamar 1", valor: 0.04463 }, { id: "vermelha2", nome: "Vermelha patamar 2", valor: 0.07877 },
];
/** Bandeira com tributos sobre q kWh. SC: faixas de ICMS a partir do 1º kWh; PR: alíquota da conta inteira pelo kWh da conta. */
function valorBandeira(d, classe, e, q, kwhConta, b) {
  if (!(b > 0) || !(q > 0)) return 0;
  const tr = tributos(d.uf, e.ano, e);
  if (e.grupo === "A") return arred2(q * b * tr.g(ICMS[d.uf].grupoA));
  const fx = ICMS[d.uf][classe];
  if (d.uf === "PR") { const a = fx.find((f) => f.ate_kwh == null || kwhConta <= f.ate_kwh).aliquota; return arred2(q * b * tr.g(a)); }
  let usado = 0, v = 0;
  for (const f of fx) { const cabe = Math.max(0, (f.ate_kwh ?? Infinity) - usado), x = Math.min(q - usado, cabe); if (x <= 0) continue; v += arred2(x * b * tr.g(f.aliquota)); usado += x; }
  return arred2(v);
}

// Baterias WEG. Energia utilizável: folha do fabricante (90% de profundidade de descarga). Editáveis na tela.
const BATERIAS = [
  { id: "cb057", nome: "WEG SBW 200 CB057 W00", util: 5.59, nominal: null, kw: null, max: 8, nota: "5,59 kWh por unidade" },
  { id: "cb115", nome: "WEG SBW 200 CB115 W00", util: 11.06, nominal: null, kw: null, max: 8, nota: "11,06 kWh por unidade" },
  { id: "bess", nome: "BESS WEG 125 kW / 241 kWh", util: 216.9, nominal: 241, kw: 125, max: 4, nota: "241 kWh nominais com 90% de descarga: confirmar ficha" },
];

const aConfirmarExtra = (d, classe) => {
  const v = [];
  if (!["CELESC", "COPEL-DIS"].includes(d.id)) v.push({ id: "regras_dist", texto: `${d.nome}: ICMS, PIS/Cofins e custo de disponibilidade supostos iguais aos da ${d.uf === "SC" ? "Celesc" : "Copel"}.`, padrao: "iguais", linhas: ["icms", "federais", "minimo"] });
  if (d.uf === "PR" && classe !== "residencial") v.push({ id: "icms_pr_classe", texto: `ICMS de 19% para ${classe} no Paraná, sem faixa reduzida.`, padrao: "19%", linhas: ["icms", "minimo"] });
  return v;
};

/** Regra do motor para distribuidora + classe (subgrupo B). */
function regraDe(distId, classe) {
  const d = DIST[distId], t = TAR[distId];
  if (!d || !t) throw new Error("Distribuidora sem tarifa: " + distId);
  const base = JSON.parse(JSON.stringify(d.uf === "SC" ? M.dados.celesc : M.dados.copel));
  base.id = distId; base.nome = d.nome;
  base.icms = { ...base.icms, faixas: ICMS[d.uf][classe] };
  base.iluminacao = { tipo: "fixo", valor: 0 };
  base.a_confirmar = base.a_confirmar.filter((a) => a.id !== "iluminacao_gd").concat(aConfirmarExtra(d, classe));
  const tarifas = { distribuidoras: { [distId]: { nome: d.nome, ato: `REH ANEEL ${t.reh}`, vig_ini: t.ini, vig_fim: t.fim, B1: t[SUBGRUPO[classe]] } } };
  return M.montarRegra(base, tarifas);
}
const escala = (regra, f) => f === 1 ? regra : { ...regra, tarifa: { ...regra.tarifa, valores: { ...regra.tarifa.valores,
  TUSD: regra.tarifa.valores.TUSD * f, TE: regra.tarifa.valores.TE * f, TE_SCEE: regra.tarifa.valores.TE_SCEE * f, FIOB: regra.tarifa.valores.FIOB * f } } };

/** Tributos do ano (mesma regra do motor), para as contas fora dele (Grupo A, horário reservado). */
function tributos(uf, ano, e) {
  if (ano < 2027) {
    const p = e.pisCofins ?? (uf === "SC" ? M.dados.celesc : M.dados.copel).pis_cofins_2026.aliquota;
    return { p, c: 0, g: (i) => 1 / ((1 - i) * (1 - p)), icmsDe: (i, V) => (i * V) / ((1 - i) * (1 - p)), fed: (fioB) => (uf === "PR" ? (fioB * p) / (1 - p) : 0) };
  }
  const c = e.cbsIbs ?? 0.105;
  return { p: 0, c, g: (i) => (1 + c) / (1 - i), icmsDe: (i, V) => (i * V * (1 + c)) / (1 - i), fed: (fioB, tusd, scee) => c * (tusd + scee) };
}

/* ------------------------------------------------------------------ Grupo B (e Grupo A optante pelo B) */
function calcB(e) {
  const d = DIST[e.dist];
  const regra = escala(e.regra || regraDe(e.dist, e.classe), e.fator || 1);
  const C = Math.max(0, e.consumo), K = M.MINIMO_KWH[e.ligacao], G = Math.max(0, e.geracao);
  let A = Math.min(C * e.simult, G), I = G - A;
  if (e.bat) { A += e.bat.D; I = Math.max(0, I - e.bat.Dc); }
  const caso = { consumo: C, minimoKwh: K, usoNaHora: C > 0 ? Math.min(1, A / C) : 0, perfil: e.perfil, ano: e.ano, fatorEcr: e.fatorEcr, injetado: I };
  if (d.uf === "PR") caso.cenario = e.cenario || "isenta";
  if (e.ano >= 2027) caso.cbsIbs = e.cbsIbs; else if (e.pisCofins != null) caso.pisCofins = e.pisCofins;
  const r = M.calcularConta(regra, caso);
  // Irrigante: consumo no horário reservado, com desconto, fora da compensação (premissa)
  let res = 0;
  if (e.reservado > 0) {
    const tr = tributos(d.uf, e.ano, e), V = regra.tarifa.valores;
    res = arred2(e.reservado * (V.TE + V.TUSD) * (1 - (e.descReservado ?? 0.6)) * tr.g(ICMS[d.uf].comercial[0].aliquota));
  }
  const cipSem = e.cosipSem || 0, cipCom = e.cosipCom ?? cipSem;
  const bv = (e.bandeira || 0) * (e.fator || 1);
  const bandSem = valorBandeira(d, e.classe, e, Math.max(C, K), C, bv), bandCom = valorBandeira(d, e.classe, e, r.kwh.naoCompensado, r.kwh.rede, bv);
  const semSolar = arred2(r.semSolar + res + cipSem + bandSem), total = arred2(r.total + res + cipCom + bandCom);
  const linhas = r.linhas.map((l) => (l.id === "cip" ? { ...l, valor: cipCom, qtd: 0, aConfirmar: [] } : l));
  if (bv > 0) linhas.splice(linhas.length - 1, 0, { id: "bandeira", nome: "Bandeira tarifária", qtd: r.kwh.naoCompensado, tarifa: r.kwh.naoCompensado ? bandCom / r.kwh.naoCompensado : null, valor: bandCom, aConfirmar: [] });
  if (res) linhas.splice(linhas.length - 1, 0, { id: "reservado", nome: "Consumo no horário reservado (irrigação)", qtd: e.reservado, tarifa: res / e.reservado, valor: res, aConfirmar: ["reservado"] });
  const aConfirmar = r.aConfirmar.concat(res ? [{ id: "reservado", texto: "Consumo do horário reservado: desconto de " + Math.round((e.descReservado ?? 0.6) * 100) + "% e sem compensação pelos créditos.", padrao: "fora da compensação" }] : []);
  return {
    grupo: "B", r, semSolar, total, economia: semSolar - total, pct: semSolar > 0 ? (semSolar - total) / semSolar : 0,
    linhas, avisos: r.avisos, aConfirmar, minimoAplicado: r.minimoAplicado, regra: r.regra, porKwh: r.porKwh, K,
    kwh: { consumo: C, geracao: G, naHora: A, injetado: I, rede: r.kwh.rede, compensado: r.kwh.compensado, naoCompensado: r.kwh.naoCompensado, sobra: Math.max(0, I - r.kwh.compensado) },
    cip: { sem: cipSem, com: cipCom }, bandeira: { sem: bandSem, com: bandCom },
  };
}

/* ------------------------------------------------------------------ Grupo A, horossazonal verde (estimativa) */
function calcA(e) {
  const d = DIST[e.dist], t0 = TAR[e.dist].A4, f = e.fator || 1;
  const T = Object.fromEntries(Object.entries(t0).map(([k, v]) => [k, v * f]));
  const i = ICMS[d.uf].grupoA, tr = tributos(d.uf, e.ano, e);
  const ehGd2 = e.perfil !== "gd1";
  const pct = ehGd2 ? (M.PARCELA_FIO_B[e.ano] ?? (e.ano >= 2029 ? 1 : 0)) : 0;
  const fatorEcr = e.fatorEcr ?? M.FATOR_ECR_PREVIA, ecrOn = ehGd2 && e.ano >= 2027;
  const cheiaFP = T.TE_FP + T.TUSD_FP, cheiaP = T.TE_P + T.TUSD_P, g = tr.g(i);
  const FP = Math.max(0, e.fp), P = Math.max(0, e.p), G = Math.max(0, e.geracao);
  let A = Math.min(FP * e.simult, G), I = G - A, FPg = FP - A, Pg = P, Dp = 0;
  if (e.bat) {
    Dp = Math.min(e.bat.D, Pg, e.bat.pontaMax ?? Infinity); Pg -= Dp;
    const Dfp = Math.min(e.bat.D - Dp, FPg); FPg -= Dfp; A += Dfp;
    I = Math.max(0, I - e.bat.Dc);
  }
  const nFP = Math.min(I, FPg), fa = T.TE_P > 0 ? T.TE_FP / T.TE_P : 1;
  const nP = Math.min((I - nFP) * fa, Pg), sobra = Math.max(0, I - nFP - nP / fa);
  const fioFP = rN(T.FIOB_FP * pct, 6), fioP = rN(T.FIOB_P * pct, 6);
  const benFP = T.TUSD_FP + T.TE_SCEE_FP - fioFP, benP = T.TUSD_P + T.TE_SCEE_P - fioP;
  // Demanda: fatura o maior entre medida e contratada; a parte contratada e não usada não paga ICMS.
  // Acima de 5% da contratada, a ultrapassagem paga o dobro (REN 1.000/2021).
  const demC = Math.max(0, e.demContr || 0), demM = Math.max(0, e.demMed ?? demC);
  const ultra = demM > demC * 1.05 ? demM - demC : 0;
  const demanda = arred2(demM * T.DEM * g + Math.max(0, demC - demM) * T.DEM * g * (1 - i) + ultra * T.DEM * 2 * g);
  const cipSem = e.cosipSem || 0, cipCom = e.cosipCom ?? cipSem;
  const bv = (e.bandeira || 0) * f, naoComp = FPg - nFP + Pg - nP;
  const bandSem = valorBandeira(d, e.classe, e, FP + P, FP + P, bv), bandCom = valorBandeira(d, e.classe, e, naoComp, naoComp, bv);
  const semSolar = arred2(arred2(FP * cheiaFP * g) + arred2(P * cheiaP * g) + demanda + cipSem + bandSem);
  const L = {
    demanda, fp: arred2((FPg - nFP) * cheiaFP * g), p: arred2((Pg - nP) * cheiaP * g),
    fiob: arred2(nFP * fioFP + nP * fioP), icms: arred2(nFP * tr.icmsDe(i, T.TUSD_FP) + nP * tr.icmsDe(i, T.TUSD_P)),
    federais: arred2(nFP * tr.fed(fioFP, T.TUSD_FP, T.TE_SCEE_FP) + nP * tr.fed(fioP, T.TUSD_P, T.TE_SCEE_P)),
    ecr: ecrOn ? arred2(fatorEcr * (nFP * benFP + nP * benP)) : 0, bandeira: bandCom, cip: cipCom,
  };
  const total = arred2(Object.values(L).reduce((s, v) => s + v, 0));
  const comp = nFP + nP;
  const linhas = [
    { id: "demanda", nome: ultra ? "Demanda (com ultrapassagem)" : "Demanda", qtd: Math.max(demM, demC), tarifa: T.DEM * g, valor: L.demanda, aConfirmar: [] },
    { id: "fp", nome: "Energia fora de ponta não compensada", qtd: FPg - nFP, tarifa: cheiaFP * g, valor: L.fp, aConfirmar: [] },
    { id: "p", nome: "Energia de ponta não compensada", qtd: Pg - nP, tarifa: cheiaP * g, valor: L.p, aConfirmar: [] },
    { id: "fiob", nome: "Fio B (uso da rede)", qtd: comp, tarifa: comp ? L.fiob / comp : 0, valor: L.fiob, aConfirmar: ["grupo_a"] },
    { id: "icms", nome: "ICMS sobre a energia compensada", qtd: comp, tarifa: comp ? L.icms / comp : 0, valor: L.icms, aConfirmar: [] },
    { id: "federais", nome: e.ano < 2027 ? "PIS/Cofins" : "CBS + IBS", qtd: comp, tarifa: comp ? L.federais / comp : 0, valor: L.federais, aConfirmar: e.ano >= 2027 ? ["cbs_compensada"] : [] },
    { id: "ecr", nome: "ECR (Encargo Complementar de Recursos)", qtd: ecrOn ? comp : 0, tarifa: comp && ecrOn ? L.ecr / comp : 0, valor: L.ecr, aConfirmar: ecrOn ? ["fator_ecr", "grupo_a"] : [] },
    ...(bv > 0 ? [{ id: "bandeira", nome: "Bandeira tarifária", qtd: naoComp, tarifa: naoComp ? bandCom / naoComp : null, valor: bandCom, aConfirmar: [] }] : []),
    { id: "cip", nome: "Iluminação pública", qtd: 0, tarifa: null, valor: cipCom, aConfirmar: [] },
  ];
  const avisos = [];
  if (sobra > 0.5) avisos.push(`Sobram ${rN(sobra, 1)} kWh de créditos no mês: o sistema gera mais que o consumo.`);
  if (nP > 0) avisos.push(`${rN(nP, 1)} kWh de ponta compensados com o fator de ajuste ${rN(fa, 3)} (TE fora de ponta ÷ TE ponta).`);
  return {
    grupo: "A", semSolar, total, economia: semSolar - total, pct: semSolar > 0 ? (semSolar - total) / semSolar : 0, linhas, avisos,
    aConfirmar: [
      { id: "grupo_a", texto: "Grupo A verde é estimativa: Fio B só na TUSD de ponta, ECR sobre TUSD + TE SCEE − Fio B pago, demanda sem ultrapassagem e sem demanda de geração (TUSDg).", padrao: "modelo simplificado" },
      ...(e.ano >= 2027 ? [{ id: "cbs_compensada", texto: "CBS + IBS de 10,5% sobre TUSD + TE SCEE da energia compensada.", padrao: "incidem" }] : []),
      ...(ecrOn ? [{ id: "fator_ecr", texto: "Fator do ECR de 52,4% é prévia da ANEEL (NT 192/2026-STR).", padrao: "0,524" }] : []),
    ],
    porKwh: { fioB: fioFP, fioBP: fioP, ecr: comp && ecrOn ? L.ecr / comp : 0, icmsCompensada: comp ? L.icms / comp : 0 },
    kwh: { consumo: FP + P, fp: FP, p: P, geracao: G, naHora: A, injetado: I, rede: FPg + Pg, compensado: comp, compFP: nFP, compP: nP, naoCompensado: FPg - nFP + Pg - nP, sobra, bateriaPonta: Dp },
    regra: { id: e.dist, ato: `REH ANEEL ${TAR[e.dist].reh}`, vig_fim: TAR[e.dist].fim }, cip: { sem: cipSem, com: cipCom }, bandeira: { sem: bandSem, com: bandCom },
  };
}

/* ------------------------------------------------------------------ Tarifa Hora Certa (modalidade Branca), Grupo B */
// HC[dist][subgrupo] = [fora ponta, intermediário, ponta], cada um [TUSD, TE, TE SCEE, Fio B, TE Energia] em R$/kWh sem tributos.
// TEEc = TE Energia da tarifa convencional. Fonte: dados abertos da ANEEL (tarifas de aplicação e componentes tarifárias 2026).
const POSTOS = ["FP", "I", "P"];
const NOME_POSTO = { FP: "Fora de ponta", I: "Intermediário", P: "Ponta" };
// Horários dos postos nos dias úteis. Sábados, domingos e feriados nacionais: tudo fora de ponta.
const HORARIOS = {
  CELESC: { p: "18h30 às 21h30", i: "17h30 às 18h30 e 21h30 às 22h30", fp: "22h30 às 17h30" },
  "COPEL-DIS": { p: "18h às 21h", i: "17h às 18h e 21h às 22h", fp: "22h às 17h" },
};
function horarios(id) {
  if (HORARIOS[id]) return { ...HORARIOS[id], confirmar: false };
  return { ...(DIST[id].uf === "SC" ? HORARIOS.CELESC : HORARIOS["COPEL-DIS"]), confirmar: true };
}
/** Tarifas da Hora Certa por posto (fator f para reajuste). */
function tarifaHC(dist, classe, f = 1) {
  const t = HC[dist]?.[SUBGRUPO[classe]];
  if (!t) throw new Error("Distribuidora sem tarifa Hora Certa: " + dist);
  return Object.fromEntries(POSTOS.map((p, i) => [p, { TUSD: t[i][0] * f, TE: t[i][1] * f, SCEE: t[i][2] * f, FIOB: t[i][3] * f, TEE: t[i][4] * f }]));
}
/** Etapa de enquadramento automático pelo consumo (NT 14/2026, Tabela 1; comunicado de 11/12/2026). */
function etapaHC(kwh) {
  if (kwh >= 1800) return { etapa: 1, inicio: "abril de 2028", anoInicio: 2028, ref: 2026, faixa: "1.800 kWh/mês ou mais" };
  if (kwh >= 1000) return { etapa: 2, inicio: "abril de 2029", anoInicio: 2029, ref: 2027, faixa: "1.000 kWh/mês ou mais" };
  if (kwh >= 500) return { etapa: 3, inicio: "abril de 2031", anoInicio: 2031, ref: 2028, faixa: "500 kWh/mês ou mais" };
  return null;
}
/** Sem solar, a conta do ano já seria na Hora Certa? (enquadramento pelo consumo) */
const semSolarNaHC = (C, ano) => { const et = etapaHC(C); return !!et && ano >= et.anoInicio; };

/** Partilha do consumo pelos postos (frações que somam 1). */
function partilha(postos) {
  const P = Math.max(0, postos?.P ?? 0), I = Math.max(0, postos?.I ?? 0), FP = Math.max(0, postos?.FP ?? 0), s = P + I + FP;
  return s > 0 ? { P: P / s, I: I / s, FP: FP / s, soma: s } : { P: 0, I: 0, FP: 1, soma: 0 };
}
/** Faixas de ICMS da conta. PR: alíquota única pelo kWh da conta; SC: faixas marginais. */
function faixasIcms(d, classe, kwhConta) {
  const fx = ICMS[d.uf][classe];
  if (d.uf === "PR") { const a = fx.find((f) => f.ate_kwh == null || rN(kwhConta, 6) <= f.ate_kwh).aliquota; return [{ ate_kwh: null, aliquota: a }]; }
  return fx;
}
/** Reparte uma sequência de pedaços {q, ...} pelas faixas de ICMS, na ordem dada. */
function nasFaixas(fx, partes) {
  const out = []; let usado = 0;
  for (const p of partes) {
    let resto = p.q;
    for (const f of fx) {
      if (resto <= 1e-9) break;
      const cabe = Math.max(0, (f.ate_kwh ?? Infinity) - usado);
      if (cabe <= 1e-9) continue;
      const q = Math.min(resto, cabe);
      out.push({ ...p, q, a: f.aliquota }); usado += q; resto -= q;
    }
  }
  return out;
}
/** Conta sem solar na Hora Certa: consumo de cada posto pela tarifa do posto. */
function semSolarHC(d, classe, T, C, sh, K, tr) {
  if (C < K) { const a = faixasIcms(d, classe, K); return arred2(nasFaixas(a, [{ q: K }]).reduce((s, x) => s + x.q * (T.FP.TUSD + T.FP.TE) * tr.g(x.a), 0)); }
  // cada posto é uma linha da fatura, arredondada como na conta com solar
  const fx = faixasIcms(d, classe, C), V = { FP: 0, I: 0, P: 0 };
  for (const x of nasFaixas(fx, POSTOS.map((p) => ({ q: C * sh[p], p })))) V[x.p] += x.q * (T[x.p].TUSD + T[x.p].TE) * tr.g(x.a);
  return arred2(arred2(V.FP) + arred2(V.I) + arred2(V.P));
}

/**
 * Conta do mês na Tarifa Hora Certa (estimativa).
 * e.postos = {P, I, FP} em %; e.simFP = parte do consumo fora de ponta que acontece com o sol gerando (0 a 1).
 * Créditos: injetados no fora de ponta; usados primeiro no mesmo posto, depois no intermediário e na ponta,
 * convertidos pela relação da TE Energia (REN 1.000/2021, art. 655-G, § 5º; NT 14/2026, item 123).
 */
function calcHC(e) {
  const d = DIST[e.dist], f = e.fator || 1, T = tarifaHC(e.dist, e.classe, f);
  const tr = tributos(d.uf, e.ano, e), V = (e.regra || regraDe(e.dist, e.classe)).tarifa.valores;
  const C = Math.max(0, e.consumo), K = M.MINIMO_KWH[e.ligacao], G = Math.max(0, e.geracao);
  const sh = partilha(e.postos);
  const simFP = e.beneficiaria ? 0 : Math.min(1, Math.max(0, e.simFP ?? 0));
  const Cx = { FP: C * sh.FP, I: C * sh.I, P: C * sh.P };
  const ehGd2 = e.perfil !== "gd1";
  const parcela = ehGd2 ? (M.PARCELA_FIO_B[e.ano] ?? (e.ano >= 2029 ? 1 : 0)) : 0;
  const fatorEcr = e.fatorEcr ?? M.FATOR_ECR_PREVIA, ecrOn = ehGd2 && e.ano >= 2027;
  const tributada = d.uf === "PR" && e.cenario === "tributada";

  // energia usada na hora (só no fora de ponta) e injetada
  let A = Math.min(Cx.FP * simFP, G), Inj = G - A;
  const R = { FP: Cx.FP - A, I: Cx.I, P: Cx.P }, bat = { FP: 0, I: 0, P: 0 };
  if (e.bat) {                                                        // bateria: primeiro a ponta, depois o intermediário, depois a noite fora de ponta
    let D = e.bat.D;
    for (const p of ["P", "I", "FP"]) { const x = Math.min(D, R[p]); R[p] -= x; bat[p] = x; D -= x; }
    Inj = Math.max(0, Inj - e.bat.Dc);
  }
  const Rtot = R.FP + R.I + R.P;
  const fa = { FP: 1, I: T.I.TEE > 0 ? T.FP.TEE / T.I.TEE : 1, P: T.P.TEE > 0 ? T.FP.TEE / T.P.TEE : 1 };
  const cheia = Object.fromEntries(POSTOS.map((p) => [p, T[p].TUSD + T[p].TE]));
  const fio = Object.fromEntries(POSTOS.map((p) => [p, rN(T[p].FIOB * parcela, 6)]));

  // créditos: mesmo posto, depois intermediário e ponta, com a conversão pela TE Energia
  const n = { FP: 0, I: 0, P: 0 }, avisos = [];
  const abaixo = rN(Rtot, 6) < K;
  let cred = Inj;
  if (!abaixo) for (const p of POSTOS) { n[p] = Math.min(R[p], cred * fa[p]); cred -= n[p] / fa[p]; }
  // custo de disponibilidade: a conta sem tributos não fica abaixo de K kWh na tarifa fora de ponta (premissa)
  let minimoAplicado = false;
  if (!abaixo) {
    let fat = POSTOS.reduce((s, p) => s + (R[p] - n[p]) * cheia[p] + n[p] * fio[p], 0);
    const piso = K * cheia.FP;
    for (const p of POSTOS) {
      if (fat >= piso - 1e-9) break;
      const dq = Math.min(n[p], (piso - fat) / Math.max(1e-9, cheia[p] - fio[p]));
      if (dq > 1e-9) { n[p] -= dq; fat += dq * (cheia[p] - fio[p]); minimoAplicado = true; }
    }
  }
  const u = Object.fromEntries(POSTOS.map((p) => [p, Math.max(0, R[p] - n[p])]));
  const comp = n.FP + n.I + n.P, usados = POSTOS.reduce((s, p) => s + n[p] / fa[p], 0), sobra = Math.max(0, Inj - usados);
  const naoComp = abaixo ? K : u.FP + u.I + u.P;
  if (abaixo) { avisos.push(`Mínimo aplicado: a rede (${rN(Rtot, 3)} kWh) ficou abaixo do custo de disponibilidade; fatura ${K} kWh na tarifa fora de ponta.`); minimoAplicado = true; }
  else if (minimoAplicado) avisos.push(`Mínimo aplicado: só ${rN(comp, 3)} kWh compensados; o resto paga tarifa cheia.`);
  else if (naoComp > 0.5) avisos.push(`Geração insuficiente: ${rN(naoComp, 1)} kWh pagam tarifa cheia.`);

  // valores com tributos. ICMS da energia compensada: em SC (Celesc) sem o PIS/Cofins na base em 2026, como no motor
  const icmsComp = (a, V) => (d.uf === "SC" && e.ano < 2027 ? (a * V) / (1 - a) : tr.icmsDe(a, V));
  const fx = faixasIcms(d, e.classe, Rtot), aTop = fx[fx.length - 1].aliquota;
  const Vp = { FP: 0, I: 0, P: 0 };
  let icms = 0, fed = 0, ecr = 0, fiob = 0;
  if (abaixo) Vp.FP = nasFaixas(fx, [{ q: K }]).reduce((s, x) => s + x.q * cheia.FP * tr.g(x.a), 0);
  else {
    // faixas de ICMS: primeiro a parte não compensada (fora ponta, intermediário, ponta), depois a compensada
    for (const x of nasFaixas(fx, POSTOS.map((p) => ({ q: u[p], p, t: "cheia" })).concat(POSTOS.map((p) => ({ q: n[p], p, t: "comp" }))))) {
      if (x.t === "cheia") Vp[x.p] += x.q * cheia[x.p] * tr.g(x.a);
      else icms += x.q * icmsComp(x.a, T[x.p].TUSD + (tributada ? T[x.p].TE : 0));
    }
    // Celesc (SC): a TE de K kWh compensados paga ICMS, sem CBS na base (mesma regra do motor)
    if (d.uf === "SC") {
      const tK = Math.max(0, K - naoComp);
      for (const x of nasFaixas(fx, [{ q: naoComp }, { q: tK, t: "tk" }])) if (x.t === "tk") icms += x.q * T.FP.TE * x.a / (1 - x.a);
    }
    for (const p of POSTOS) {
      fiob += n[p] * fio[p];
      fed += n[p] * tr.fed(fio[p], T[p].TUSD, T[p].SCEE);
      if (ecrOn) ecr += n[p] * fatorEcr * (T[p].TUSD + T[p].SCEE - fio[p]);
    }
  }
  // irrigante: horário reservado fora da compensação, na tarifa convencional (premissa, igual ao Grupo B)
  let res = 0;
  if (e.reservado > 0) res = arred2(e.reservado * (V.TE + V.TUSD) * (1 - (e.descReservado ?? 0.6)) * tr.g(ICMS[d.uf].comercial[0].aliquota));
  const cipSem = e.cosipSem || 0, cipCom = e.cosipCom ?? cipSem;
  const bv = (e.bandeira || 0) * f;
  const bandSemHC = valorBandeira(d, e.classe, e, Math.max(C, K), C, bv), bandCom = valorBandeira(d, e.classe, e, naoComp, Rtot, bv);
  const L = {
    hc_fp: arred2(Vp.FP), hc_i: arred2(Vp.I), hc_p: arred2(Vp.P),
    fiob: arred2(fiob), icms: arred2(icms), federais: arred2(fed), ecr: arred2(ecr), bandeira: bandCom, reservado: res, cip: cipCom,
  };
  const total = arred2(Object.values(L).reduce((s, v) => s + v, 0));
  const semHC = arred2(semSolarHC(d, e.classe, T, C, sh, K, tr) + res + cipSem + bandSemHC);

  // comparação na tarifa convencional (motor validado), com a mesma simultaneidade
  const simTot = C > 0 ? Cx.FP * simFP / C : 0;
  const rConv = calcB({ ...e, hc: false, simult: simTot });
  // a conta sem solar segue a característica do faturamento: na Tarifa Hora Certa, tarifas da Hora Certa com o mesmo perfil por posto
  const base = "hc", semSolar = semHC;

  const mapaConv = Object.fromEntries(rConv.linhas.map((l) => [l.id, l.aConfirmar || []]));
  const nomeP = (p) => (abaixo && p === "FP" ? "Custo de disponibilidade (mínimo)" : `Energia ${p === "FP" ? "fora de ponta" : p === "I" ? "intermediária" : "de ponta"} não compensada` + (minimoAplicado && !abaixo && p === "FP" && u.FP > 0 ? " (mínimo)" : ""));
  const qtdP = (p) => (abaixo ? (p === "FP" ? K : 0) : u[p]);
  const linhas = [
    ...POSTOS.map((p) => ({ id: "hc_" + p.toLowerCase(), nome: nomeP(p), qtd: qtdP(p), tarifa: qtdP(p) ? L["hc_" + p.toLowerCase()] / qtdP(p) : cheia[p] * tr.g(aTop), valor: L["hc_" + p.toLowerCase()], aConfirmar: p === "FP" && minimoAplicado ? ["hc_minimo"] : [] })),
    { id: "fiob", nome: "Fio B (uso da rede)", qtd: fiob ? comp : 0, tarifa: comp ? fiob / comp : 0, valor: L.fiob, aConfirmar: mapaConv.fiob || [] },
    { id: "icms", nome: "ICMS sobre a energia compensada", qtd: icms ? comp : 0, tarifa: comp ? icms / comp : 0, valor: L.icms, aConfirmar: (mapaConv.icms || []).concat(d.uf === "SC" && ICMS.SC[e.classe].length > 1 ? ["hc_icms_sc"] : []) },
    { id: "federais", nome: e.ano < 2027 ? "PIS/Cofins" : "CBS + IBS", qtd: fed ? comp : 0, tarifa: comp ? fed / comp : 0, valor: L.federais, aConfirmar: mapaConv.federais || [] },
    { id: "ecr", nome: "ECR (Encargo Complementar de Recursos)", qtd: ecr ? comp : 0, tarifa: comp ? ecr / comp : 0, valor: L.ecr, aConfirmar: ecrOn ? (mapaConv.ecr || []).concat(["hc_ecr"]) : [] },
    ...(bv > 0 ? [{ id: "bandeira", nome: "Bandeira tarifária", qtd: naoComp, tarifa: naoComp ? bandCom / naoComp : null, valor: bandCom, aConfirmar: [] }] : []),
    ...(res ? [{ id: "reservado", nome: "Consumo no horário reservado (irrigação)", qtd: e.reservado, tarifa: res / e.reservado, valor: res, aConfirmar: ["reservado"] }] : []),
    { id: "cip", nome: "Iluminação pública", qtd: 0, tarifa: null, valor: cipCom, aConfirmar: [] },
  ];
  const hcConf = [
    { id: "hc_fator", texto: "Créditos gerados no fora de ponta e usados em outro posto são convertidos pela relação da TE Energia (fora ponta ÷ posto de uso), como na REN 1.000/2021, art. 655-G, § 5º.", padrao: `intermediário ${rN(fa.I, 3).toString().replace(".", ",")}; ponta ${rN(fa.P, 3).toString().replace(".", ",")}` },
    { id: "hc_ordem", texto: "Ordem de uso dos créditos entre os postos.", padrao: "fora de ponta, depois intermediário, depois ponta" },
    { id: "hc_injecao", texto: "Horário da geração: toda a energia injetada entra no posto fora de ponta (a geração no intermediário é pequena).", padrao: "injeção só no fora de ponta" },
    { id: "hc_minimo", texto: "Custo de disponibilidade na Tarifa Hora Certa.", padrao: "kWh mínimo na tarifa fora de ponta" },
    ...(ecrOn ? [{ id: "hc_ecr", texto: "ECR por posto: fator × (TUSD + TE SCEE − Fio B pago) de cada posto compensado.", padrao: "base do posto" }] : []),
    ...(d.uf === "SC" && ICMS.SC[e.classe].length > 1 ? [{ id: "hc_icms_sc", texto: "Faixas de ICMS de SC na Tarifa Hora Certa, contadas primeiro na parte não compensada e na ordem fora ponta, intermediário e ponta.", padrao: "faixas na ordem dos postos" }] : []),
    { id: "hc_postos", texto: "Horários e valores dos postos podem mudar no Ciclo 2 da Tarifa Hora Certa (propostas das distribuidoras em até 120 dias da vigência da resolução).", padrao: `valores vigentes (REH ${TAR[e.dist].reh})` },
    ...(horarios(e.dist).confirmar ? [{ id: "hc_horario", texto: `Horário dos postos da ${d.nome} não conferido na resolução da distribuidora.`, padrao: `igual ao da ${d.uf === "SC" ? "Celesc" : "Copel"}` }] : []),
  ];
  const conf = rConv.aConfirmar.concat(hcConf);
  return {
    grupo: "B", hc: true, semSolar, total, economia: semSolar - total, pct: semSolar > 0 ? (semSolar - total) / semSolar : 0,
    linhas, avisos, aConfirmar: conf, minimoAplicado, regra: rConv.regra, K,
    porKwh: { fioB: fio.FP, fioBI: fio.I, fioBP: fio.P, ecr: comp ? ecr / comp : 0, icmsCompensada: comp ? icms / comp : 0 },
    kwh: {
      consumo: C, geracao: G, naHora: A + bat.FP + bat.I + bat.P, simultaneo: A, bateria: bat.FP + bat.I + bat.P, bateriaPonta: bat.P, injetado: Inj,
      rede: Rtot, compensado: comp, naoCompensado: naoComp, sobra, creditosUsados: usados,
      postos: Object.fromEntries(POSTOS.map((p) => [p, { consumo: Cx[p], rede: R[p], comp: n[p], naoComp: abaixo ? 0 : u[p], bat: bat[p], creditos: n[p] / fa[p] }])),
    },
    fa, base, semHC, conv: { sem: rConv.semSolar, com: rConv.total, r: rConv }, simTot, sh,
    cip: { sem: cipSem, com: cipCom }, bandeira: { sem: bandSemHC, com: bandCom },
  };
}

/** Geração para levar a conta ao mínimo: Hora Certa x convencional (mesmo perfil). */
function dimensionarHC(e) {
  const BIG = 1e7;
  const h = calcHC({ ...e, geracao: BIG, bat: null });
  const gh = h.kwh.simultaneo + h.kwh.creditosUsados;
  const rc = calcB({ ...e, hc: false, simult: h.simTot, geracao: BIG, bat: null });
  const gc = rc.kwh.naHora + rc.kwh.compensado;
  const extra = Object.fromEntries(["I", "P"].map((p) => [p, h.kwh.postos[p].creditos - h.kwh.postos[p].comp]));
  return { hc: gh, conv: gc, extra: gh - gc, extraI: extra.I, extraP: extra.P, simultaneo: h.kwh.simultaneo };
}

/** Quanto vale 1 kWh em cada posto: tarifa cheia, custo do kWh compensado e valor do kWh injetado. */
function valorPorPosto(e) {
  const d = DIST[e.dist], T = tarifaHC(e.dist, e.classe, e.fator || 1), tr = tributos(d.uf, e.ano, e);
  const V = (e.regra || regraDe(e.dist, e.classe)).tarifa.valores;
  const a = ICMS[d.uf][e.classe].slice(-1)[0].aliquota;
  const ehGd2 = e.perfil !== "gd1", parcela = ehGd2 ? (M.PARCELA_FIO_B[e.ano] ?? (e.ano >= 2029 ? 1 : 0)) : 0;
  const ecrOn = ehGd2 && e.ano >= 2027, fatorEcr = e.fatorEcr ?? M.FATOR_ECR_PREVIA;
  const tributada = d.uf === "PR" && e.cenario === "tributada";
  const linha = (t, fa) => {
    const fio = rN(t.FIOB * parcela, 6);
    const cheia = (t.TUSD + t.TE) * tr.g(a);
    const custo = fio + (d.uf === "SC" && e.ano < 2027 ? (a * t.TUSD) / (1 - a) : tr.icmsDe(a, t.TUSD + (tributada ? t.TE : 0))) + tr.fed(fio, t.TUSD, t.SCEE) + (ecrOn ? fatorEcr * (t.TUSD + t.SCEE - fio) : 0);
    return { cheia, custo, economia: cheia - custo, creditos: 1 / fa, valorInjetado: (cheia - custo) * fa, fio };
  };
  const fa = { FP: 1, I: T.FP.TEE / T.I.TEE, P: T.FP.TEE / T.P.TEE };
  const out = Object.fromEntries(POSTOS.map((p) => [p, linha(T[p], fa[p])]));
  out.conv = linha({ TUSD: V.TUSD, TE: V.TE, SCEE: V.TE_SCEE, FIOB: V.FIOB }, 1);
  out.aliquota = a; out.fa = fa;
  return out;
}

const calc = (e) => (e.grupo === "A" ? calcA(e) : e.hc ? calcHC(e) : calcB(e));

/** Quanto cada bandeira acrescenta na conta sem e com solar (diferencial da energia solar). */
function comparaBandeiras(e) {
  const base = calc({ ...e, bat: null, bandeira: 0 });
  return BANDEIRAS.map((b) => { const r = calc({ ...e, bat: null, bandeira: b.valor }); return { ...b, sem: r.semSolar - base.semSolar, com: r.total - base.total, contaSem: r.semSolar, contaCom: r.total }; });
}

/* ------------------------------------------------------------------ Baterias */
/** Energia que a bateria desloca por mês: guarda o excedente do dia e entrega à noite (Grupo A: primeiro na ponta). */
function energiaBateria(e, bat, qtd, efic) {
  if (!qtd) return null;
  const s = calc({ ...e, bat: null });
  const I = s.kwh.injetado;
  const noite = e.grupo === "A" ? Math.max(e.p, (e.fp + e.p) * e.noturno) : e.hc ? s.kwh.rede : Math.min(s.kwh.rede, e.consumo * e.noturno);
  const util = bat.util * qtd * 30;                                  // um ciclo por dia
  const guardado = Math.min(I, util);
  const D = Math.min(guardado * efic, noite), Dc = D / efic;
  return { D, Dc, pontaMax: bat.kw ? bat.kw * qtd * 3 * 22 : Infinity, guardado, util, noite, I };
}
function tabelaBaterias(e, bat, efic) {
  const base = calc({ ...e, bat: null }), linhas = [];
  for (let q = 0; q <= bat.max; q++) {
    const en = energiaBateria(e, bat, q, efic), r = q ? calc({ ...e, bat: en }) : base;
    const ganho = r.economia - base.economia;
    linhas.push({ q, kwh: en ? en.D : 0, economia: r.economia, pct: r.pct, total: r.total, ganho, r });
  }
  const max = linhas[linhas.length - 1].ganho;
  const sug = max > 1 ? linhas.find((l) => l.q > 0 && l.ganho >= 0.95 * max) : null;
  return { base, linhas, sugestao: sug ? sug.q : 0 };
}

/* ------------------------------------------------------------------ Payback mês a mês (sistema novo, janeiro de 2027) */
const IPCA_INICIO = 2027;
// Reajuste anual das tarifas no retorno: (1 + IPCA projetado do ano) x (1 + aumento real do ano), a cada aniversário
// da tarifa da distribuidora. Padrão: IPCA do Boletim Focus e aumento real de 2,8% ao ano. A aba Configuração
// muda os valores (ficam salvos no navegador). Não aparece no modo apresentação nem no relatório.
const ANOS_REAJUSTE = ["2027", "2028", "depois"];
const REAJUSTE_PADRAO = Object.freeze({
  fonte: "Boletim Focus de 14/12/2026",
  ipca: Object.freeze({ 2027: 0.0532, 2028: 0.0402, depois: 0.04 }),
  real: Object.freeze({ 2027: 0.028, 2028: 0.028, depois: 0.028 }),
});
let reajuste = { ipca: { ...REAJUSTE_PADRAO.ipca }, real: { ...REAJUSTE_PADRAO.real } };
const chaveAnoReajuste = (ano) => (ano <= 2027 ? "2027" : ano === 2028 ? "2028" : "depois");
/** Reajuste total do ano (fração): (1 + IPCA) x (1 + aumento real) - 1. */
function reajusteAno(ano) { const k = chaveAnoReajuste(+ano); return (1 + reajuste.ipca[k]) * (1 + reajuste.real[k]) - 1; }
const lerReajuste = () => ({ ipca: { ...reajuste.ipca }, real: { ...reajuste.real } });
/** Troca os percentuais (frações). Valor ausente ou fora de -20% a 50% fica com o padrão. */
function definirReajuste(r) {
  const limpa = (o, p) => Object.fromEntries(ANOS_REAJUSTE.map((k) => { const v = Number(o?.[k]); return [k, Number.isFinite(v) && v >= -0.2 && v <= 0.5 ? v : p[k]]; }));
  reajuste = { ipca: limpa(r?.ipca, REAJUSTE_PADRAO.ipca), real: limpa(r?.real, REAJUSTE_PADRAO.real) };
  return lerReajuste();
}
/** Fator acumulado de reajuste no dia 15 do mês (1 enquanto vale a tarifa de hoje). vigFim: "AAAA-MM-DD". */
function fatorTarifa(vigFim, ano, mes) {
  const dia = `${ano}-${String(mes).padStart(2, "0")}-15`;
  const prox = new Date(vigFim + "T12:00:00Z");
  prox.setUTCDate(prox.getUTCDate() + 1);
  let f = 1;
  for (let n = 0; n < 40; n++) {
    const dt = new Date(prox);
    dt.setUTCFullYear(prox.getUTCFullYear() + n);
    if (dt.toISOString().slice(0, 10) > dia) break;
    f *= 1 + reajusteAno(dt.getUTCFullYear());
  }
  return f;
}
function serieMensal(e, meses = 360) {
  const vigFim = TAR[e.dist].fim, memo = new Map(), serie = [];
  for (let m = 0; m < meses; m++) {
    const k = Math.floor(m / 12), ano = IPCA_INICIO + k, mes = (m % 12) + 1;
    const f = fatorTarifa(vigFim, ano, mes), anoR = Math.min(ano, 2029), chave = `${anoR}|${f}|${k}`;
    if (!memo.has(chave)) {
      const deg = (1 - M.PERDA_PAINEL) ** k;
      const bat = e.bat ? { ...e.bat, D: e.bat.D * deg, Dc: e.bat.Dc * deg } : null;
      const r = calc({ ...e, perfil: "novo", ano: anoR, fator: f, geracao: e.geracao * deg, bat, pisCofins: undefined, bandeira: e.bandeiraPayback ?? 0 });
      memo.set(chave, { sem: r.semSolar, com: r.total });
    }
    const c = memo.get(chave);
    serie.push({ ano, mes, semSolar: c.sem, comSolar: c.com, economia: c.sem - c.com });
  }
  return serie;
}
/* ------------------------------------------------------------------ Bateria sem geração própria (deslocamento de ponta) */
// Carrega com energia da rede no fora de ponta e descarrega na ponta (e depois no intermediário), um ciclo por dia útil.
// Só traz economia onde a ponta é mais cara: Tarifa Hora Certa (Grupo B) ou Grupo A verde.
const DIAS_UTEIS = 21;                                               // dias úteis por mês: fins de semana e feriados não têm ponta
const arbitragemAplica = (e) => e.grupo === "A" || !!e.hc;
/** Consumo do mês em cada posto, em kWh. */
function kwhPostos(e) {
  if (e.grupo === "A") return { P: Math.max(0, e.p), I: 0, FP: Math.max(0, e.fp) };
  const sh = partilha(e.postos), C = Math.max(0, e.consumo);
  return { P: C * sh.P, I: C * sh.I, FP: C * sh.FP };
}
/** Energia deslocada por mês. cap = fração da capacidade que resta (perda com os anos). */
function energiaArbitragem(e, bat, qtd, efic, cap = 1) {
  if (!qtd) return null;
  const k = kwhPostos(e), util = bat.util * qtd * cap;
  const limP = bat.kw ? bat.kw * qtd * 3 : Infinity, limI = bat.kw ? bat.kw * qtd * 2 : Infinity;   // ponta de 3 h, intermediário de 2 h
  const dP = Math.min(util, k.P / DIAS_UTEIS, limP), dI = Math.min(util - dP, k.I / DIAS_UTEIS, limI);
  const DP = dP * DIAS_UTEIS, DI = Math.max(0, dI) * DIAS_UTEIS, D = DP + DI, Dc = D / efic;
  return { DP, DI, D, Dc, perdas: Dc - D, util, porDia: dP + Math.max(0, dI), dias: DIAS_UTEIS };
}
/** Conta do mês sem geração, com a bateria deslocando a energia en (null = sem bateria). */
function contaArbitragem(e, en) {
  const k = kwhPostos(e), DP = en ? en.DP : 0, DI = en ? en.DI : 0, Dc = en ? en.Dc : 0;
  if (e.grupo === "A") return calcA({ ...e, geracao: 0, bat: null, fp: k.FP + Dc, p: k.P - DP }).semSolar;
  const P = k.P - DP, I = k.I - DI, FP = k.FP + Dc, C = P + I + FP;
  return calcHC({ ...e, geracao: 0, bat: null, consumo: C, postos: { P: (P / C) * 100, I: (I / C) * 100, FP: (FP / C) * 100 }, simFP: 0 }).semHC;
}
function tabelaArbitragem(e, bat, efic) {
  const sem = contaArbitragem(e, null), linhas = [];
  for (let q = 0; q <= bat.max; q++) {
    const en = energiaArbitragem(e, bat, q, efic), com = q ? contaArbitragem(e, en) : sem;
    linhas.push({ q, en, kwh: en ? en.D : 0, kwhP: en ? en.DP : 0, com, ganho: sem - com });
  }
  const max = Math.max(...linhas.map((l) => l.ganho));
  const sug = max > 1 ? linhas.find((l) => l.q > 0 && l.ganho >= 0.95 * max) : null;
  return { sem, linhas, sugestao: sug ? sug.q : 0, k: kwhPostos(e) };
}
/** Conta mês a mês sem e com a bateria, com o reajuste das tarifas e a perda de capacidade ao ano. */
function serieArbitragem(e, bat, qtd, efic, perdaAno = 0.02, meses = 300) {
  const vigFim = TAR[e.dist].fim, memo = new Map(), serie = [];
  for (let m = 0; m < meses; m++) {
    const k = Math.floor(m / 12), ano = IPCA_INICIO + k, mes = (m % 12) + 1;
    const f = fatorTarifa(vigFim, ano, mes), anoR = Math.min(ano, 2029), chave = `${anoR}|${f}|${k}`;
    if (!memo.has(chave)) {
      const x = { ...e, ano: anoR, fator: f, pisCofins: undefined, bandeira: e.bandeiraPayback ?? 0 };
      const en = energiaArbitragem(x, bat, qtd, efic, (1 - perdaAno) ** k);
      memo.set(chave, { sem: contaArbitragem(x, null), com: contaArbitragem(x, en) });
    }
    const c = memo.get(chave);
    serie.push({ ano, mes, semSolar: c.sem, comSolar: c.com, economia: c.sem - c.com });
  }
  return serie;
}

function payback(serie, valor) {
  let a = 0;
  for (let m = 0; m < serie.length; m++) { a += serie[m].economia; if (valor > 0 && a >= valor) return m + 1; }
  return null;
}

global.Simulador = { DISTRIBUIDORAS, DIST, TAR, ICMS, SUBGRUPO, BATERIAS, BANDEIRAS, HC, POSTOS, NOME_POSTO, horarios, tarifaHC, etapaHC, semSolarNaHC, partilha, regraDe, calcB, calcA, calcHC, calc, dimensionarHC, valorPorPosto, comparaBandeiras, energiaBateria, tabelaBaterias, serieMensal, payback, ANOS_REAJUSTE, REAJUSTE_PADRAO, reajusteAno, lerReajuste, definirReajuste, DIAS_UTEIS, arbitragemAplica, kwhPostos, energiaArbitragem, contaArbitragem, tabelaArbitragem, serieArbitragem };
})(typeof window !== "undefined" ? window : globalThis);
