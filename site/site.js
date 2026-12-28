function esc(s) {
  return s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}
// One pass over the raw text, so inserted markup is never matched again.
function highlightIyi(code) {
  const token = /(#(?!\{).*)|("(?:\\.|[^"\\])*")|\b(import|do|end|case|when|then|else|if|def|pub|struct|class)\b|\b(Tarif|ParamDoc|Server|Response|IyiSocket)\b|\b(\d+)\b/g;
  const names = ['cmt', 'str', 'kw', 'type', 'num'];
  let out = '', last = 0;
  for (const m of code.matchAll(token)) {
    const kind = names[m.slice(1).findIndex(g => g !== undefined)];
    out += esc(code.slice(last, m.index)) + `<span class="tk-${kind}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
function highlightJson(code) {
  return esc(code).replace(/("(?:\\.|[^"\\])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?)/g, m => {
    if (m.startsWith('"')) return m.endsWith(':') ? `<span class="tk-key">${m}</span>` : `<span class="tk-str">${m}</span>`;
    if (/^(true|false|null)$/.test(m)) return `<span class="tk-kw">${m}</span>`;
    return `<span class="tk-num">${m}</span>`;
  });
}
document.querySelectorAll('code[data-lang]').forEach(el => {
  const lang = el.dataset.lang;
  const raw = el.textContent;
  if (lang === 'iyi') el.innerHTML = highlightIyi(raw);
  else if (lang === 'json') el.innerHTML = highlightJson(raw);
  else if (lang === 'sh') el.innerHTML = esc(raw).replace(/^(git|cd|iyi)\b/gm, '<span class="tk-kw">$1</span>');
});

document.querySelectorAll('[data-tab]').forEach(btn => {
  btn.onclick = () => {
    const t = btn.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('[data-panel]').forEach(p => p.classList.toggle('active', p.dataset.panel === t));
  };
});

const ICONS = { copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V4h11v1"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>' };
function setIcon(btn, name, label) {
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  btn.title = label;
  btn.setAttribute('aria-label', label);
}
document.querySelectorAll('[data-copy]').forEach(btn => {
  const label = btn.textContent;
  setIcon(btn, 'copy', label);
  btn.onclick = () => {
    const code = btn.closest('.code-wrap').querySelector('pre code');
    if (!code) return;
    navigator.clipboard.writeText(code.textContent).then(() => {
      setIcon(btn, 'check', document.documentElement.lang === 'tr' ? 'Kopyalandı' : 'Copied');
      setTimeout(() => setIcon(btn, 'copy', label), 1200);
    });
  };
});
