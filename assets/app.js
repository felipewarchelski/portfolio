{
/* ============================================================
   Portfólio — tudo que aparece no site vem de:
   content/site.json        → seus dados, sobre, processo, contato (em português)
   content/projetos.json    → a lista de projetos e os blocos de cada um
   content/i18n/en.json     → traduções em inglês  (só o que muda)
   content/i18n/es.json     → traduções em espanhol
   Você não precisa mexer neste arquivo para adicionar projetos.
   ============================================================ */

const app = document.getElementById('app');

/* ---------- Idiomas ---------- */
const LANGS = ['pt', 'en', 'es'];
const UI = {
  pt: { abrirEm: 'Abrir no', emCartaz: 'Em destaque', verProjeto: 'Ver o filme e o processo', posterPh: 'Pôster ou loop vertical', selecionados: 'Projetos selecionados', mensagem: 'Mande uma mensagem', contatoTxt: 'Para orçamentos, parcerias ou para conversar sobre uma ideia.', base: 'Base', horario: 'Horário local', atendo: 'Atendo', projetos: 'Projetos', sobre: 'Sobre', contato: 'Contato', todos: '← Todos os projetos', todosCurto: 'Todos os projetos',
    cliente: 'Cliente', categoria: 'Categoria', data: 'Data', local: 'Local', fiz: 'O que eu fiz', assista: 'Assista',
    proximo: 'Próximo projeto →', querUm: 'Quer um projeto assim?', processo: 'Processo', etapas: 'etapas',
    historia: 'A história em frames', cenas: 'cenas', cena: 'Cena', bastidores: 'Bastidores', fotos: 'fotos',
    comoTrabalho: 'Como eu trabalho', briefing: 'Do briefing à entrega', juntos: 'Vamos fazer algo juntos', topo: 'Voltar ao topo ↑',
    fechar: 'Fechar ✕', frame: 'Frame', foto: 'Foto', imagem: 'Imagem', suaFoto: 'Sua foto', erro: 'Não consegui carregar o conteúdo.',
    videoPh: 'Vídeo completo — cole aqui o link do YouTube ou Vimeo', html: 'pt-BR' },
  en: { abrirEm: 'Open on', emCartaz: 'Featured', verProjeto: 'Watch the film and the process', posterPh: 'Vertical poster or loop', selecionados: 'Selected work', mensagem: 'Send a message', contatoTxt: 'For quotes, collaborations or just to talk about an idea.', base: 'Based in', horario: 'Local time', atendo: 'Available for', projetos: 'Projects', sobre: 'About', contato: 'Contact', todos: '← All projects', todosCurto: 'All projects',
    cliente: 'Client', categoria: 'Category', data: 'Date', local: 'Location', fiz: 'What I did', assista: 'Watch',
    proximo: 'Next project →', querUm: 'Want a project like this?', processo: 'Process', etapas: 'steps',
    historia: 'The story in frames', cenas: 'scenes', cena: 'Scene', bastidores: 'Behind the scenes', fotos: 'photos',
    comoTrabalho: 'How I work', briefing: 'From brief to delivery', juntos: "Let's make something together", topo: 'Back to top ↑',
    fechar: 'Close ✕', frame: 'Frame', foto: 'Photo', imagem: 'Image', suaFoto: 'Your photo', erro: "Couldn't load the content.",
    videoPh: 'Full video — paste the YouTube or Vimeo link here', html: 'en' },
  es: { abrirEm: 'Abrir en', emCartaz: 'Destacado', verProjeto: 'Ver la película y el proceso', posterPh: 'Póster o loop vertical', selecionados: 'Proyectos seleccionados', mensagem: 'Envía un mensaje', contatoTxt: 'Para presupuestos, colaboraciones o para conversar sobre una idea.', base: 'Base', horario: 'Hora local', atendo: 'Trabajo en', projetos: 'Proyectos', sobre: 'Sobre mí', contato: 'Contacto', todos: '← Todos los proyectos', todosCurto: 'Todos los proyectos',
    cliente: 'Cliente', categoria: 'Categoría', data: 'Fecha', local: 'Lugar', fiz: 'Qué hice', assista: 'Mira',
    proximo: 'Siguiente proyecto →', querUm: '¿Quieres un proyecto así?', processo: 'Proceso', etapas: 'etapas',
    historia: 'La historia en frames', cenas: 'escenas', cena: 'Escena', bastidores: 'Detrás de cámaras', fotos: 'fotos',
    comoTrabalho: 'Cómo trabajo', briefing: 'Del brief a la entrega', juntos: 'Hagamos algo juntos', topo: 'Volver arriba ↑',
    fechar: 'Cerrar ✕', frame: 'Frame', foto: 'Foto', imagem: 'Imagen', suaFoto: 'Tu foto', erro: 'No pude cargar el contenido.',
    videoPh: 'Video completo — pega aquí el enlace de YouTube o Vimeo', html: 'es' },
};
let LANG = 'pt';
try { LANG = localStorage.getItem('lang') || ''; } catch (e) { LANG = ''; }
if (!LANGS.includes(LANG)) {
  const nav = (navigator.languages || [navigator.language || 'pt']).map(l => l.slice(0, 2).toLowerCase());
  LANG = nav.find(l => LANGS.includes(l)) || 'en';
}
const T = k => UI[LANG][k] ?? UI.pt[k];

/* junta o conteúdo em português com a tradução (o que não foi traduzido fica em português) */
function merge(a, b) {
  if (b == null || b === '') return a;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => merge(x, b[i]));
  if (a && typeof a === 'object' && typeof b === 'object' && !Array.isArray(b)) {
    const o = { ...a };
    for (const k in b) o[k] = merge(a[k], b[k]);
    return o;
  }
  return b;
}
/* Dois "universos" no mesmo site:
   main   → o portfólio (content/)
   social → página de YouTube e redes (content/social/), só acessível pelo link #social
   Nada no portfólio aponta para a página social, e ela não aponta de volta. */
const MODOS = { main: { dir: 'content/' }, social: { dir: 'content/social/' } };
let MODO = 'main', SITE = {}, PROJ = [];
const DADOS = {};
const getJSON = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
async function carregarModo(m) {
  if (!DADOS[m]) {
    const d = MODOS[m].dir;
    const [s, p] = await Promise.all([getJSON(d + 'site.json'), getJSON(d + 'projetos.json')]);
    if (!s || !p) throw new Error('conteúdo de ' + d);
    DADOS[m] = { site: s, proj: p, tr: { pt: {} } };
  }
}
async function carregarIdioma(l) {
  const D = DADOS[MODO];
  if (!D.tr[l]) D.tr[l] = (await getJSON(`${MODOS[MODO].dir}i18n/${l}.json`)) || {};
  const tr = D.tr[l];
  SITE = merge(D.site, tr.site);
  PROJ = D.proj.map(p => merge(p, (tr.projetos || {})[p.slug]));
  document.documentElement.lang = T('html');
}
/* link interno respeitando o universo atual */
const H = k => '#' + (MODO === 'social' ? (k === 'projetos' || !k ? 'social' : 'social-' + k) : k);
const lerHash = () => {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'social' || h.startsWith('social-')) return { modo: 'social', chave: h === 'social' ? '' : h.slice(7) };
  return { modo: 'main', chave: h };
};

/* ---------- Utilidades ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paras = t => String(t ?? '').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
const isVid = s => /\.(mp4|webm|mov)(\?|$)/i.test(s || '');
const pad = n => String(n).padStart(2, '0');
const legenda = t => t ? `<figcaption class="mono dim">${esc(t)}</figcaption>` : '';
const norm = x => typeof x === 'string' ? { src: x } : (x || {});
const AR = { horizontal: 16 / 9, vertical: 9 / 16, quadrado: 1, retrato: 4 / 5 };
const arOf = f => (f.w && f.h) ? f.w / f.h : (AR[f.formato] || 16 / 9);

/* Imagem: se veio do script (sem extensão), usa as 3 versões WebP; senão usa o arquivo como está */
function picture(f, alt) {
  const s = f.src;
  if (/\.\w{3,4}$/.test(s)) return `<img src="${esc(s)}" data-full="${esc(s)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const set = [800, 1600, 2560].map(w => `${esc(s)}-${w}.webp ${w}w`).join(', ');
  return `<img src="${esc(s)}-800.webp" srcset="${set}" sizes="(max-width:700px) 100vw, 50vw" data-full="${esc(s)}-2560.webp" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

/* Mídia: loop de vídeo (carrega só perto da tela), imagem com prévia borrada, ou placeholder */
function media(x, cor, label, k = 0, alt = '') {
  const f = norm(x);
  if (isVid(f.src)) return `<div class="media"><video data-src="${esc(f.src)}" ${f.poster ? `poster="${esc(f.poster)}"` : ''} muted loop playsinline preload="none" data-auto></video></div>`;
  if (f.src) return `<div class="media ${f.lqip ? 'lq' : ''}" ${f.lqip ? `style="--lq:url('${esc(f.lqip)}')"` : ''}>${picture(f, alt || f.legenda || '')}</div>`;
  const px = (k * 37) % 70 + 15, py = (k * 53) % 60 + 15;
  return `<div class="media"><div class="ph" style="--c:${esc(f.cor || cor || '#444')};--x:${px}%;--y:${py}%" data-label="${esc(label || '')}"></div></div>`;
}
const capaDe = p => p.loop ? { src: p.loop, poster: p.poster } : p.capa;

/* Player do vídeo principal: YouTube, Vimeo ou .mp4.
   YouTube e Vimeo começam como uma capa com botão de play (carrega mais rápido)
   e só trocam pelo player de verdade no clique. */
function embedUrl(url) {
  let m;
  if ((m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/))) return { site: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&autoplay=1&playsinline=1` };
  if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { site: 'Vimeo', src: `https://player.vimeo.com/video/${m[1]}?title=0&byline=0&portrait=0&autoplay=1` };
  return null;
}
function player(url, poster) {
  if (!url) return '';
  const e = embedUrl(url);
  if (e) return `<button class="facade" data-embed="${esc(e.src)}" aria-label="Play">
      ${poster ? media(poster, '#111', '') : ''}<span class="play"></span></button>`;
  if (isVid(url)) {
    const ps = poster && norm(poster).src, psrc = ps && (/\.\w{3,4}$/.test(ps) ? ps : ps + '-1600.webp');
    return `<video src="${esc(url)}" controls playsinline preload="none" ${psrc ? `poster="${esc(psrc)}"` : ''}></video>`;
  }
  return '';
}
const linkExterno = url => { const e = url && embedUrl(url); return e ? `<a href="${esc(url)}" target="_blank" rel="noopener">${T('abrirEm')} ${e.site} ↗</a>` : ''; };

/* Grade que se adapta: qualquer quantidade de imagens, qualquer formato */
function grade(imgs, p, h, labelFn, k0 = 0) {
  return `<div class="just" data-h="${h}">${imgs.map((x, j) => {
    const f = norm(x);
    return `<figure data-ar="${arOf(f).toFixed(4)}">${media(f, p.cor, f.src || f.legenda ? '' : labelFn(j), k0 + j)}${legenda(f.legenda)}</figure>`;
  }).join('')}</div>`;
}

/* ---------- Blocos da página de projeto ---------- */
const BLOCOS = {
  texto: (b) => `<section class="bloco b-texto reveal ${b.titulo ? '' : 'sem-titulo'}">
      ${b.titulo ? `<h2>${esc(b.titulo)}</h2>` : ''}<div class="corpo">${paras(b.texto)}</div></section>`,

  imagem: (b, p) => {
    const f = norm(b.src ? { ...b } : b);
    return `<figure class="bloco b-imagem reveal ${b.largura === 'cheia' ? 'cheia' : b.largura === 'media' ? 'media-w' : ''}" data-ar="${arOf(f)}">
      <div style="aspect-ratio:${arOf(f)}">${media(f, p.cor, b.legenda ? '' : T('imagem'), 2)}</div>${legenda(b.legenda)}</figure>`;
  },

  galeria: (b, p) => (b.imagens || []).length ? `<section class="bloco reveal">${grade(b.imagens, p, 380, () => T('imagem'), 3)}</section>` : '',

  video: (b) => {
    const pl = player(b.url);
    return pl ? `<section class="bloco b-video reveal"><div class="player">${pl}</div>${legenda(b.legenda)}</section>` : '';
  },

  destaque: (b) => `<section class="bloco reveal"><p class="destaque">${esc(b.texto)}</p></section>`,

  processo: (b) => `<section class="bloco reveal">
      <div class="sec-head"><span class="mono">${T('processo')}</span><span class="mono dim">${(b.etapas || []).length} ${T('etapas')}</span></div>
      <div class="passos">${(b.etapas || []).map((e, i) => `<div><span class="mono red">${pad(i + 1)}</span>
        <b>${esc(e.titulo)}</b><p>${esc(e.texto)}</p></div>`).join('')}</div></section>`,

  numeros: (b) => `<section class="bloco numeros reveal">${(b.itens || []).map(n =>
      `<div><b>${esc(n.valor)}</b><span class="mono dim">${esc(n.rotulo)}</span></div>`).join('')}</section>`,

  creditos: (b) => `<section class="bloco reveal"><div class="creditos">${(b.itens || []).map(c =>
      `<div><span class="mono dim">${esc(c.funcao)}</span>${esc(c.nome)}</div>`).join('')}</div></section>`,

  /* A história contada cena a cena: frames de um lado, texto do outro */
  historia: (b, p) => {
    const cenas = b.cenas || [];
    if (!cenas.length) return '';
    return `<section class="bloco historia">
      <div class="sec-head"><span class="mono">${esc(b.titulo || T('historia'))}</span><span class="mono dim">${b.contagem ?? `${cenas.length} ${T('cenas')}`}</span></div>
      ${b.texto ? `<div class="intro reveal">${paras(b.texto)}</div>` : ''}
      ${cenas.map((c, i) => `<div class="cena ${i % 2 ? 'inv' : ''} ${(c.frames || []).length ? '' : 'sem-frames'}">
          <div class="cena-txt reveal">
            <span class="mono red">${c.rotulo ? esc(c.rotulo) : `${T('cena')} ${pad(i + 1)}${c.tempo ? ' · ' + esc(c.tempo) : ''}`}</span>
            ${c.titulo ? `<h3>${esc(c.titulo)}</h3>` : ''}
            ${c.narracao ? `<p class="narracao">${esc(c.narracao)}</p>` : ''}
            <div class="corpo">${paras(c.texto)}</div>
          </div>
          ${(c.frames || []).length ? `<div class="cena-frames reveal">${grade(c.frames, p, 300, j => `${T('frame')} ${pad(i + 1)}.${j + 1}`, i * 4)}</div>` : ''}
        </div>`).join('')}
    </section>`;
  },

  /* Vários vídeos completos (episódios, versões): grade de players */
  videos: (b) => {
    const vs = b.itens || [];
    if (!vs.length) return '';
    return `<section class="bloco">
      ${b.titulo ? `<div class="sec-head"><span class="mono">${esc(b.titulo)}</span><span class="mono dim">${vs.length} ${esc(b.contagem || '')}</span></div>` : ''}
      <div class="lista-videos ${b.formato === 'vertical' ? 'vertical' : ''}">${vs.map(v => `<figure class="reveal">
        <div class="player">${player(v.url, v.poster)}</div>
        <figcaption><span class="mono red">${esc(v.rotulo || '')}</span> ${esc(v.titulo || '')}</figcaption></figure>`).join('')}</div>
    </section>`;
  },

  /* Galeria de takes: mosaico com recortes variados (t alto, w largo, s menor, m médio, p panorâmico); aceita vídeo */
  takes: (b, p) => {
    const it = b.itens || [];
    if (!it.length) return '';
    return `<section class="bloco">
      <div class="sec-head"><span class="mono">${esc(b.titulo || 'Takes')}</span><span class="mono dim">${it.length}</span></div>
      <div class="takes">${it.map((x, j) => {
        const fo = x.forma || 't';
        if (x.video) return `<figure class="take ${fo} take-video reveal">${player(x.video, x.poster)}</figure>`;
        const f = norm(x);
        return `<figure class="take ${fo} reveal" ${x.foco ? `style="--foco:${esc(x.foco)}"` : ''}>${media(f, p.cor, '', j)}</figure>`;
      }).join('')}</div>
    </section>`;
  },

  /* Mural de bastidores: quantas fotos quiser */
  mural: (b, p) => {
    const imgs = b.imagens || [];
    if (!imgs.length) return '';
    return `<section class="bloco">
      <div class="sec-head"><span class="mono">${esc(b.titulo || T('bastidores'))}</span><span class="mono dim">${imgs.length} ${T('fotos')}</span></div>
      ${b.texto ? `<div class="intro reveal">${paras(b.texto)}</div>` : ''}
      <div class="reveal">${grade(imgs, p, 260, () => T('foto'), 7)}</div>
    </section>`;
  },
};

/* ---------- Partes comuns ---------- */
function linksContato(s) {
  return [
    s.instagram && `<a class="mono" href="https://instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener">Instagram ↗ @${esc(s.instagram)}</a>`,
    s.whatsapp && `<a class="mono" href="https://wa.me/${esc(s.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp ↗</a>`,
    ...(s.outros || []).map(o => `<a class="mono" href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.nome)} ↗</a>`),
  ].filter(Boolean).join('');
}
/* rodapé com o contato, em todas as páginas (menos na própria página de contato) */
function rodape(comContato = true) {
  const s = SITE;
  return `${comContato ? `<section class="sec contato">
      <div class="sec-head"><span class="mono">${T('contato')}</span><span class="mono dim">${T('juntos')}</span></div>
      <a class="email" href="mailto:${esc(s.email)}">${esc(s.email)}</a>
      <div class="links">${linksContato(s)}</div>
    </section>` : ''}
    <footer class="mono"><span><span class="ee">©</span> ${new Date().getFullYear()} ${esc(s.nome)}</span><a href="#top" data-top>${T('topo')}</a></footer>`;
}
const anos = () => {
  const ys = PROJ.map(p => +(String(p.data || '').match(/(\d{4})/) || [])[1]).filter(Boolean);
  if (!ys.length) return '';
  const a = Math.min(...ys), b = Math.max(...ys);
  return a === b ? a : `${a} — ${b}`;
};

/* ---------- Louros dos festivais ---------- */
const RAMO = (() => {
  let f = '';
  for (let i = 0; i <= 9; i++) {
    const t = i / 9, u = 1 - t;
    const x = u * u * 30 + 2 * u * t * 2 + t * t * 30, y = u * u * 96 + 2 * u * t * 50 + t * t * 6;
    const dx = 2 * u * (2 - 30) + 2 * t * (30 - 2), dy = 2 * u * (50 - 96) + 2 * t * (6 - 50);
    const a = Math.atan2(dy, dx) * 180 / Math.PI;
    f += `<ellipse cx="${(x - 5).toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="2.6" transform="rotate(${(a + 35).toFixed(0)} ${(x - 5).toFixed(1)} ${y.toFixed(1)})"/>`;
    if (i > 0 && i < 9) f += `<ellipse cx="${(x + 4).toFixed(1)}" cy="${(y + 2).toFixed(1)}" rx="6" ry="2.2" transform="rotate(${(a - 35).toFixed(0)} ${(x + 4).toFixed(1)} ${(y + 2).toFixed(1)})"/>`;
  }
  return `<svg viewBox="0 0 40 100" aria-hidden="true"><path d="M30 96 Q2 50 30 6" fill="none" stroke="currentColor" stroke-width="1.2"/><g fill="currentColor">${f}</g></svg>`;
})();
const laureis = ps => (ps || []).length ? `<div class="laureis">${ps.map(l => `
  <div class="laurel">${RAMO}<div class="laurel-txt"><b>${esc(l.tipo)}</b><span>${esc(l.festival)}</span>${l.edicao ? `<span>${esc(l.edicao)}</span>` : ''}</div>${RAMO}</div>`).join('')}</div>` : '';

/* ---------- Destaque "em cartaz" ---------- */
function cartaz(d) {
  const ficha = ((d.blocos || []).find(b => b.tipo === 'creditos') || {}).itens || [];
  const pv = d.cartaz ? norm(d.cartaz) : capaDe(d);
  const bg = d.cartaz ? norm(d.cartaz) : norm(d.poster ? { src: d.poster } : d.capa);
  return `<section class="cartaz">
    <div class="cartaz-bg" aria-hidden="true">${bg.src ? media(bg, d.cor, '') : `<div class="ph" style="--c:${esc(d.cor)}"></div>`}</div>
    <a class="cartaz-poster reveal" href="${H(d.slug)}">${media(pv, d.cor, pv ? '' : T('posterPh'), 0, d.titulo)}</a>
    <div class="cartaz-info">
      <div class="mono"><span class="red">${T('emCartaz')}</span><span class="dim"> · ${esc([d.categoria, d.ano].filter(Boolean).join(' · '))}</span></div>
      <h1 class="cartaz-titulo">${esc(d.titulo)}</h1>
      ${d.logline ? `<p class="logline">${esc(d.logline)}</p>` : ''}
      ${laureis(d.premios)}
      ${ficha.length ? `<div class="cartaz-ficha">${ficha.map(c => `<div><span class="mono dim">${esc(c.funcao)}</span>${esc(c.nome)}</div>`).join('')}</div>`
        : d.comentario ? `<p class="comentario">${esc(d.comentario)}</p>` : ''}
      <a class="cartaz-link mono" href="${H(d.slug)}">${T('verProjeto')} <span>→</span></a>
    </div>
  </section>`;
}

/* ---------- Página: Projetos (home) ---------- */
function home() {
  const s = SITE;
  const dest = PROJ.find(p => p.slug === s.destaque);
  const lista = PROJ; /* o destaque também entra na grade */
  const cards = lista.map((p, i) => `
    <a class="card reveal" href="${H(p.slug)}">
      ${media(capaDe(p), p.cor, '', i, p.titulo)}
      <div class="info">
        <div class="mono dim">${esc([p.cliente, p.categoria].filter(Boolean).join(' · '))}</div>
        <h3>${esc(p.titulo)}</h3>
        <div class="mono red">${esc(p.data || '')}</div>
      </div>
    </a>`).join('');

  app.innerHTML = `
    ${dest ? cartaz(dest) : `<section class="abertura">
      <p class="statement">${esc(s.intro || s.cargo)}</p>
      <div class="mono abertura-meta">
        <span>${T('selecionados')} <span class="dim">(${pad(lista.length)})</span></span>
        <span class="dim">${anos()}</span>
      </div>
    </section>`}
    <section style="padding:0 var(--pad)">
      ${dest ? `<div class="sec-head" style="margin-top:clamp(50px,7vw,100px)"><span class="mono">${T('selecionados')} <span class="dim">(${pad(lista.length)})</span></span><span class="mono dim">${anos()}</span></div>` : ''}
      <div class="grid">${cards}</div>
      ${s.aviso ? `<p class="mono dim amostra">${esc(s.aviso)}</p>` : ''}
    </section>
    ${rodape()}`;
  after();
}

/* ---------- Página: Sobre ---------- */
function sobre() {
  const s = SITE;
  app.innerHTML = `
    <section class="pagina">
      <div class="sec-head"><span class="mono">${T('sobre')}</span><span class="mono dim">${esc(s.cargo)}</span></div>
      <div class="sobre">
        <div class="foto reveal">${media(s.foto, '#3a3a3a', s.foto ? '' : T('suaFoto'), 1, s.nome)}</div>
        <div class="txt reveal">
          <p class="big">${esc(s.intro || s.cargo)}</p>
          <div style="margin-top:28px">${paras(s.bio)}</div>
          <div class="tags">${(s.servicos || []).map(t => `<span class="mono">${esc(t)}</span>`).join('')}</div>
        </div>
      </div>
    </section>
    ${(s.processo || []).length ? `<section class="sec">
      <div class="sec-head"><span class="mono">${T('comoTrabalho')}</span><span class="mono dim">${T('briefing')}</span></div>
      <div class="passos reveal">${s.processo.map((e, i) => `<div><span class="mono red">${pad(i + 1)}</span>
        <b>${esc(e.titulo)}</b><p>${esc(e.texto)}</p></div>`).join('')}</div>
    </section>` : ''}
    ${rodape()}`;
  after();
}

/* ---------- Página: Contato ---------- */
function contato() {
  const s = SITE;
  app.innerHTML = `
    <section class="pagina pagina-contato">
      <div class="sec-head"><span class="mono">${T('contato')}</span><span class="mono dim">${T('juntos')}</span></div>
      <h1 class="titulo-pagina">${T('mensagem')}.</h1>
      <p class="contato-txt">${esc(s.contato_texto || T('contatoTxt'))}</p>
      <a class="email" href="mailto:${esc(s.email)}">${esc(s.email)}</a>
      <div class="links">${linksContato(s)}</div>
      <div class="contato-meta">
        <div><span class="mono dim">${T('base')}</span>${esc(s.cidade || '')}</div>
        <div><span class="mono dim">${T('horario')}</span><span class="clock2">--:--</span></div>
        ${s.atendo ? `<div><span class="mono dim">${T('atendo')}</span>${esc(s.atendo)}</div>` : ''}
      </div>
    </section>
    ${rodape(false)}`;
  app.querySelector('.clock2').textContent = document.getElementById('clock').textContent;
  after();
}

/* ---------- Página de projeto ---------- */
function projeto(p) {
  const i = PROJ.indexOf(p), prox = PROJ[(i + 1) % PROJ.length];
  const meta = [
    [T('cliente'), p.cliente], [T('categoria'), p.categoria], [T('data'), p.data],
    [T('local'), p.local], [T('fiz'), (p.funcoes || []).join(', ')],
  ].filter(([, v]) => v);
  const blocos = (p.blocos || []).map(b => (BLOCOS[b.tipo] || (() => ''))(b, p)).join('');
  const vert = p.video_formato === 'vertical';
  const pl = player(p.video, p.video_poster || (p.poster && { src: p.poster }));
  const principal = pl || (p.video ? `<div class="ph" style="--c:${esc(p.cor)}" data-label="${T('videoPh')}"><span class="play"></span></div>` : '');

  app.innerHTML = `<article class="case">
    <div class="case-hero">
      ${media(capaDe(p), p.cor, '', 0, p.titulo)}
      <div class="info">
        <a class="mono voltar" href="${H('projetos')}">${T('todos')}</a>
        <h1>${esc(p.titulo)}</h1>
        <div class="mono red">${esc(p.data || '')}</div>
      </div>
    </div>
    <div class="meta">${meta.map(([k, v]) => `<div><span class="mono dim">${k}</span>${esc(v)}</div>`).join('')}</div>
    ${principal ? `<section class="filme ${vert ? 'vertical' : ''}">
      <div class="mono dim filme-label"><span>${T('assista')}${p.duracao ? ' · ' + esc(p.duracao) : ''}</span>${linkExterno(p.video)}</div>
      <div class="player">${principal}</div></section>` : ''}
    <div class="wrap ${blocos ? '' : 'so-resumo'}">
      ${p.resumo || (p.premios || []).length ? `<div class="resumo-linha reveal">
        ${p.resumo ? `<p class="resumo">${esc(p.resumo)}</p>` : ''}${laureis(p.premios)}</div>` : ''}
      ${blocos}
    </div>
    ${prox && prox !== p ? `<a class="proximo" href="${H(prox.slug)}"><span class="mono dim">${T('proximo')}</span><b>${esc(prox.titulo)}</b></a>` : ''}
    <div class="cta"><span class="big" style="font-size:clamp(22px,2.4vw,32px)">${T('querUm')}</span>
      <a class="btn mono" href="${H('contato')}">${T('mensagem')}</a></div>
  </article>
  <footer class="mono"><span><span class="ee">©</span> ${new Date().getFullYear()} ${esc(SITE.nome)}</span><a href="${H('projetos')}">${T('todosCurto')}</a></footer>`;
  after();
}

/* ---------- Roteamento: cada página tem seu # na URL ---------- */
const PAGINAS = { sobre, contato };
async function route(manterScroll) {
  const { modo, chave: h } = lerHash();
  if (modo !== MODO) {
    MODO = modo;
    await carregarModo(MODO);
    await carregarIdioma(LANG);
    header();
  }
  const p = PROJ.find(x => x.slug === h);
  let atual = 'projetos';
  if (p) { document.title = `${p.titulo} — ${SITE.nome}`; projeto(p); atual = ''; }
  else if (PAGINAS[h]) { document.title = `${T(h)} — ${SITE.nome}`; PAGINAS[h](); atual = h; }
  else { document.title = SITE.nome; home(); }
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.dataset.k === atual));
  if (!manterScroll) window.scrollTo(0, 0);
}

/* ---------- Depois de desenhar ---------- */
let vo, io, ro;
function after() {
  io?.disconnect(); vo?.disconnect(); ro?.disconnect();

  io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* vídeos em loop: mostram o poster na hora, baixam quando estão chegando perto da tela,
     dão play sozinhos em loop e pausam quando saem (economiza internet e bateria) */
  vo = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '800px 0px' });
  document.querySelectorAll('video[data-auto]').forEach(v => vo.observe(v));


  /* grades adaptáveis: recalcula quando a largura muda */
  ro = new ResizeObserver(es => es.forEach(e => justificar(e.target)));
  document.querySelectorAll('.just').forEach(el => { justificar(el); ro.observe(el); });

  /* capa do vídeo: no clique, troca pelo player */
  document.querySelectorAll('.facade').forEach(b => b.onclick = () => {
    const f = document.createElement('iframe');
    Object.assign(f, { src: b.dataset.embed, allow: 'autoplay; fullscreen; picture-in-picture; encrypted-media', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' });
    b.replaceWith(f);
  });

  /* clicar numa foto do projeto abre em tela cheia */
  const atual = PROJ.find(x => x.slug === lerHash().chave);
  LB.itens = atual && atual.ampliar === false ? [] : [...document.querySelectorAll('.case figure .media')];
  LB.itens.forEach((m, i) => { m.classList.add('zoom'); m.onclick = () => abrir(i); });
}

/* Monta linhas de imagens com a mesma altura, ocupando toda a largura.
   Funciona com 1, 3, 7 imagens… verticais, horizontais ou misturadas. */
function justificar(el) {
  const W = el.clientWidth;
  if (!W || el._w === W) return;
  el._w = W;
  const gap = parseFloat(getComputedStyle(el).columnGap) || 12;
  const base = +el.dataset.h || 320;
  const H = W < 520 ? base * .62 : W < 900 ? base * .8 : base;
  const itens = [...el.children].map(f => [f, +f.dataset.ar || 1.6]);
  const linhas = [];
  let linha = [], soma = 0;
  for (const it of itens) {
    linha.push(it); soma += it[1];
    if (soma * H + gap * (linha.length - 1) >= W) { linhas.push({ linha, soma, cheia: true }); linha = []; soma = 0; }
  }
  if (linha.length) {
    const natural = soma * H + gap * (linha.length - 1);
    if (linhas.length && (natural < W * .45 || linha.length === 1)) { const ant = linhas.pop(); ant.linha.push(...linha); ant.soma += soma; linhas.push(ant); }
    else linhas.push({ linha, soma, cheia: false });
  }
  for (const r of linhas) {
    let h = (W - gap * (r.linha.length - 1)) / r.soma;
    if (!r.cheia) h = Math.min(h, linhas.length === 1 ? H * 1.7 : H);
    for (const [f, ar] of r.linha) {
      const w = Math.floor(ar * h);
      f.style.width = w + 'px';
      f.querySelector('.media').style.height = Math.round(h) + 'px';
      const img = f.querySelector('img[srcset]');
      if (img) img.sizes = w + 'px';
    }
  }
}

/* ---------- Tela cheia (lightbox) ---------- */
const LB = { el: null, i: 0, itens: [] };
function abrir(i) {
  if (!LB.el) {
    LB.el = document.createElement('div');
    LB.el.className = 'lb';
    LB.el.innerHTML = `<button class="lb-x mono"></button>
      <button class="lb-p" aria-label="←">←</button><div class="lb-m"></div><button class="lb-n" aria-label="→">→</button>
      <div class="lb-c mono dim"></div>`;
    document.body.appendChild(LB.el);
    LB.el.querySelector('.lb-x').onclick = fechar;
    LB.el.querySelector('.lb-p').onclick = () => abrir(LB.i - 1);
    LB.el.querySelector('.lb-n').onclick = () => abrir(LB.i + 1);
    LB.el.addEventListener('click', e => { if (e.target === LB.el || e.target.classList.contains('lb-m')) fechar(); });
  }
  LB.el.querySelector('.lb-x').textContent = T('fechar');
  const n = LB.itens.length;
  LB.i = (i + n) % n;
  const m = LB.itens[LB.i];
  const box = LB.el.querySelector('.lb-m');
  box.innerHTML = '';
  const src = m.querySelector('img, video, .ph');
  if (src.tagName === 'IMG') {
    /* mostra na hora a versão que já carregou e troca pela de alta qualidade */
    const prev = new Image(); prev.src = src.currentSrc || src.src; prev.alt = src.alt;
    box.appendChild(prev);
    const full = src.dataset.full;
    if (full && full !== prev.src) {
      const hi = new Image(); hi.alt = src.alt;
      hi.onload = () => { if (box.contains(prev)) box.replaceChild(hi, prev); };
      hi.src = full;
    }
  } else if (src.tagName === 'VIDEO') {
    const v = document.createElement('video');
    Object.assign(v, { src: src.dataset.src || src.src, controls: true, loop: true, playsInline: true, autoplay: true });
    box.appendChild(v);
  } else box.appendChild(src.cloneNode(true));
  const cap = m.parentElement.querySelector('figcaption');
  LB.el.querySelector('.lb-c').textContent = `${pad(LB.i + 1)} / ${pad(n)}${cap ? '  ·  ' + cap.textContent : ''}`;
  LB.el.classList.add('on');
  document.body.style.overflow = 'hidden';
}
function fechar() { LB.el.classList.remove('on'); LB.el.querySelector('.lb-m').innerHTML = ''; document.body.style.overflow = ''; }
document.addEventListener('keydown', e => {
  if (!LB.el || !LB.el.classList.contains('on')) return;
  if (e.key === 'Escape') fechar();
  if (e.key === 'ArrowRight') abrir(LB.i + 1);
  if (e.key === 'ArrowLeft') abrir(LB.i - 1);
});

/* ---------- Header: menu, contato, idioma e relógio ---------- */
let relogio;
function header() {
  const s = SITE;
  document.querySelector('.logo').textContent = s.nome;
  document.querySelector('.logo').setAttribute('href', H('projetos'));
  document.getElementById('city').textContent = s.cidade || '';
  document.querySelector('.top nav').innerHTML =
    ['projetos', 'sobre', 'contato'].map(k => `<a href="${H(k)}" data-k="${k}">${T(k)}</a>`).join('');
  document.getElementById('mini').innerHTML =
    (s.instagram ? `<a href="https://instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener">@${esc(s.instagram)}</a><br>` : '') +
    `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`;
  document.getElementById('langs').innerHTML = LANGS.map(l =>
    `<button data-lang="${l}" class="${l === LANG ? 'on' : ''}" aria-pressed="${l === LANG}">${l.toUpperCase()}</button>`).join('<span>/</span>');
  if (relogio) { document.querySelectorAll('.clock2').forEach(c => c.textContent = document.getElementById('clock').textContent); }
  if (!relogio) {
    const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone: s.fuso || 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const tick = () => { const t = fmt.format(new Date()) + ' BRT'; document.getElementById('clock').textContent = t; document.querySelectorAll('.clock2').forEach(c => c.textContent = t); };
    tick(); relogio = setInterval(tick, 1000);
  }
}

async function trocarIdioma(l) {
  if (l === LANG) return;
  LANG = l;
  try { localStorage.setItem('lang', l); } catch (e) {}
  await carregarIdioma(l);
  header();
  const y = window.scrollY;
  route(true);
  window.scrollTo(0, y);
  document.querySelectorAll('.clock2').forEach(c => c.textContent = document.getElementById('clock').textContent);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (b) return trocarIdioma(b.dataset.lang);
  if (e.target.closest('[data-top]')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
});
window.addEventListener('hashchange', () => route());
/* easter egg: o © do rodapé alterna entre o portfólio e a página de redes */
document.addEventListener('click', e => {
  if (!e.target.closest('.ee')) return;
  e.preventDefault();
  location.hash = MODO === 'social' ? 'projetos' : 'social';
  window.scrollTo(0, 0);
});
window.addEventListener('popstate', () => route());

(async () => {
  MODO = lerHash().modo;
  await carregarModo(MODO);
  await carregarIdioma(LANG);
  header(); route();
})().catch(err => { app.innerHTML = `<p class="mono carregando">${T('erro')}<br>${esc(err.message)}</p>`; });
}
