const root = document.documentElement;
const themeButtons = document.querySelectorAll('.theme-toggle');
function reflectTheme() {
  const light = root.dataset.theme === 'light';
  themeButtons.forEach(b => b.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} theme`));
  document.querySelector('meta[name="theme-color"]').content = light ? '#f6f5f1' : '#101110';
}
reflectTheme();
themeButtons.forEach(button => button.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
  reflectTheme();
}));

let toastTimeout;
function toast(message) {
  const el = document.querySelector('.toast');
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.remove('visible'), 3200);
}
document.querySelectorAll('.copy-email').forEach(button => button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(button.dataset.email);
    toast('Email copied. Talk soon!');
  } catch {
    toast(`Email: ${button.dataset.email}`);
  }
}));
document.querySelector('.avatar')?.addEventListener('click', event => {
  const avatar = event.currentTarget;
  avatar.classList.remove('spinning');
  requestAnimationFrame(() => requestAnimationFrame(() => avatar.classList.add('spinning')));
});

const filterButtons = document.querySelectorAll('[data-filter]');
filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(b => { const active = b === button; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
  let count = 0;
  document.querySelectorAll('.tool[data-category]').forEach(tool => {
    tool.hidden = button.dataset.filter !== 'all' && tool.dataset.category !== button.dataset.filter;
    if (!tool.hidden) count++;
  });
  document.querySelector('.filter-status').textContent = `${count} technologies shown.`;
}));

const dialog = document.querySelector('.search-dialog');
const input = document.querySelector('#site-search');
const results = document.querySelector('.search-results');
input.setAttribute('role','combobox');
input.setAttribute('aria-autocomplete','list');
input.setAttribute('aria-expanded','true');
input.setAttribute('aria-controls','search-results');
results.id='search-results';
results.setAttribute('role','listbox');
results.setAttribute('aria-label','Matching pages');
const pages = [
  { name: 'Home', type: 'Page', href: '/', keywords: 'prabhat profile' },
  { name: 'Selected work', type: 'Section', href: '/#work', keywords: 'projects portfolio' },
  { name: 'About me', type: 'Section', href: '/#about', keywords: 'bio background' },
  { name: 'UNIDEX', type: 'Project', href: '/projects/unidex/', keywords: 'dex exchange solidity' },
  { name: 'BeginnerChef', type: 'Project', href: '/projects/beginnerchef/', keywords: 'staking rewards' },
  { name: 'G33K', type: 'Project', href: '/projects/g33k/', keywords: 'wallet ethereum solana' },
  { name: 'My toolbox', type: 'Section', href: '/#tools', keywords: 'skills stack technologies' },
  { name: 'Get in touch', type: 'Section', href: '/#contact', keywords: 'email hire freelance jobs contact' },
  { name: 'Résumé', type: 'PDF', href: '/assets/prabhat-raghuvanshi-resume.pdf', keywords: 'resume cv download' }
];
let selected = 0;
let opener;
function selectResult(next) {
  const links = [...results.querySelectorAll('a')];
  if (!links.length) return;
  selected = (next + links.length) % links.length;
  links.forEach((a,i) => {a.classList.toggle('selected', i === selected);a.setAttribute('aria-selected',String(i===selected));});
  input.setAttribute('aria-activedescendant',links[selected].id);
  links[selected].scrollIntoView({ block: 'nearest' });
}
function renderResults() {
  const q = input.value.trim().toLowerCase();
  const filtered = pages.filter(p => `${p.name} ${p.keywords}`.toLowerCase().includes(q));
  results.replaceChildren();
  if (!filtered.length) {
    const message = document.createElement('p'); message.className = 'empty-search'; message.textContent = 'No matches. Try “projects”, “résumé”, or “contact”.'; results.append(message);
  }
  input.removeAttribute('aria-activedescendant');
  filtered.forEach((p,i) => {
    const link = document.createElement('a'); link.href = p.href;
    link.id=`search-result-${i}`;link.setAttribute('role','option');
    const label = document.createElement('span'); label.textContent = p.name;
    const type = document.createElement('span'); type.className = 'result-type'; type.textContent = p.type;
    link.append(label,type);link.addEventListener('click',()=>dialog.close());results.append(link);
  });
  selected=0;selectResult(0);
}
function openSearch(button) {
  opener = button || document.activeElement;
  input.value='';dialog.showModal();renderResults();input.focus();
}
document.querySelectorAll('.search-trigger').forEach(b=>b.addEventListener('click',()=>openSearch(b)));
document.querySelector('.close-search').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>opener?.focus());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
input.addEventListener('input',renderResults);
input.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dialog.close();return;}
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();selectResult(selected+(event.key==='ArrowDown'?1:-1));}
  if(event.key==='Enter'){event.preventDefault();results.querySelectorAll('a')[selected]?.click();}
});
document.addEventListener('keydown',event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();dialog.open?dialog.close():openSearch();}
});

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}
  }),{threshold:0.04});
  document.querySelectorAll('.content-section, .case-body section').forEach(section=>{
    if(section.getBoundingClientRect().top > innerHeight){section.classList.add('reveal');observer.observe(section);}
  });
}
