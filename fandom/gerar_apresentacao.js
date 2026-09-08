// Gera a apresentação "Fãs de Salvador · Carnaval 2027" (Fandom Brasil) em 16 slides.
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Fi = require('react-icons/fi');
const Fa = require('react-icons/fa');
const path = require('path');

const OUT = process.argv[2] || 'Fandom_Brasil_Carnaval_Salvador_2027_v2.pptx';
const A = (f) => path.join(__dirname, 'assets', f);

// ---------- Paleta Fandom Brasil ----------
const BG = 'F7F6F5';      // fundo claro da marca
const WHITE = 'FFFFFF';
const DARK = '3A1E6E';    // roxo profundo
const VIOLET = '6A3FF2';  // roxo vivo
const CORAL = 'ED4F48';
const MINT = '2BD89E';
const INK = '2B2140';     // texto corrido
const MUTED = '6E6880';
const LAV = 'D9D0F5';     // texto secundário em fundo escuro
const DARK2 = '4B2C8A';   // cartão em fundo escuro
const VIOLET_T = 'ECE6FD';
const CORAL_T = 'FDE5E3';
const MINT_T = 'DCF7EC';
const FONT = 'Montserrat';

const W = 13.333, H = 7.5, M = 0.6, CW = W - 2 * M; // largura útil 12.133

// ---------- utilidades ----------
async function icon(Icon, color, size = 256, stroke) {
  const props = { color: '#' + color, size };
  if (stroke) props.strokeWidth = stroke;
  let svg = renderToStaticMarkup(React.createElement(Icon, props));
  if (!/width=/.test(svg)) svg = svg.replace("<svg ", `<svg width="${size}" height="${size}" `);
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

async function roundedImg(file, wIn, hIn, rIn = 0.14, scale = 120, position = 'centre') {
  const w = Math.round(wIn * scale), h = Math.round(hIn * scale), r = Math.round(rIn * scale);
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect x="0" y="0" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="#fff"/></svg>`);
  const buf = await sharp(file).resize(w, h, { fit: 'cover', position }).composite([{ input: mask, blend: 'dest-in' }]).png({ compressionLevel: 9 }).toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

const shadow = () => ({ type: 'outer', color: '3A1E6E', blur: 10, offset: 2, angle: 90, opacity: 0.10 });

function T(slide, text, o) {
  const base = { fontFace: FONT, isTextBox: true, margin: 0, color: INK, fontSize: 11, valign: 'top', align: 'left' };
  slide.addText(text, Object.assign(base, o));
}
function card(slide, x, y, w, h, fill, opts = {}) {
  const o = { x, y, w, h, fill: { color: fill }, line: { color: fill, width: 0 }, rectRadius: opts.r ?? 0.14 };
  if (opts.shadow) o.shadow = shadow();
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, o);
}
function circle(slide, x, y, d, fill) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill, width: 0 } });
}
async function iconCircle(slide, x, y, d, fill, Icon, iconColor = WHITE, stroke) {
  circle(slide, x, y, d, fill);
  const s = d * 0.5;
  slide.addImage({ data: await icon(Icon, iconColor, 256, stroke), x: x + (d - s) / 2, y: y + (d - s) / 2, w: s, h: s });
}
function fbMark(slide, dark) {
  const d = 0.36, x = W - M - d, y = 0.38;
  circle(slide, x, y, d, dark ? MINT : DARK);
  T(slide, 'fb', { x, y, w: d, h: d, fontSize: 8.5, bold: true, color: dark ? DARK : WHITE, align: 'center', valign: 'middle' });
}
function chrome(slide, { tag, color, n, dark = false }) {
  // etiqueta de seção (motivo da Fandom: pastilha colorida + rótulo)
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 0.49, w: 0.24, h: 0.13, fill: { color }, line: { color, width: 0 }, rectRadius: 0.05 });
  T(slide, tag, { x: M + 0.34, y: 0.4, w: 9, h: 0.3, fontSize: 8.5, bold: true, color, charSpacing: 1.5, valign: 'middle' });
  fbMark(slide, dark);
  const fc = dark ? LAV : MUTED;
  T(slide, 'FÃS DE SALVADOR  ·  CARNAVAL 2027  ·  FANDOM BRASIL', { x: M, y: 7.02, w: 8, h: 0.25, fontSize: 7.5, color: fc, charSpacing: 1, valign: 'middle' });
  T(slide, String(n).padStart(2, '0'), { x: W - M - 0.6, y: 7.02, w: 0.6, h: 0.25, fontSize: 8, bold: true, color: fc, align: 'right', valign: 'middle' });
}
function title(slide, text, o = {}) {
  T(slide, text, Object.assign({ x: M, y: 0.95, w: 11.6, h: 1.2, fontSize: 28, bold: true, color: DARK, lineSpacingMultiple: 1.05, valign: 'top' }, o));
}
async function wordmark(slide, x, y, color, bubble, size = 18) {
  T(slide, 'fandom brasil', { x, y, w: 2.6, h: 0.45, fontSize: size, bold: true, color, valign: 'middle', charSpacing: -0.5 });
  const d = size / 72 * 1.05;
  slide.addImage({ data: await icon(Fa.FaComment, bubble), x: x + size * 0.1, y: y + 0.225 - d / 2, w: d, h: d });
}
function notes(slide, text) { slide.addNotes(text); }

// ---------- apresentação ----------
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.author = 'Fandom Brasil';
pres.title = 'Fãs de Salvador · Carnaval 2027';

(async () => {
  let n = 0;

  // ===== 01 CAPA =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: DARK };
    chrome(s, { tag: 'PROPOSTA À PREFEITURA DE SALVADOR E PATROCINADORES', color: MINT, n, dark: true });
    T(s, [
      { text: 'O Carnaval que o fã ', options: { color: WHITE } },
      { text: 'sempre quis viver.', options: { color: MINT } },
    ], { x: M, y: 1.35, w: 6.2, h: 2.7, fontSize: 44, bold: true, lineSpacingMultiple: 1.0 });
    T(s, 'Fãs de Salvador', { x: M, y: 4.25, w: 6, h: 0.4, fontSize: 17, bold: true, color: WHITE });
    T(s, 'A central oficial de fãs do Carnaval de Salvador. Uma proposta da Fandom Brasil para as marcas que vão fazer parte dessa história.', { x: M, y: 4.7, w: 5.9, h: 0.95, fontSize: 12.5, color: LAV, lineSpacingMultiple: 1.2 });
    await wordmark(s, M, 6.25, WHITE, MINT, 20);

    // mosaico à direita
    const gx = 7.1, gy = 0.95, gw = 5.63, gh = 5.9, gap = 0.14;
    const tw = (gw - gap) / 2, th = (gh - gap) / 2;
    s.addImage({ data: await roundedImg(A('bandeiras.jpg'), tw, th, 0.16), x: gx, y: gy, w: tw, h: th });
    card(s, gx + tw + gap, gy, tw, th, CORAL, { r: 0.16 });
    const cd = 1.75, cx = gx + tw + gap + (tw - cd) / 2, cy = gy + (th - cd) / 2 - 0.1;
    circle(s, cx, cy, cd, DARK);
    T(s, 'FÃS DE\nSALVADOR', { x: cx, y: cy, w: cd, h: cd, fontSize: 14, bold: true, color: WHITE, align: 'center', valign: 'middle', lineSpacingMultiple: 1.0 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx + 0.45, y: cy + cd - 0.36, w: 0.5, h: 0.09, fill: { color: CORAL }, line: { color: CORAL, width: 0 }, rectRadius: 0.04 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx + 1.02, y: cy + cd - 0.36, w: 0.28, h: 0.09, fill: { color: MINT }, line: { color: MINT, width: 0 }, rectRadius: 0.04 });
    T(s, '@fasdesalvador', { x: gx + tw + gap, y: gy + th - 0.55, w: tw, h: 0.35, fontSize: 10.5, bold: true, color: WHITE, align: 'center' });
    card(s, gx, gy + th + gap, tw, th, VIOLET, { r: 0.16 });
    T(s, 'Carnaval\n2027', { x: gx + 0.3, y: gy + th + gap + 0.35, w: tw - 0.6, h: 1.5, fontSize: 30, bold: true, color: WHITE, lineSpacingMultiple: 1.0 });
    T(s, 'Uma central para ouvir o fã, abrir oportunidades e reconhecer quem as torna possíveis.', { x: gx + 0.3, y: gy + th + gap + 1.85, w: tw - 0.6, h: 0.85, fontSize: 10, color: WHITE, lineSpacingMultiple: 1.2 });
    s.addImage({ data: await roundedImg(A('confete.jpg'), tw, th, 0.16), x: gx + tw + gap, y: gy + th + gap, w: tw, h: th });
    notes(s, 'Proposta comercial da Fandom Brasil: criar a central oficial Fãs de Salvador para ligar desejos dos fãs a experiências que marcas e organização podem viabilizar. Endosso oficial e contratação não estão confirmados. A abertura apresenta uma ambição criativa, não uma promessa de resultado. Imagens conceituais originais produzidas para esta proposta. Nome e arroba (Fãs de Salvador / @fasdesalvador) precisam ter disponibilidade e titularidade verificadas antes do lançamento.');
  }

  // ===== 02 OPORTUNIDADE =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'A OPORTUNIDADE', color: VIOLET, n });
    title(s, 'As marcas têm poucos dias para marcar quem esperou o ano inteiro.');
    const stats = [
      ['12,5 milhões+', 'de público acumulado no ciclo de 2026, incluindo o pré-Carnaval', VIOLET],
      ['1,2 milhão+', 'de turistas na cidade, segundo a Prefeitura', CORAL],
      ['2,3 mil horas+', 'de música ao longo do ciclo de 2026', MINT],
    ];
    const cw = (CW - 0.5) / 3;
    stats.forEach(([num, lab, col], i) => {
      const x = M + i * (cw + 0.25), y = 2.3;
      card(s, x, y, cw, 1.5, WHITE, { shadow: true });
      T(s, num, { x: x + 0.3, y: y + 0.22, w: cw - 0.6, h: 0.6, fontSize: 30, bold: true, color: col, valign: 'middle' });
      T(s, lab, { x: x + 0.3, y: y + 0.85, w: cw - 0.6, h: 0.55, fontSize: 10.5, color: MUTED, lineSpacingMultiple: 1.15 });
    });
    const py = 4.1, ph = 2.5;
    s.addImage({ data: await roundedImg(A('percussao.jpg'), 3.3, ph), x: M, y: py, w: 3.3, h: ph });
    const cx = M + 3.6, colw = (CW - 3.6 - 0.3) / 2;
    T(s, 'A festa já começou no grupo', { x: cx, y: py + 0.05, w: colw, h: 0.35, fontSize: 13.5, bold: true, color: VIOLET });
    T(s, 'A viagem é combinada, o dinheiro é separado, as músicas voltam a tocar. A preparação faz parte da relação de quem é fã com Salvador.', { x: cx, y: py + 0.5, w: colw, h: 1.3, fontSize: 11, lineSpacingMultiple: 1.25 });
    T(s, 'Um amor que tem história', { x: cx + colw + 0.3, y: py + 0.05, w: colw, h: 0.35, fontSize: 13.5, bold: true, color: CORAL });
    T(s, 'Alguém levou esse fã pela primeira vez. Hoje, ele leva os amigos, os filhos, outras pessoas. O Carnaval ganha novas gerações sem perder as anteriores.', { x: cx + colw + 0.3, y: py + 0.5, w: colw, h: 1.3, fontSize: 11, lineSpacingMultiple: 1.25 });
    card(s, cx, py + 1.85, CW - 3.6, 0.6, MINT_T, { r: 0.1 });
    T(s, 'É esse vínculo com a festa que a central Fãs de Salvador vai reunir e cultivar.', { x: cx + 0.25, y: py + 1.85, w: CW - 4.1, h: 0.6, fontSize: 11.5, bold: true, color: DARK, valign: 'middle' });
    T(s, 'Fontes: Prefeitura de Salvador / Salvador da Bahia, balanço de 2026. Público acumulado não representa pessoas únicas nem alcance digital.', { x: M, y: 6.72, w: CW, h: 0.25, fontSize: 8, color: MUTED });
    notes(s, 'Indicadores de escala do evento, não estimativas de alcance digital ou de captação. Os números são de 2026. Não somar turistas ao público acumulado, nem usá-lo como base de pessoas únicas. A preparação antecipada e a transmissão entre gerações são uma lente criativa sobre o comportamento do fã, sem percentuais ou pretensão de representar uma pesquisa. Fontes: salvadordabahia.com (Carnaval 2026 recorde de público) e comunicacao.salvador.ba.gov.br (balanço do prefeito). Consulta: 8 de setembro de 2026.');
  }

  // ===== 03 INSIGHT =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: VIOLET };
    chrome(s, { tag: 'A CONTRIBUIÇÃO DO PATROCINADOR', color: WHITE, n, dark: true });
    fbMark(s, true);
    title(s, 'Que história o fã vai contar sobre a marca depois da festa?', { color: WHITE, fontSize: 34, h: 1.6, w: 11.4 });
    const colw = (CW - 0.4) / 2;
    T(s, 'O espaço que queremos ocupar', { x: M, y: 2.85, w: colw, h: 0.35, fontSize: 13, bold: true, color: MINT });
    T(s, 'Quando a marca viabiliza algo que o fã desejava viver, ela passa a fazer parte da lembrança: a pergunta respondida, o encontro esperado, a surpresa dividida com alguém.', { x: M, y: 3.25, w: colw, h: 1.2, fontSize: 12, color: WHITE, lineSpacingMultiple: 1.25 });
    T(s, 'O trabalho da central', { x: M + colw + 0.4, y: 2.85, w: colw, h: 0.35, fontSize: 13, bold: true, color: MINT });
    T(s, 'Ouvir esses desejos, desenhar experiências com os patrocinadores e organizar a participação. Cada ação nasce com uma razão para o fã se envolver e reconhecer quem a tornou possível.', { x: M + colw + 0.4, y: 3.25, w: colw, h: 1.2, fontSize: 12, color: WHITE, lineSpacingMultiple: 1.25 });
    card(s, M, 4.75, CW, 1.8, WHITE, { r: 0.16 });
    T(s, '“Foi essa marca que tornou possível.”', { x: M + 0.45, y: 4.95, w: CW - 0.9, h: 0.6, fontSize: 24, bold: true, color: VIOLET, valign: 'middle' });
    T(s, 'Esse reconhecimento orienta a proposta: escolher experiências em que a contribuição do patrocinador seja clara para quem participa e para quem acompanha.', { x: M + 0.45, y: 5.6, w: CW - 0.9, h: 0.8, fontSize: 12, color: INK, lineSpacingMultiple: 1.25 });
    notes(s, 'Hipótese estratégica: uma contribuição identificável do patrocinador para uma experiência desejada pode criar associações favoráveis e histórias que o público queira compartilhar. Não se afirma que toda experiência gera afeto, compra ou retorno financeiro. A contribuição deve ser relevante, bem executada e reconhecida pelo participante. Referências: Effie (separar desafio, ideia, execução e resultado) e Kantar (emoção em publicidade), usadas como orientação, sem extrapolar multiplicadores de eficácia para este projeto.');
  }

  // ===== 04 GRANDE IDEIA =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'A GRANDE IDEIA', color: CORAL, n });
    T(s, 'Fãs de Salvador', { x: M, y: 0.95, w: 7.6, h: 0.8, fontSize: 40, bold: true, color: DARK, valign: 'middle' });
    T(s, '@fasdesalvador', { x: M, y: 1.75, w: 7.6, h: 0.35, fontSize: 14, bold: true, color: CORAL });
    T(s, 'Um fã-clube oficial para o Carnaval de Salvador.', { x: M, y: 2.3, w: 7.6, h: 0.45, fontSize: 18, bold: true, color: VIOLET });
    T(s, 'A central aproxima os fãs da organização, dos artistas e das marcas para abrir oportunidades de viver a festa por dentro. É aqui que o fã descobre a oportunidade, entende como participar e acompanha o resultado. E é aqui que a marca aparece pela contribuição que dá a oportunidades reais.', { x: M, y: 2.85, w: 7.5, h: 1.45, fontSize: 12, lineSpacingMultiple: 1.28 });
    const feats = [[Fi.FiCalendar, VIOLET, 'Agenda e missões', 'O que está aberto e como participar.'], [Fi.FiUsers, MINT, 'Fãs e bastidores', 'Quem faz parte e o que acontece por dentro.'], [Fi.FiHelpCircle, CORAL, 'Dúvidas e regras', 'Critérios publicados antes de cada chamada.']];
    for (let i = 0; i < 3; i++) {
      const [I, c, t, d] = feats[i], x = M + i * 2.55, y = 4.45;
      await iconCircle(s, x, y, 0.55, c, I);
      T(s, t, { x: x + 0.7, y: y - 0.02, w: 1.85, h: 0.3, fontSize: 11, bold: true, color: DARK });
      T(s, d, { x: x + 0.7, y: y + 0.28, w: 1.85, h: 0.6, fontSize: 9, color: MUTED, lineSpacingMultiple: 1.15 });
    }
    card(s, M, 5.55, 7.6, 1.0, MINT, { r: 0.14 });
    T(s, 'Nossa ambição: fazer de Salvador uma referência mundial em relacionamento com fãs de Carnaval.', { x: M + 0.3, y: 5.55, w: 7.0, h: 1.0, fontSize: 13, bold: true, color: DARK, valign: 'middle', lineSpacingMultiple: 1.2 });
    // mockup no bloco roxo
    const bx = 8.65, by = 0.95, bw = 4.08, bh = 5.6;
    card(s, bx, by, bw, bh, VIOLET, { r: 0.18 });
    const ih = 4.75, iw = ih * 2 / 3;
    s.addImage({ data: await roundedImg(A('mockup.jpg'), iw, ih, 0.16, 150, 'top'), x: bx + (bw - iw) / 2, y: by + 0.28, w: iw, h: ih });
    T(s, 'SIMULAÇÃO DE LANÇAMENTO · ARROBA A VALIDAR', { x: bx, y: by + bh - 0.5, w: bw, h: 0.35, fontSize: 7.5, bold: true, color: WHITE, align: 'center', charSpacing: 1, valign: 'middle' });
    notes(s, 'Nome e arroba propostos: Fãs de Salvador / @fasdesalvador. Disponibilidade e titularidade precisam ser verificadas antes do lançamento. O uso de "oficial" depende de endosso formal da Prefeitura. O pioneirismo mundial de um fandom oficial de Carnaval não foi comprovado e não é tratado como fato. Simulação visual original do perfil: não é captura de conta existente nem projeção de seguidores. Bio, destaques e feed demonstram o canal que organiza convite e participação; interface e fotografias são conceituais.');
  }

  // ===== 05 BENCHMARKS =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'O QUE AS CENTRAIS DE FÃS ENSINAM', color: VIOLET, n });
    title(s, 'Quem já tem uma central de fãs mostra o caminho para conquistar participação.');
    const bx = M, by = 2.3, bw = 2.75, bh = 4.3;
    card(s, bx, by, bw, bh, CORAL, { r: 0.16 });
    const iw = bw - 0.4, ih = iw * 621 / 585;
    s.addImage({ data: await roundedImg(A('qg-perfil.jpg'), iw, ih, 0.12, 150, 'top'), x: bx + 0.2, y: by + 0.2, w: iw, h: ih });
    T(s, '1,1 mi', { x: bx + 0.2, y: by + ih + 0.3, w: iw, h: 0.5, fontSize: 26, bold: true, color: WHITE, valign: 'middle' });
    T(s, 'seguidores do QG da Anitta na captura enviada', { x: bx + 0.2, y: by + ih + 0.8, w: iw, h: 0.6, fontSize: 9.5, color: WHITE, lineSpacingMultiple: 1.15 });
    const items = [
      [Fi.FiMessageCircle, VIOLET, 'QG da Anitta', '@qgdaanitta', 'Um convite que o fã entende', 'Perfil oficial atualizado pela equipe, com contato, regras e votações nos destaques. A oportunidade vem com orientação para participar.'],
      [Fi.FiUserCheck, MINT, 'Central de Fãs IS', '@centraldefasis', 'Uma relação que continua', 'Cadastro e login no site oficial de Ivete. O fã tem uma conta, e o próximo contato considera o interesse de quem já entrou.'],
      [Fi.FiUsers, CORAL, 'Club do Gigante', '@clubdogigante', 'Líderes envolvidos desde o início', 'A central de Léo Santana reúne fã-clubes e identifica quem responde pelo relacionamento com cada comunidade.'],
      [Fi.FiCamera, DARK, 'Universo Alok', '@universoalok', 'Reconhecimento de quem participa', 'Fãs, bandeiras e encontros aparecem no conteúdo. A experiência volta à comunidade como história compartilhada.'],
    ];
    const gx = bx + bw + 0.3, gw = (W - M - gx - 0.25) / 2, gh = (bh - 0.25) / 2;
    for (let i = 0; i < 4; i++) {
      const [I, c, name, handle, lesson, text] = items[i];
      const x = gx + (i % 2) * (gw + 0.25), y = by + Math.floor(i / 2) * (gh + 0.25);
      card(s, x, y, gw, gh, WHITE, { shadow: true });
      await iconCircle(s, x + 0.25, y + 0.25, 0.5, c, I);
      T(s, name, { x: x + 0.88, y: y + 0.22, w: gw - 1.1, h: 0.3, fontSize: 11.5, bold: true, color: DARK });
      T(s, handle, { x: x + 0.88, y: y + 0.5, w: gw - 1.1, h: 0.25, fontSize: 9, color: MUTED });
      T(s, lesson, { x: x + 0.25, y: y + 0.9, w: gw - 0.5, h: 0.32, fontSize: 12, bold: true, color: c === DARK ? VIOLET : c });
      T(s, text, { x: x + 0.25, y: y + 1.25, w: gw - 0.5, h: 0.75, fontSize: 9.5, color: INK, lineSpacingMultiple: 1.2 });
    }
    T(s, 'Fontes: sites oficiais e perfis públicos das centrais; capturas do QG da Anitta fornecidas pelo cliente. Análise documental, sem auditoria das regras de camarim. Alok é referência de central de artista, não confirmação de presença em 2027.', { x: M, y: 6.72, w: CW, h: 0.28, fontSize: 8, color: MUTED });
    notes(s, 'Síntese aplicada pela Fandom Brasil, não ranking de desempenho. Os benchmarks foram lidos por autoridade, conteúdo, mobilização, promoção, acesso e aplicação em Salvador. Não se inferem taxas de conversão ou eficácia a partir de posts isolados. QG da Anitta: captura fornecida pelo cliente comprova apresentação do perfil e métrica no momento do registro (1,1 mi seguidores), sem data de coleta; site anitta.com.br/centraldefas confirma gestão pela equipe. Uma publicação de 2016 registra inscrição por formulário para camarim, apenas como antecedente. Central IS: ivetesangalo.com/central-de-fas contém login e cadastro; chamada promocional pública com perfis parceiros e recorte por cidade; fluxo de camarim não verificado. Club do Gigante: leosantana.com.vc confirma central e responsáveis; reportagem do Bahia Notícias (20/11/2025) descreve fãs, grupos e ações; não inferir seleção aberta. Universo Alok: publicações públicas mostram fãs, bandeiras e encontros; regulamento e recorrência de promoções não auditados. Consulta: 8 de setembro de 2026.');
  }

  // ===== 06 COMO A COMUNIDADE COMEÇA =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'COMO A COMUNIDADE COMEÇA', color: MINT, n });
    title(s, 'O primeiro convite pode vir do ídolo. A central precisa conquistar o fã.');
    const cols = [
      ['trio-praia.jpg', VIOLET, 'Artistas que mobilizam', 'Ivete, Bell Marques, Léo Santana, Anitta, Daniela Mercury, Claudia Leitte, Saulo, Carlinhos Brown e Tony Salles entram no mapa de aproximação.'],
      ['percussao.jpg', CORAL, 'Quem dá identidade à festa', 'Blocos afro, afoxés, pipocas e percussão. Olodum, Ilê Aiyê, Timbalada e BaianaSystem ampliam a conversa sobre o Carnaval que se quer viver.'],
      ['selfie-dupla.jpg', MINT, 'Quem é fã de Salvador', 'Moradores, viajantes, grupos de amigos e quem acompanha de longe encontram oportunidades ligadas à festa, mesmo sem fã-clube de artista.'],
    ];
    const cw = (CW - 0.5) / 3, cy = 2.3, ch = 3.3;
    for (let i = 0; i < 3; i++) {
      const [img, c, t, d] = cols[i], x = M + i * (cw + 0.25);
      card(s, x, cy, cw, ch, WHITE, { shadow: true });
      s.addImage({ data: await roundedImg(A(img), cw - 0.3, 1.45, 0.1), x: x + 0.15, y: cy + 0.15, w: cw - 0.3, h: 1.45 });
      T(s, t, { x: x + 0.3, y: cy + 1.75, w: cw - 0.6, h: 0.35, fontSize: 13, bold: true, color: c });
      T(s, d, { x: x + 0.3, y: cy + 2.12, w: cw - 0.6, h: 1.1, fontSize: 10, color: INK, lineSpacingMultiple: 1.2 });
    }
    card(s, M, 5.8, CW, 0.7, DARK, { r: 0.12 });
    T(s, 'O fã chega por uma afinidade. Encontra pessoas, histórias e experiências que dão vontade de continuar.', { x: M + 0.3, y: 5.8, w: CW - 0.6, h: 0.7, fontSize: 12, bold: true, color: WHITE, valign: 'middle' });
    T(s, 'Lista de prospecção: nenhum artista ou comunidade está confirmado para 2027. Coletivos culturais participam por adesão e com respeito à sua autonomia.', { x: M, y: 6.62, w: CW, h: 0.3, fontSize: 8, color: MUTED });
    notes(s, 'Mapa inicial de prospecção apoiado na presença histórica e na agenda de 2026 (salvadordabahia.com, agenda completa). Artistas e comunidades citados não estão contratados nem confirmados para 2027. A atuação com coletivos culturais exige interlocução própria e respeito à autonomia. Cadastro voluntário, com origem do convite identificada por link e permissões registradas. A permanência depende do valor da central para o fã do Carnaval, não da transferência automática de audiência do artista.');
  }

  // ===== 07 MÉTODO F.A.N.S. =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: DARK };
    chrome(s, { tag: 'MÉTODO F.A.N.S. APLICADO AO CARNAVAL', color: MINT, n, dark: true });
    title(s, 'Como a Fandom Brasil transforma um desejo do fã em uma ação de marca.', { color: WHITE });
    const steps = [
      [Fi.FiFilter, VIOLET, 'F', 'Filtrar', 'Ouvir os fãs e escolher os desejos que a marca tem condições de realizar.', 'Mapa de comunidades, interesses e oportunidades.'],
      [Fi.FiTarget, MINT, 'A', 'Atrair', 'Construir o convite com líderes e parceiros que já têm a atenção dos fãs.', 'Convocação conjunta e inscrição por origem.'],
      [Fi.FiHeart, CORAL, 'N', 'Nutrir', 'Acompanhar a participação, esclarecer dúvidas e preparar a experiência.', 'Curadoria, atendimento e coordenação dos acessos.'],
      [Fi.FiAward, WHITE, 'S', 'Sustentar', 'Devolver as histórias à comunidade e criar uma próxima ocasião de encontro.', 'Reconhecimento, mensuração e novo convite.'],
    ];
    const cw = (CW - 3 * 0.24) / 4;
    for (let i = 0; i < 4; i++) {
      const [I, c, L, word, desc, deliver] = steps[i], x = M + i * (cw + 0.24), y = 2.35;
      await iconCircle(s, x, y, 0.8, c, I, c === WHITE ? DARK : WHITE);
      T(s, L, { x: x + 1.0, y: y - 0.05, w: 0.7, h: 0.9, fontSize: 40, bold: true, color: c, valign: 'middle' });
      T(s, word, { x: x, y: y + 1.0, w: cw, h: 0.4, fontSize: 19, bold: true, color: WHITE });
      T(s, desc, { x: x, y: y + 1.45, w: cw, h: 1.15, fontSize: 11, color: LAV, lineSpacingMultiple: 1.25 });
      card(s, x, y + 2.75, cw, 1.35, DARK2, { r: 0.12 });
      T(s, 'ENTREGA', { x: x + 0.22, y: y + 2.9, w: cw - 0.44, h: 0.25, fontSize: 7.5, bold: true, color: MINT, charSpacing: 1.5 });
      T(s, deliver, { x: x + 0.22, y: y + 3.17, w: cw - 0.44, h: 0.85, fontSize: 10.5, color: WHITE, lineSpacingMultiple: 1.2 });
    }
    notes(s, 'Aplicação do método F.A.N.S. da Fandom Brasil: Filtrar, Atrair, Nutrir, Sustentar. Filtrar cruza interesses dos fãs, objetivos da marca e inventário viável; Atrair articula administradores, canais e convites; Nutrir acompanha inscrições, dúvidas, seleção e experiência; Sustentar publica devolutivas, reconhece contribuições e organiza próximos convites autorizados. A agência responde pela operação e pelos registros de cada etapa. Fonte: Fandom_Brasil_Apresentacao_2.0.pdf, páginas 8–9 e 12–15.');
  }

  // ===== 08 EXPERIÊNCIA FANDOM =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'EXPERIÊNCIA DA FANDOM BRASIL', color: CORAL, n });
    title(s, 'A Fandom Brasil já mobiliza comunidades em torno de marcas.');
    const hx = M, hy = 2.3, hw = 5.2, hh = 4.3;
    card(s, hx, hy, hw, hh, VIOLET, { r: 0.18 });
    T(s, '361.038', { x: hx + 0.4, y: hy + 0.35, w: hw - 0.8, h: 0.9, fontSize: 50, bold: true, color: WHITE, valign: 'middle' });
    T(s, 'comentários nas ações de iFood e Nivea no BBB 26', { x: hx + 0.4, y: hy + 1.3, w: hw - 0.6, h: 0.6, fontSize: 12, color: WHITE, lineSpacingMultiple: 1.2 });
    s.addShape(pres.shapes.LINE, { x: hx + 0.4, y: hy + 2.45, w: hw - 0.8, h: 0, line: { color: WHITE, width: 0.75, transparency: 60 } });
    T(s, '126', { x: hx + 0.4, y: hy + 2.7, w: 2.1, h: 0.7, fontSize: 32, bold: true, color: MINT, valign: 'middle' });
    T(s, 'ativações com fã-clubes', { x: hx + 0.4, y: hy + 3.4, w: 2.1, h: 0.5, fontSize: 10, color: WHITE, lineSpacingMultiple: 1.15 });
    T(s, '65', { x: hx + 2.7, y: hy + 2.7, w: 2.1, h: 0.7, fontSize: 32, bold: true, color: MINT, valign: 'middle' });
    T(s, 'fã-clubes acionados', { x: hx + 2.7, y: hy + 3.4, w: 2.1, h: 0.5, fontSize: 10, color: WHITE, lineSpacingMultiple: 1.15 });
    const rx = hx + hw + 0.3, rw = W - M - rx, rh = (hh - 0.25) / 2;
    card(s, rx, hy, rw, rh, WHITE, { shadow: true });
    T(s, '51,4%', { x: rx + 0.35, y: hy + 0.25, w: 2.4, h: 0.8, fontSize: 36, bold: true, color: CORAL, valign: 'middle' });
    T(s, 'Nivea + Ivete Sangalo', { x: rx + 2.9, y: hy + 0.3, w: rw - 3.2, h: 0.3, fontSize: 11.5, bold: true, color: DARK });
    T(s, 'das menções à marca na semana analisada foram geradas pela operação da Fandom: 91 mil de 177 mil menções.', { x: rx + 2.9, y: hy + 0.62, w: rw - 3.2, h: 1.2, fontSize: 10.5, color: INK, lineSpacingMultiple: 1.2 });
    const y2 = hy + rh + 0.25;
    card(s, rx, y2, rw, rh, WHITE, { shadow: true });
    T(s, '35x', { x: rx + 0.35, y: y2 + 0.25, w: 2.4, h: 0.8, fontSize: 36, bold: true, color: MINT, valign: 'middle' });
    T(s, 'Case Antônio Napole', { x: rx + 2.9, y: y2 + 0.3, w: rw - 3.2, h: 0.3, fontSize: 11.5, bold: true, color: DARK });
    T(s, 'mais comentários que a média do feed. Comunidade fechada formada do zero com o método F.A.N.S.: 187 membros em dois meses.', { x: rx + 2.9, y: y2 + 0.62, w: rw - 3.2, h: 1.2, fontSize: 10.5, color: INK, lineSpacingMultiple: 1.2 });
    T(s, 'Resultados reportados pela Fandom Brasil em material institucional e relatórios de case. Sem auditoria independente nesta proposta e sem projeção automática para Salvador. Comentários e menções são métricas distintas e não somáveis.', { x: M, y: 6.72, w: CW, h: 0.28, fontSize: 8, color: MUTED });
    notes(s, 'Fontes: Fandom_Brasil_Apresentacao_2.0.pdf, páginas 13 e 14 (126 ativações em 65 fã-clubes; 361.038 comentários combinados nas operações iFood e Nivea no BBB 26; Nivea + Ivete: 177 mil menções na semana, 91 mil geradas pela Fandom, 51,4%). Os 6 fã-clubes do caso Nivea integram aquela operação e não se somam ao total de 65. Case Antônio Napole: apresentação Fandom_Boiler_Retomada e 2º Relatório de Conteúdo (15/07 a 15/08/2026): comunidade fechada com 187 membros, 35x mais comentários, 2,8x mais curtidas e 4,3x mais salvamentos que a média histórica do feed. Resultados autorrelatados, sem auditoria independente e sem inferência de afeto, vendas ou causalidade.');
  }

  // ===== 09 MISSÕES =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'O PROGRAMA DE EXPERIÊNCIAS', color: VIOLET, n });
    title(s, 'Três desejos dos fãs. Três formas de a marca participar.');
    const ms = [
      ['mulher-mic.jpg', VIOLET, 'DESEJO: SER OUVIDO', 'Sua pergunta no encontro', 'O fã envia uma pergunta ao artista e o motivo. A central faz a curadoria com critérios publicados; um fã leva as perguntas a um encontro autorizado, e as respostas voltam em vídeo, com crédito ao patrocinador.'],
      ['selfie-dupla.jpg', CORAL, 'DESEJO: DIVIDIR O MOMENTO', 'Leve quem te trouxe', 'O fã conta quem o apresentou ao Carnaval. As duplas selecionadas vivem juntas um encontro ou ensaio autorizado, e a marca recebe o crédito por uma lembrança com valor pessoal.'],
      ['bastidor-palco.jpg', MINT, 'DESEJO: CONHECER POR DENTRO', 'Por dentro da festa', 'Os fãs enviam curiosidades sobre os bastidores. Um grupo visita um bastidor liberado, acompanhado pela produção, e o repórter leva as perguntas de quem ficou de fora.'],
    ];
    const cw = (CW - 0.5) / 3, cy = 2.3, ch = 3.65;
    for (let i = 0; i < 3; i++) {
      const [img, c, lab, t, d] = ms[i], x = M + i * (cw + 0.25);
      card(s, x, cy, cw, ch, WHITE, { shadow: true });
      s.addImage({ data: await roundedImg(A(img), cw - 0.3, 1.4, 0.1), x: x + 0.15, y: cy + 0.15, w: cw - 0.3, h: 1.4 });
      T(s, lab, { x: x + 0.3, y: cy + 1.7, w: cw - 0.6, h: 0.25, fontSize: 8, bold: true, color: c, charSpacing: 1 });
      T(s, t, { x: x + 0.3, y: cy + 1.97, w: cw - 0.6, h: 0.4, fontSize: 15, bold: true, color: DARK });
      T(s, d, { x: x + 0.3, y: cy + 2.4, w: cw - 0.6, h: 1.2, fontSize: 9.8, color: INK, lineSpacingMultiple: 1.2 });
    }
    card(s, M, 6.1, CW, 0.52, MINT, { r: 0.1 });
    T(s, 'Seis missões de marca (duas rodadas por formato) e quatro janelas presenciais alimentam histórias e respostas para toda a central.', { x: M + 0.3, y: 6.1, w: CW - 0.6, h: 0.52, fontSize: 11, bold: true, color: DARK, valign: 'middle' });
    T(s, 'Vagas, artistas e locais dependem de agenda e inventário aprovado com Prefeitura, patrocinador e produções. Nenhuma compra, elogio ou publicação positiva é requisito para participar.', { x: M, y: 6.7, w: CW, h: 0.28, fontSize: 8, color: MUTED });
    notes(s, 'Programa proposto: seis missões distribuídas entre os três formatos, com duas rodadas por formato como configuração inicial. Quatro janelas de experiência: uma conversa com artista; duas oportunidades para duplas de fãs; uma visita aos bastidores. As missões recebem contribuições digitais, mas não garantem acesso presencial a todos. MISSÃO 1 (Sua pergunta no encontro): artista ou interlocutor confirmado, tema, prazo e condições anunciados; curadoria com critérios publicados (pertinência, originalidade, utilidade); suplentes confirmados; crédito ao patrocinador em convite, abertura e conteúdos derivados; sem acesso disponível, só lançar formato digital após pactuar a substituição. MISSÃO 2 (Leve quem te trouxe): relato próprio com contato, disponibilidade e autorização; curadoria por vínculo, originalidade e diversidade; acompanhante, recepção, acessibilidade e despesas devem constar das condições e não estão pressupostos no fee. MISSÃO 3 (Por dentro da festa): visita em local autorizado e fora de operação, com produtor responsável, roteiro, capacidade e segurança definidos; não é acesso livre a trio em circulação. Mecânica final e benefícios dependem de validação do regulamento antes do lançamento. Imagens conceituais.');
  }

  // ===== 10 JORNADA DA MARCA =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: MINT };
    chrome(s, { tag: 'A MARCA AO LONGO DA EXPERIÊNCIA', color: DARK, n });
    title(s, 'A marca aparece pelo que faz acontecer.', { color: DARK, fontSize: 32, h: 0.9 });
    const steps = [
      ['O convite', 'A experiência e quem a viabiliza aparecem juntos desde a primeira chamada.'],
      ['A participação', 'O fã contribui com uma pergunta ou história ligada ao que deseja viver.'],
      ['O encontro', 'A contribuição do patrocinador é reconhecida na recepção e no registro.'],
      ['A história', 'O relato preserva a voz do fã. A marca recebe o crédito pelo que proporcionou.'],
      ['O próximo contato', 'Com autorização, a central volta a convidar conforme o interesse demonstrado.'],
    ];
    const cw = (CW - 4 * 0.16) / 5, ly = 2.35, d = 0.6;
    s.addShape(pres.shapes.LINE, { x: M + d / 2, y: ly + d / 2, w: 4 * (cw + 0.16), h: 0, line: { color: DARK, width: 1.5, dashType: 'dash' } });
    for (let i = 0; i < 5; i++) {
      const x = M + i * (cw + 0.16);
      circle(s, x, ly, d, DARK);
      T(s, String(i + 1).padStart(2, '0'), { x, y: ly, w: d, h: d, fontSize: 12, bold: true, color: WHITE, align: 'center', valign: 'middle' });
      T(s, steps[i][0], { x, y: ly + 0.8, w: cw, h: 0.35, fontSize: 13, bold: true, color: DARK });
      T(s, steps[i][1], { x, y: ly + 1.18, w: cw - 0.1, h: 1.1, fontSize: 10, color: DARK, lineSpacingMultiple: 1.2 });
    }
    card(s, M, 4.85, CW, 1.75, DARK, { r: 0.16 });
    T(s, 'Cada experiência precisa chegar além de quem estava lá.', { x: M + 0.4, y: 5.05, w: 5.6, h: 0.65, fontSize: 15, bold: true, color: WHITE, lineSpacingMultiple: 1.1 });
    T(s, 'Central, fã-clubes, artistas e patrocinador recebem versões para seus canais. Relatos dos participantes e material para a assessoria ampliam a repercussão.', { x: M + 0.4, y: 5.72, w: 5.6, h: 0.8, fontSize: 10, color: LAV, lineSpacingMultiple: 1.2 });
    T(s, 'O QUE A MARCA LEVA PARA SEUS CANAIS', { x: M + 6.5, y: 5.05, w: 5.3, h: 0.25, fontSize: 7.5, bold: true, color: MINT, charSpacing: 1.5 });
    const pills = ['Convites em colaboração', 'Relatos dos participantes', 'Registros das experiências'];
    pills.forEach((p, i) => {
      const py = 5.4 + i * 0.4;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 6.5, y: py, w: 3.4, h: 0.32, fill: { color: VIOLET }, line: { color: VIOLET, width: 0 }, rectRadius: 0.16 });
      T(s, p, { x: M + 6.5, y: py, w: 3.4, h: 0.32, fontSize: 9.5, bold: true, color: WHITE, align: 'center', valign: 'middle' });
    });
    T(s, 'Colaborações e uso de imagem dependem de acordo. Distribuição por parceiros e cobertura de imprensa não são garantidas. Participações incentivadas e publicações comerciais serão identificadas.', { x: M, y: 6.7, w: CW, h: 0.28, fontSize: 8, color: DARK });
    notes(s, 'Plano de reconhecimento da marca em cinco momentos: viabilizadora no convite, nas condições da experiência, na recepção e na devolutiva. Não exigir elogio nem sugerir que relatos patrocinados são orgânicos; a história do participante é usada só com autorização adequada. Repercussão: chamadas conjuntas, apresentação dos participantes e registros autorizados para a central e para os canais acordados dos parceiros; kits com versões e legendas, administradores preservam autonomia de publicação. Assessoria adicional, mídia paga, publicação de artistas e veiculação em imprensa não estão incluídas nem garantidas. Separar alcance, menções e contribuições por canal, sem somar públicos como se fossem únicos.');
  }

  // ===== 11 MENSURAÇÃO =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'COMO COMPROVAR RESULTADO', color: CORAL, n });
    title(s, 'Como saber se a marca ganhou um lugar nessa história.');
    const ms = [
      [Fi.FiUserPlus, VIOLET, 'Participação', 'Inscrições e contribuições válidas', 'Quantas pessoas se envolveram e de onde vieram?'],
      [Fi.FiMessageSquare, MINT, 'Conversa', 'Autores únicos e menções à marca', 'O que foi espontâneo e o que veio de um incentivo?'],
      [Fi.FiBookmark, CORAL, 'Lembrança', 'Reconhecimento do patrocinador', 'O fã sabe quem tornou a experiência possível?'],
      [Fi.FiSmile, VIOLET, 'Afinidade', 'Percepção antes e depois da ação', 'Como os participantes descrevem a marca?'],
      [Fi.FiRepeat, MINT, 'Continuidade', 'Retorno e contato autorizado', 'Quem quer participar de novo e continuar a relação?'],
    ];
    const cw = (CW - 4 * 0.2) / 5, cy = 2.3, ch = 3.2;
    for (let i = 0; i < 5; i++) {
      const [I, c, name, metric, q] = ms[i], x = M + i * (cw + 0.2);
      card(s, x, cy, cw, ch, WHITE, { shadow: true });
      await iconCircle(s, x + 0.25, cy + 0.3, 0.6, c, I);
      T(s, name, { x: x + 0.25, y: cy + 1.1, w: cw - 0.5, h: 0.35, fontSize: 13.5, bold: true, color: c });
      T(s, metric, { x: x + 0.25, y: cy + 1.5, w: cw - 0.5, h: 0.7, fontSize: 10.5, bold: true, color: DARK, lineSpacingMultiple: 1.2 });
      T(s, q, { x: x + 0.25, y: cy + 2.2, w: cw - 0.5, h: 0.9, fontSize: 9.5, color: MUTED, lineSpacingMultiple: 1.2 });
    }
    card(s, M, 5.75, CW, 0.85, VIOLET_T, { r: 0.12 });
    T(s, [
      { text: 'Painel semanal durante a execução e diário na cobertura. ', options: { bold: true } },
      { text: 'Relatório final com definições, denominadores e resultados, sem converter comentários em afeto nem alcance em vendas.' },
    ], { x: M + 0.3, y: 5.75, w: CW - 0.6, h: 0.85, fontSize: 11, color: DARK, valign: 'middle', lineSpacingMultiple: 1.2 });
    notes(s, 'Participação: cadastros e contribuições elegíveis, deduplicados por contato, origem por link identificado. Conversa: autores únicos, menções ao patrocinador e contexto; relatos espontâneos codificados separadamente de posts contratados ou incentivados. Lembrança: pergunta sem sugestão de nome (quem tornou a experiência possível?) seguida de pergunta assistida. Afinidade: pesquisa voluntária antes e depois, preferencialmente com os mesmos respondentes; publicar amostra, taxa de resposta e vieses. Comparações descritivas não demonstram causalidade. Continuidade: participação em duas datas distintas em 30 dias e opt-in para novos contatos. Metas de audiência e repercussão serão acordadas após diagnóstico, inventário de acessos, adesão de parceiros e eventual mídia. Pesquisa independente com grupo de controle exige projeto específico, não incluído. Referências Kantar/IPA orientam separar comportamento e construção de marca.');
  }

  // ===== 12 ESCOPO =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'ESCOPO PROPOSTO · DEZEMBRO A FEVEREIRO', color: VIOLET, n });
    title(s, 'A operação que dá vida à central de fãs.');
    const nums = [
      ['6', VIOLET, 'missões de marca', 'Três formatos com convite, participação, curadoria e devolutiva.'],
      ['4', MINT, 'janelas de experiência', 'Coordenação de agenda, seleção, recepção e acompanhamento.'],
      ['7', CORAL, 'diárias em campo', 'Produção e registro das experiências e da festa com a comunidade.'],
      ['1', DARK, 'central de fãs', 'Identidade, cadastro, relacionamento e dados em uma operação integrada.'],
    ];
    const cw = (CW - 3 * 0.25) / 4;
    for (let i = 0; i < 4; i++) {
      const [num, c, lab, d] = nums[i], x = M + i * (cw + 0.25), y = 2.25;
      card(s, x, y, cw, 1.85, WHITE, { shadow: true });
      T(s, num, { x: x + 0.3, y: y + 0.15, w: 1.0, h: 0.85, fontSize: 40, bold: true, color: c, valign: 'middle' });
      T(s, lab, { x: x + 1.2, y: y + 0.25, w: cw - 1.4, h: 0.65, fontSize: 12.5, bold: true, color: DARK, valign: 'middle', lineSpacingMultiple: 1.1 });
      T(s, d, { x: x + 0.3, y: y + 1.05, w: cw - 0.6, h: 0.7, fontSize: 9.5, color: MUTED, lineSpacingMultiple: 1.2 });
    }
    const roles = [
      ['Estratégia e comunidades', 'Direção do projeto, criação das ações e articulação com comunidades. A marca aprova objetivos, oportunidades e sua forma de participação.'],
      ['Produção e experiências', 'Inscrições, curadoria, confirmação e acompanhamento dos fãs. Captação, edição e materiais para os canais da central e dos parceiros.'],
      ['Gestão e mensuração', 'Cadastro, painel, avaliação das ações e relatório final. Reuniões semanais e acompanhamento diário durante a cobertura.'],
    ];
    const ry = 4.4, rw = 8.3, colw = (rw - 0.4) / 3;
    T(s, 'A FANDOM BRASIL CUIDA DO CONVITE ATÉ A ENTREGA', { x: M, y: ry, w: rw, h: 0.25, fontSize: 8, bold: true, color: VIOLET, charSpacing: 1.5 });
    roles.forEach(([t, d], i) => {
      const x = M + i * (colw + 0.2);
      T(s, t, { x, y: ry + 0.35, w: colw, h: 0.3, fontSize: 11.5, bold: true, color: DARK });
      T(s, d, { x, y: ry + 0.68, w: colw, h: 1.5, fontSize: 9.5, color: INK, lineSpacingMultiple: 1.2 });
    });
    const dx = M + rw + 0.35, dw = W - M - dx;
    card(s, dx, ry, dw, 2.2, DARK, { r: 0.14 });
    T(s, 'CONTEÚDO DE APOIO', { x: dx + 0.3, y: ry + 0.2, w: dw - 0.6, h: 0.25, fontSize: 7.5, bold: true, color: MINT, charSpacing: 1.5 });
    T(s, '60', { x: dx + 0.3, y: ry + 0.5, w: 1.0, h: 0.6, fontSize: 28, bold: true, color: WHITE, valign: 'middle' });
    T(s, 'publicações: 24 vídeos, 18 carrosséis e 18 peças estáticas', { x: dx + 1.3, y: ry + 0.5, w: dw - 1.6, h: 0.6, fontSize: 9.5, color: LAV, valign: 'middle', lineSpacingMultiple: 1.15 });
    T(s, '90', { x: dx + 0.3, y: ry + 1.3, w: 1.0, h: 0.6, fontSize: 28, bold: true, color: WHITE, valign: 'middle' });
    T(s, 'sequências de stories, com até cinco telas cada', { x: dx + 1.3, y: ry + 1.3, w: dw - 1.6, h: 0.6, fontSize: 9.5, color: LAV, valign: 'middle', lineSpacingMultiple: 1.15 });
    T(s, 'Entregas de dezembro a fevereiro. Vagas, artistas e locais das experiências serão definidos com a organização. Nenhum volume de audiência é garantido.', { x: M, y: 6.72, w: CW, h: 0.25, fontSize: 8, color: MUTED });
    notes(s, 'Oferta de escopo: seis missões de marca (três formatos, duas rodadas iniciais por formato); coordenação de quatro janelas de experiência; sete diárias de produção e cobertura em campo; uma central de fãs com identidade, cadastro e relacionamento. Vagas, artistas, local e inventário precisam ser contratados ou cedidos por parceiros. Papéis previstos: direção e planejamento; criação, redação e design; relacionamento com administradores de comunidades; produção, moderação, captação e edição; coordenação de inscrições e experiências; dados e relatório. Não significa dedicação exclusiva de todos os profissionais. Conteúdo: 60 publicações de feed (24 vídeos curtos, 18 carrosséis, 18 estáticos) e 90 sequências de stories com até 5 telas; uma adaptação de formato não conta como nova peça; o vídeo de case compõe os 24 vídeos; pacotes das missões fazem parte desses totais. Aprovação semanal; no evento, ponto focal e janela de resposta definidos antes de cada turno. Canal de serviço remete a informações oficiais e não substitui atendimento público.');
  }

  // ===== 13 CRONOGRAMA =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: DARK };
    chrome(s, { tag: 'OUTUBRO DE 2026 A FEVEREIRO DE 2027', color: MINT, n, dark: true });
    title(s, 'Começar em outubro para chegar junto no Carnaval.', { color: WHITE });
    const months = [
      ['OUT', VIOLET, 'Escolher', 'Ouvir comunidades.\nEscolher objetivos e experiências.'],
      ['NOV', VIOLET, 'Combinar', 'Acordar acessos.\nPreparar a central e o cadastro.\nArticular convites.'],
      ['DEZ', MINT, 'Convidar', 'Abrir a central.\nLançar missões.\nApresentar o patrocinador.'],
      ['JAN', MINT, 'Aproximar', 'Ampliar convites.\nSelecionar fãs.\nPreparar as experiências.'],
      ['FEV', MINT, 'Realizar', 'Operar os encontros.\nDar retorno à comunidade.\nApresentar os resultados.'],
    ];
    const cw = (CW - 4 * 0.16) / 5, ly = 2.35, d = 0.7;
    s.addShape(pres.shapes.LINE, { x: M + d / 2, y: ly + d / 2, w: 4 * (cw + 0.16), h: 0, line: { color: LAV, width: 1.25, dashType: 'dash' } });
    for (let i = 0; i < 5; i++) {
      const [mo, c, verb, txt] = months[i], x = M + i * (cw + 0.16);
      circle(s, x, ly, d, c);
      T(s, mo, { x, y: ly, w: d, h: d, fontSize: 10.5, bold: true, color: c === VIOLET ? WHITE : DARK, align: 'center', valign: 'middle' });
      T(s, verb, { x, y: ly + 0.95, w: cw, h: 0.4, fontSize: 17, bold: true, color: WHITE });
      T(s, txt, { x, y: ly + 1.4, w: cw - 0.1, h: 1.5, fontSize: 10.5, color: LAV, lineSpacingMultiple: 1.3 });
    }
    const y2 = 5.55;
    card(s, M, y2, 2 * cw + 0.16, 0.55, VIOLET, { r: 0.1 });
    T(s, '2 MESES DE PLANEJAMENTO', { x: M, y: y2, w: 2 * cw + 0.16, h: 0.55, fontSize: 9.5, bold: true, color: WHITE, align: 'center', valign: 'middle', charSpacing: 1 });
    card(s, M + 2 * (cw + 0.16), y2, 3 * cw + 0.32, 0.55, MINT, { r: 0.1 });
    T(s, '3 MESES DE EXECUÇÃO', { x: M + 2 * (cw + 0.16), y: y2, w: 3 * cw + 0.32, h: 0.55, fontSize: 9.5, bold: true, color: DARK, align: 'center', valign: 'middle', charSpacing: 1 });
    T(s, 'Cronograma conforme briefing. As datas das quatro experiências e das sete diárias seguem a programação oficial e o inventário pactuado. O encerramento em fevereiro inclui a transferência organizada dos canais e ativos.', { x: M, y: 6.35, w: CW, h: 0.5, fontSize: 9, color: LAV, lineSpacingMultiple: 1.2 });
    notes(s, 'Cronograma conforme briefing, cinco meses: outubro e novembro de 2026, planejamento; dezembro de 2026, janeiro e fevereiro de 2027, execução. O início antecipado permite definir regras, direitos e acessos antes de abrir inscrições. Consolidar resultados, materiais e transferência de canais até o fim de fevereiro. Eventual operação depois disso requer contratação específica.');
  }

  // ===== 14 O QUE CADA UM LEVA =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: BG };
    chrome(s, { tag: 'A PROPOSTA PARA PREFEITURA E PATROCINADORES', color: CORAL, n });
    title(s, 'Uma presença que se constrói com os fãs.');
    const bx = M, by = 2.25, bw = 3.2, bh = 4.35;
    card(s, bx, by, bw, bh, CORAL, { r: 0.16 });
    s.addImage({ data: await roundedImg(A('pulseira.jpg'), bw - 0.4, bw - 0.4, 0.12), x: bx + 0.2, y: by + 0.2, w: bw - 0.4, h: bw - 0.4 });
    T(s, 'Presença compatível com as categorias e os contratos existentes do Carnaval. Sem exclusividade ou naming rights do evento nesta proposta.', { x: bx + 0.25, y: by + bw, w: bw - 0.5, h: bh - bw - 0.15, fontSize: 9.5, color: WHITE, lineSpacingMultiple: 1.2 });
    const items = [
      [Fi.FiTag, VIOLET, 'Para o patrocinador', 'Assinar a central ou um formato de experiência, com presença combinada no convite, no encontro e na devolutiva. Conteúdos com direitos autorizados e relatório de participação e percepção.'],
      [Fi.FiMapPin, MINT, 'Para a Prefeitura', 'Aproximar público e organização, dar visibilidade à cultura local e ouvir o que a experiência dos fãs pode melhorar na festa.'],
      [Fi.FiLink, CORAL, 'Para a relação com o fã', 'Preferências e histórico de participação guardados para novos convites autorizados. A afinidade cresce a cada boa entrega.'],
      [Fi.FiCalendar, DARK, 'Para a próxima edição', 'Base organizada, histórias com uso autorizado e aprendizados sobre quais experiências mobilizam cada comunidade, transferidos ao final do projeto.'],
    ];
    const gx = bx + bw + 0.3, gw = (W - M - gx - 0.25) / 2, gh = (bh - 0.25) / 2;
    for (let i = 0; i < 4; i++) {
      const [I, c, t, d] = items[i], x = gx + (i % 2) * (gw + 0.25), y = by + Math.floor(i / 2) * (gh + 0.25);
      card(s, x, y, gw, gh, WHITE, { shadow: true });
      await iconCircle(s, x + 0.25, y + 0.25, 0.5, c, I);
      T(s, t, { x: x + 0.9, y: y + 0.27, w: gw - 1.1, h: 0.45, fontSize: 13, bold: true, color: DARK, valign: 'middle' });
      T(s, d, { x: x + 0.25, y: y + 0.92, w: gw - 0.5, h: 1.05, fontSize: 9.8, color: INK, lineSpacingMultiple: 1.2 });
    }
    T(s, 'Mailing é contato autorizado, não lista transferida automaticamente: finalidades e eventual relacionamento individual com o patrocinador exigem acordo e permissão adequados.', { x: M, y: 6.72, w: CW, h: 0.25, fontSize: 8, color: MUTED });
    notes(s, 'Desenho comercial proposto: possibilidade de uma marca apresentadora da central e de parceiros associados a formatos de experiência, respeitando categorias e direitos existentes do Carnaval. Não se concede exclusividade ou naming rights do evento nesta proposta. Exemplo de escopo de marca apresentadora a pactuar: crédito no lançamento e na bio, identificação em seis chamadas de missão, presença nas quatro janelas acordadas e crédito nas devolutivas correspondentes. Marcas recebem conteúdos com direitos autorizados e relatório agregado de participação e percepção. Ambev é potencial parceira institucional de um projeto cultural; não se propõem produtos, consumo ou venda de bebidas. Encerramento em fevereiro inclui transferência organizada dos ativos e recomendações; operação posterior não está incluída. Referência: IPA Effworks.');
  }

  // ===== 15 INVESTIMENTO =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: CORAL };
    chrome(s, { tag: 'INVESTIMENTO · PROJETO DE CINCO MESES', color: WHITE, n, dark: true });
    T(s, 'R$ 512.000', { x: M, y: 0.95, w: 9, h: 1.3, fontSize: 64, bold: true, color: WHITE, valign: 'middle' });
    T(s, 'Outubro de 2026 a fevereiro de 2027  ·  operação por cinco meses', { x: M, y: 2.25, w: 10, h: 0.4, fontSize: 14, bold: true, color: WHITE });
    const cw = (CW - 0.3) / 2, cy = 3.0, ch = 2.7;
    card(s, M, cy, cw, ch, WHITE, { r: 0.16 });
    T(s, 'O QUE O INVESTIMENTO REMUNERA', { x: M + 0.35, y: cy + 0.3, w: cw - 0.7, h: 0.25, fontSize: 8, bold: true, color: CORAL, charSpacing: 1.5 });
    const inc = ['Estratégia e criação', 'Implantação da central Fãs de Salvador', 'Seis missões de marca e coordenação de quatro experiências', 'Conteúdo, comunidade e sete diárias em campo', 'Mensuração, painel e relatório final'];
    T(s, inc.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, breakLine: i < inc.length - 1, paraSpaceAfter: 7 } })), { x: M + 0.35, y: cy + 0.65, w: cw - 0.7, h: ch - 0.85, fontSize: 12, color: INK, lineSpacingMultiple: 1.15 });
    const x2 = M + cw + 0.3;
    card(s, x2, cy, cw, ch, DARK, { r: 0.16 });
    T(s, 'CONTRATADO À PARTE, COM OS PARCEIROS', { x: x2 + 0.35, y: cy + 0.3, w: cw - 0.7, h: 0.25, fontSize: 8, bold: true, color: MINT, charSpacing: 1.5 });
    const exc = ['Mídia', 'Cachês e direitos de artistas', 'Ingressos e hospitalidade', 'Estruturas físicas', 'Brindes, prêmios e integrações especiais'];
    T(s, exc.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, breakLine: i < exc.length - 1, paraSpaceAfter: 7 } })), { x: x2 + 0.35, y: cy + 0.65, w: cw - 0.7, h: ch - 0.85, fontSize: 12, color: WHITE, lineSpacingMultiple: 1.15 });
    T(s, 'O investimento remunera a operação descrita e não compra cota de patrocínio nem garante direitos do evento ou dos artistas. Direitos de patrocínio e recursos para viabilizar os acessos serão acordados com os parceiros. Tributos, forma de pagamento e condições contratuais serão formalizados na proposta financeira.', { x: M, y: 5.95, w: CW, h: 0.6, fontSize: 9.5, color: WHITE, lineSpacingMultiple: 1.25 });
    notes(s, 'R$ 512.000,00 é o valor total de cinco meses fornecido no briefing. Escopo e composição da operação estão descritos nos slides 12 e 13. A verba não compra cota de patrocínio nem garante direitos do evento ou dos artistas. Recursos externos (mídia, cachês, ingressos, estruturas, hospitalidade, prêmios e integrações especiais) dependem de cessão de parceiros ou orçamento complementar aprovado. As diárias previstas remuneram produção e cobertura; despesas de deslocamento e hospedagem devem ser consolidadas na proposta financeira. Não foram inventados percentuais, descontos ou parcelas.');
  }

  // ===== 16 FECHAMENTO =====
  {
    const s = pres.addSlide(); n++;
    s.background = { color: DARK };
    chrome(s, { tag: 'FÃS DE SALVADOR · 2027', color: MINT, n, dark: true });
    T(s, 'Ser lembrada pelo Carnaval que ajudou um fã a viver.', { x: M, y: 1.0, w: 6.7, h: 2.3, fontSize: 36, bold: true, color: WHITE, lineSpacingMultiple: 1.02 });
    T(s, 'É esse o convite às marcas para 2027.', { x: M, y: 3.35, w: 6.7, h: 0.5, fontSize: 18, bold: true, color: MINT });
    s.addImage({ data: await roundedImg(A('noite-multidao.jpg'), 5.13, 3.15, 0.18), x: W - M - 5.13, y: 0.95, w: 5.13, h: 3.15 });
    T(s, 'PARA COMEÇAR EM OUTUBRO, PRECISAMOS ALINHAR', { x: M, y: 4.4, w: CW, h: 0.25, fontSize: 8, bold: true, color: MINT, charSpacing: 1.5 });
    const ag = [
      ['Prefeitura', 'Endosso da central, interlocução com a organização e definição dos direitos oferecidos aos parceiros.'],
      ['Patrocinador', 'Objetivo de marca, formato de participação e recursos para as experiências.'],
      ['Artistas e produções', 'Agenda, vagas, local, acessibilidade e autorizações combinados antes de cada anúncio.'],
      ['Fandom Brasil', 'Plano de trabalho, regras, operação, comprovação de entregas e transferência dos ativos.'],
    ];
    const cw = (CW - 3 * 0.2) / 4;
    ag.forEach(([t, d], i) => {
      const x = M + i * (cw + 0.2), y = 4.75;
      card(s, x, y, cw, 1.5, DARK2, { r: 0.12 });
      T(s, t, { x: x + 0.22, y: y + 0.18, w: cw - 0.44, h: 0.3, fontSize: 11, bold: true, color: MINT });
      T(s, d, { x: x + 0.22, y: y + 0.5, w: cw - 0.44, h: 0.95, fontSize: 9, color: WHITE, lineSpacingMultiple: 1.2 });
    });
    await wordmark(s, M, 6.45, WHITE, MINT, 18);
    notes(s, 'Fechamento da proposta comercial: a posição desejada para o patrocinador é ser reconhecido por uma experiência valiosa que ajudou a realizar. É uma ambição de relacionamento a ser verificada por participação, lembrança e percepção, não um resultado garantido. Próximo passo: pactuar endosso, participação do patrocinador e inventário para início do planejamento em outubro de 2026. Antes de divulgação pública, Prefeitura, patrocinador e equipes confirmam endosso, categorias, titularidade dos canais, agenda, vagas, acessibilidade, termos de participação e direitos de uso. A central não anuncia acesso ainda não pactuado; indisponibilidade de artista ou local terá alternativa acordada previamente.\n\nREFERÊNCIAS DA PROPOSTA (consulta em 8 de setembro de 2026):\n- salvadordabahia.com/salvador-hoje/carnaval-2026-e-apontado-como-o-melhor-de-todos-os-tempos-apos-recorde-de-publico/\n- comunicacao.salvador.ba.gov.br (balanço do prefeito Bruno Reis sobre o Carnaval 2026)\n- salvadordabahia.com/eventos/carnaval-de-salvador-2026-agenda-completa/\n- anitta.com.br/centraldefas/ · instagram.com/qgdaanitta · x.com/QGdaAnitta/status/783005179436302336\n- ivetesangalo.com/central-de-fas/ · instagram.com/centraldefasis · instagram.com/p/DUVrYI3gKJs/\n- leosantana.com.vc/contato/club-do-gigante-central-de-fas/ · facebook.com/clubdogigante · bahianoticias.com.br/holofote/noticia/81881\n- instagram.com/universoalok · instagram.com/p/DZviU2aGjwH/\n- Fandom_Brasil_Apresentacao_2.0.pdf (páginas 8–9 e 12–15); Fandom_Boiler_Retomada; 2º Relatório de Conteúdo Antonio Napole\n- effie.org (review entry guidelines) · kantar.com (digital ads which evoke strong emotions) · ipa.co.uk/initiatives/effworks · memorando de David Ogilvy sobre escrita clara (1982)\nFotografias e mockup são conceitos originais, não provas de encontros reais. Não há comprovação de pioneirismo mundial.');
  }

  await pres.writeFile({ fileName: OUT });
  console.log('gravado', OUT, 'slides:', n);
})().catch((e) => { console.error(e); process.exit(1); });
