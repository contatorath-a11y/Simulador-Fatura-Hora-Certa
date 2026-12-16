# Simulador de economia solar com a Tarifa Hora Certa — Solturi Energia Solar

Versão do simulador da Solturi (parceira WEG) que dimensiona o sistema fotovoltaico com as regras da **Tarifa Hora Certa**, a tarifa horária da ANEEL para a baixa tensão (modalidade Branca, CP 046/2025, decisão de 11/12/2026). Atende Santa Catarina (Celesc e cooperativas) e Paraná (Copel, Cocel e Energisa Sul-Sudeste).

Com o botão **Tarifa Hora Certa** desligado, a ferramenta funciona exatamente como o simulador atual (conta convencional). Ligado, ela passa a calcular:

- a conta com o consumo dividido em **ponta**, **intermediário** e **fora de ponta** (percentual informado pelo consultor, com perfis típicos para começar);
- a parte do consumo **fora de ponta** que acontece com o sol gerando (não passa pelo medidor); o resto do fora de ponta (noite, madrugada, fins de semana) vem da rede;
- os créditos injetados no fora de ponta e usados nos outros postos com a **conversão pela TE Energia** (REN 1.000/2021, art. 655-G, § 5º): na ponta, cada kWh consumido pede mais de 1 kWh de crédito;
- **Fio B, ICMS, CBS + IBS e ECR** pela TUSD de cada posto;
- a conta **sem solar** no mesmo faturamento da conta com solar: com a Hora Certa ligada, as duas são calculadas nas tarifas da Hora Certa, com o mesmo consumo por posto (a conta convencional de hoje aparece só para comparação, na aba Hora Certa);
- a **geração necessária para zerar a conta** na Hora Certa e na convencional (kWh e kWp);
- quanto vale um kWh em cada posto, a conta conforme a parte do consumo na ponta e a lista de impactos no dimensionamento;
- o **enquadramento** do cliente (etapas de abril de 2028, 2029 e 2031; novos participantes do SCEE sem opção de tarifa plana);
- baterias descarregando primeiro na ponta, payback e relatório em PDF com a seção da Hora Certa;
- **bateria sem geração própria** (aba Baterias WEG): carrega com energia da rede no fora de ponta e descarrega na ponta e depois no intermediário, um ciclo por dia útil (21 por mês), com ganho por mês, payback, economia e retorno em 10 anos. Vale na Tarifa Hora Certa e no Grupo A verde.
- **aba Manual**, ao lado de "Como calculamos": o manual de uso do simulador para o time comercial, com índice por seção. Some no modo apresentação e não entra no relatório em PDF.
- **aba Configuração**, ao lado de "Manual": IPCA projetado e aumento real de cada ano (2027, 2028 e 2029 em diante), com o reajuste total. O payback, a economia em 25 anos e o retorno da bateria sem geração são recalculados na hora. Os percentuais ficam salvos no navegador; os valores padrão estão em `simulador.js`, constante `REAJUSTE_PADRAO`. Some no modo apresentação e os percentuais não entram no relatório em PDF.
- **economia com bateria na aba Economia**: com baterias carregando pelo solar, a aba Economia tem o seletor *Sem bateria / Com N baterias*. Ele é a mesma opção "Incluir na economia, no retorno e no relatório" da aba Baterias WEG, e vale para a economia, o retorno, o relatório em PDF e o resumo. Ao escolher a primeira bateria, ela já entra na conta.

## Como abrir

É uma página estática, sem servidor e sem instalação.

- **GitHub Pages:** em *Settings > Pages*, *Deploy from a branch*, ramo `main`, pasta `/ (root)`.
- **No computador:** descompacte o ZIP e abra `index.html` no navegador (precisa de internet para a fonte e para as bibliotecas de PDF). O logo do relatório em PDF vem de `img/logo-branca.js`, que funciona também com a página aberta direto do arquivo.

## Pastas e arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | A página do simulador |
| `app.js` | Tela, abas, gráficos e relatório |
| `simulador.js` | Regras por distribuidora, tarifas convencionais e da Tarifa Hora Certa, cálculo da Hora Certa |
| `motor.js` | Motor de cálculo Celesc/Copel validado (conta convencional) |
| `leitor.js` | Leitura da fatura em PDF |
| `relatorio.js` | Relatório em PDF |
| `img/logo-branca.png`, `img/logo-branca.js` | Logo da Solturi (imagem e cópia embutida para o PDF) |
| `fonte/tarifas_hora_certa.json` | Tarifas da modalidade Branca das 27 distribuidoras: para B1, B2 e B3, em cada posto (fora de ponta, intermediário, ponta), `[TUSD, TE, TE SCEE, Fio B, TE Energia]` em R$/kWh sem tributos; `TEEc` é a TE Energia da convencional |
| `testes/hora_certa_plana.js` | Com as tarifas dos três postos iguais à convencional, a conta da Hora Certa tem de bater com o motor validado |

Fonte das tarifas: dados abertos da ANEEL, *Tarifas de aplicação das distribuidoras* e *Componentes tarifárias 2026*, consulta de 13/12/2026. Os mesmos valores estão dentro de `simulador.js` (constante `HC`).

## Teste

Precisa do Node 20 ou mais novo, sem dependências:

```
node testes/hora_certa_plana.js
```

Resultado esperado: maior diferença de poucos centavos (R$ 0,06 em 475.200 combinações de distribuidora, classe, situação, ano, consumo, geração, ligação, simultaneidade e bandeira).

## Premissas e pontos a confirmar

- A resolução definitiva ainda não foi publicada no Diário Oficial; datas e regras vêm dos comunicados de 11/12/2026 e das Notas Técnicas Conjuntas 14/2026 e 18/2026.
- Custo de disponibilidade cobrado na tarifa fora de ponta.
- Créditos usados primeiro no fora de ponta, depois no intermediário e na ponta; toda a injeção entra no posto fora de ponta.
- ECR por posto: fator × (TUSD + TE SCEE − Fio B pago) de cada posto.
- Horários dos postos conferidos para Celesc (ponta 18h30 às 21h30) e Copel (18h às 21h); nas demais distribuidoras, suposto igual ao da Celesc (SC) ou da Copel (PR).
- Os postos e valores podem mudar no Ciclo 2 da Tarifa Hora Certa.
- A tarifa plana temporária (opção de saída) não é simulada.

Simulação sem vínculo contratual: os valores reais dependem da fatura, da medição por posto e das regras vigentes.
