const WA = '628170924873';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === 'en';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('#menu').addEventListener('click', e => {
  const open = $('nav').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});

// Muncul saat di-scroll
const io = new IntersectionObserver(list => list.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add('in');
  io.unobserve(en.target);
}), { rootMargin: '0px 0px -6% 0px' });
$$('.r').forEach(el => io.observe(el));

// Parallax foto hero
const par = $('[data-par]');
if (par && !calm) addEventListener('scroll', () => requestAnimationFrame(() => {
  if (scrollY < innerHeight) par.style.setProperty('--y', `${scrollY * par.dataset.par}px`);
}), { passive: true });

// Angka berhitung naik
if (!calm) {
  const co = new IntersectionObserver(list => list.forEach(en => {
    if (!en.isIntersecting) return;
    co.unobserve(en.target);
    const end = +en.target.dataset.count, t0 = performance.now();
    const step = t => {
      const p = Math.max(0, Math.min((t - t0) / 1100, 1));
      en.target.textContent = Math.round(end * p);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  $$('[data-count]').forEach(el => co.observe(el));
}

// Tombol filter (jadwal & merchandise)
const state = {};
$$('[data-filter]').forEach(group => group.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  group.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  state[group.dataset.filter] = b.dataset.v;
  let shown = 0;
  $$('#jadwal-list li').forEach(li => {
    li.hidden = !((!state.hari || li.dataset.hari === state.hari) && (!state.usia || li.dataset.kelas.includes(state.usia)));
    li.classList.add('in');
    if (!li.hidden) shown++;
  });
  if ($('#jadwal-list')) $('#kosong').hidden = shown > 0;
  $$('.item').forEach(li => {
    li.hidden = !!state.cat && li.dataset.cat !== state.cat;
    li.classList.add('in');
  });
}));

// Ganti warna produk; pesan WhatsApp ikut warna yang dipilih
$$('.swatches').forEach(group => group.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  group.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const img = document.getElementById(group.dataset.target);
  img.classList.remove('swap');
  img.src = b.dataset.src;
  void img.offsetWidth;
  img.classList.add('swap');
  group.nextElementSibling.querySelector('b').textContent = b.dataset.label;
  const order = group.closest('.meta, .split > div').querySelector('[data-order]');
  order.href = `https://wa.me/${WA}?text=${encodeURIComponent(EN ? `Hi, I'd like to order ${order.dataset.order} in ${b.dataset.label}.` : `Halo, saya mau pesan ${order.dataset.order} warna ${b.dataset.label}.`)}`;
}));

// Perbesar foto galeri
const box = $('#lightbox');
if (box) {
  $('.gallery').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const src = b.querySelector('img');
    Object.assign(box.querySelector('img'), { src: src.src, alt: src.alt });
    box.showModal();
  });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
}

// Event untuk GA4 / Meta Pixel (aktif setelah tag analytics dipasang)
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="wa.me"]');
  if (a) (window.dataLayer ||= []).push({ event: 'klik_whatsapp', halaman: location.pathname });
});

// Form pendaftaran -> pesan WhatsApp (tidak ada data yang disimpan di website)
const form = $('#daftar');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(form);
  const msg = (EN ? [
    "Hi Kak Vivi, I'd like to sign up my child for training at Tamtelahitu Basketball Academy.",
    `Child's name: ${d.get('anak')}`,
    `Age: ${d.get('usia')}`,
    `Gender: ${d.get('gender')}`,
    `Preferred location: ${d.get('lokasi')}`,
    `Parent's name: ${d.get('ortu')}`
  ] : [
    'Halo Kak Vivi, saya mau daftar latihan di Tamtelahitu Basketball Academy.',
    `Nama anak: ${d.get('anak')}`,
    `Usia: ${d.get('usia')} tahun`,
    `Jenis kelamin: ${d.get('gender')}`,
    `Lokasi pilihan: ${d.get('lokasi')}`,
    `Nama orang tua: ${d.get('ortu')}`
  ]).join('\n');
  (window.dataLayer ||= []).push({ event: 'kirim_form_daftar' });
  location.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
});

// Cari artikel
const q = $('#cari');
if (q) q.addEventListener('input', () => {
  const k = q.value.toLowerCase();
  let shown = 0;
  $$('.posts li').forEach(li => {
    li.hidden = !li.textContent.toLowerCase().includes(k);
    li.classList.add('in');
    if (!li.hidden) shown++;
  });
  $('#kosong').hidden = shown > 0;
});

// Tombol WhatsApp melayang minggir saat ajakan daftar, form, atau footer terlihat
const wa = $('.wa');
if (wa) {
  const terlihat = new Set();
  const pantau = new IntersectionObserver(list => {
    list.forEach(e => e.isIntersecting ? terlihat.add(e.target) : terlihat.delete(e.target));
    wa.classList.toggle('sembunyi', terlihat.size > 0);
  });
  $$('.cta, footer, #daftar').forEach(el => pantau.observe(el));
}

// Ingat pilihan bahasa. Pengunjung yang pernah memilih bahasa lain diarahkan ke sana.
const sw = $('.lang');
if (sw) {
  sw.addEventListener('click', () => { try { localStorage.setItem('bahasa', sw.hreflang); } catch (e) {} });
  try {
    const pilihan = localStorage.getItem('bahasa');
    if (pilihan && pilihan !== document.documentElement.lang && !sw.hasAttribute('data-manual')) location.replace(sw.href);
  } catch (e) {}
}

// Video: pasang pemutar YouTube hanya setelah diketuk (halaman tetap ringan, tidak ada pelacakan sebelum diputar)
$$('.vid').forEach(b => b.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
  f.title = b.getAttribute('aria-label');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  b.querySelector('.thumb').replaceWith(f);
  b.disabled = true;
  f.focus();
}));
