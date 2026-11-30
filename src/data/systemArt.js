// Stylised educational illustrations. Every clickable region has data-part="<id>"
// (ids match src/data/systems.js). Colours come from CSS variables in global.css.
const P = (id, d, tone = 1, extra = '') => `<path class="part" data-part="${id}" style="--tone:var(--art-${tone})" d="${d}" ${extra}><title>${id}</title></path>`;
const L = (id, d, tone = 1) => `<path class="part line" data-part="${id}" style="--tone:var(--art-${tone})" d="${d}"><title>${id}</title></path>`;
const svg = (body, vb = '0 0 280 260') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;

export const ART = {
  heart: svg(
    P('svc', 'M66 34 H90 V96 H66 Z', 3) +
    P('aorta', 'M118 96 C114 44 138 22 186 30 L186 50 C156 50 142 62 142 100 Z', 2) +
    P('pulm', 'M142 100 C144 74 166 64 216 70 L216 90 C184 90 172 98 166 110 Z', 4) +
    P('ra', 'M48 100 C46 80 70 70 92 82 L114 100 L114 146 C84 150 52 136 48 100 Z', 3) +
    P('la', 'M168 104 C186 94 214 100 212 122 C206 138 188 142 168 138 Z', 4) +
    P('rv', 'M50 132 C70 152 96 154 114 146 L134 232 C92 208 56 178 50 132 Z', 5) +
    P('lv', 'M116 104 L168 104 C212 112 224 158 198 196 C178 220 156 230 136 234 L116 146 Z', 1),
  ),
  lungs: svg(
    P('rlung', 'M100 62 C58 74 32 138 40 200 C46 230 92 236 112 216 C124 196 122 130 116 88 C114 72 108 60 100 62 Z', 2) +
    P('llung', 'M180 62 C222 74 248 138 240 200 C234 230 188 236 168 216 C156 196 158 130 164 88 C166 72 172 60 180 62 Z', 2) +
    P('trachea', 'M130 14 H150 V92 H130 Z', 3, 'rx="6"') +
    L('bronchi', 'M140 92 L104 134 M140 92 L176 134 M104 134 L84 164 M176 134 L196 164', 4) +
    P('alveoli', 'M62 178 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M80 190 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M70 200 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0', 5) +
    P('diaphragm', 'M24 240 Q140 200 256 240 L256 252 Q140 216 24 252 Z', 1),
  ),
  brain: svg(
    P('frontal', 'M36 124 C26 70 70 30 124 28 L128 100 L110 150 L60 152 C46 150 38 140 36 124 Z', 2) +
    P('parietal', 'M124 28 C170 26 214 52 224 100 L170 108 L128 100 Z', 3) +
    P('occipital', 'M224 100 C230 130 216 150 196 152 L170 152 L170 108 Z', 4) +
    P('temporal', 'M60 152 L110 150 L128 100 L170 108 L170 152 L196 152 C190 172 150 184 110 176 C80 172 62 164 60 152 Z', 5) +
    P('cerebellum', 'M170 160 C196 156 224 166 220 190 C214 208 176 208 160 190 Z', 1) +
    P('brainstem', 'M118 178 L146 178 L150 238 L124 238 Z', 3) +
    '<path d="M70 70 C90 80 100 100 90 130 M150 40 C140 60 150 80 170 84 M190 70 C196 90 206 98 214 100" fill="none" stroke="var(--navy)" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>',
  ),
  kidney: svg(
    P('cortex', 'M130 18 C202 18 236 70 230 130 C226 192 184 242 130 242 C100 242 90 216 108 192 C122 172 122 148 108 130 C92 106 98 80 100 60 C102 36 112 18 130 18 Z', 2) +
    `<g class="part" data-part="medulla" style="--tone:var(--art-5)">
      <path d="M150 138 L196 62 L224 90 Z"/><path d="M150 138 L228 112 L228 166 Z"/><path d="M150 138 L224 192 L196 220 Z"/>
    </g>` +
    P('pelvis', 'M102 140 C116 118 152 120 152 138 C152 158 116 162 102 140 Z', 3) +
    P('ureter', 'M98 148 L112 152 C104 192 112 222 118 256 L104 256 C96 218 92 184 98 148 Z', 4),
  ),
  stomach: svg(
    P('esophagus', 'M62 6 H84 L88 64 L68 74 Z', 3) +
    P('fundus', 'M70 66 C58 44 100 26 130 42 C146 54 140 82 120 90 L84 86 Z', 4) +
    P('body', 'M84 86 L120 90 C172 98 208 132 198 172 C188 206 142 220 112 202 C80 182 58 124 84 86 Z', 2) +
    P('pylorus', 'M192 178 C212 192 230 198 242 192 L244 216 C216 224 194 216 180 202 Z', 5) +
    P('duodenum', 'M240 194 C276 188 278 242 234 246 L234 230 C256 228 258 210 240 210 Z', 1),
  ),
  neuron: svg(
    L('dendrites', 'M40 112 L8 84 M44 104 L22 60 M52 100 L56 48 M36 138 L6 150 M44 150 L18 190 M58 156 L52 210 M70 108 L98 70 M68 152 L98 190', 4) +
    '<circle class="part" data-part="soma" style="--tone:var(--art-2)" cx="62" cy="130" r="30"><title>soma</title></circle><circle cx="62" cy="130" r="11" fill="var(--navy)" fill-opacity=".75"/>' +
    L('axon', 'M92 130 H236', 4) +
    `<g class="part" data-part="myelin" style="--tone:var(--art-1)"><rect x="108" y="118" width="34" height="24" rx="12"/><rect x="148" y="118" width="34" height="24" rx="12"/><rect x="188" y="118" width="34" height="24" rx="12"/></g>` +
    L('terminals', 'M236 130 L262 96 M236 130 L268 130 M236 130 L262 164', 5) +
    '<g fill="var(--art-5)" stroke="var(--navy)" stroke-width="2"><circle cx="264" cy="94" r="6"/><circle cx="272" cy="130" r="6"/><circle cx="264" cy="166" r="6"/></g>',
    '0 0 284 260',
  ),
};
