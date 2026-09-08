# Fãs de Salvador · Carnaval 2027 (Fandom Brasil)

Apresentação comercial em 16 slides, na identidade da Fandom Brasil (roxo `6A3FF2`,
roxo-escuro `3A1E6E`, coral `ED4F48`, menta `2BD89E`, fundo `F7F6F5`) e fonte Montserrat.

- `Fandom_Brasil_Carnaval_Salvador_2027_v2.pptx`: o arquivo final.
- `gerar_apresentacao.js`: script que monta o .pptx com `pptxgenjs`.
- `assets/`: fotos conceituais e mockups recortados da versão anterior.

Para regenerar (exige Node 18+):

```bash
npm install pptxgenjs sharp react react-dom react-icons
node gerar_apresentacao.js Fandom_Brasil_Carnaval_Salvador_2027_v2.pptx
```

As notas de cada slide guardam as ressalvas e as fontes da proposta.
