// ===== Ikon SVG: <i data-i="nama"></i> =====
const P = {
  menu:"M4 6h16M4 12h16M4 18h16", back:"M19 12H5M12 19l-7-7 7-7", arrow:"M5 12h14M13 6l6 6-6 6",
  check:"M20 6 9 17l-5-5", x:"M18 6 6 18M6 6l12 12", plus:"M12 5v14M5 12h14", chev:"M9 18l6-6-6-6",
  wallet:"M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a1 1 0 0 1 1 1v3M3 5v14a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-4M20 12h-4a2 2 0 0 0 0 4h4z",
  search:"M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-4.3-4.3", sliders:"M4 6h16M7 12h10M10 18h4",
  printer:"M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  utensils:"M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7",
  trash:"M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  pencil:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  user:"M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0", home:"M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  logout:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  download:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3", copy:"M9 9h11v11H9zM5 15H4V4h11v1",
  clock:"M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 6v6l4 2", chat:"M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2-5.4A8.4 8.4 0 1 1 21 11.5z",
  send:"M22 2 11 13M22 2l-7 20-4-9-9-4z", eye:"M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  store:"M3 9l1-5h16l1 5M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 21V12M19 21V12M5 21h14",
  bolt:"M13 2 3 14h9l-1 8 10-12h-9z", bag:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0",
  file:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6", up:"M4 18l6-6 4 4 6-6", down:"M4 6l6 6 4-4 6 6",
  star:"M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z"
};
document.querySelectorAll('i[data-i]').forEach(el => {
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[el.dataset.i]||''}"/></svg>`;
});

// ===== Utilitas umum =====
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Format angka rupiah pada input [data-rupiah]
$$('[data-rupiah]').forEach(inp => inp.addEventListener('input', () => {
  const n = inp.value.replace(/\D/g, '');
  inp.value = n ? Number(n).toLocaleString('id-ID') : '';
}));

// Toggle (drawer, FAB, modal): tombol [data-toggle="#id"] menambah/menghapus class "open"
$$('[data-toggle]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault();
  $(b.dataset.toggle).classList.toggle('open');
}));
$$('[data-close]').forEach(b => b.addEventListener('click', () => $(b.dataset.close).classList.remove('open')));

// Segmen / pill: satu aktif per grup [data-group]
$$('[data-group] > button').forEach(b => b.addEventListener('click', () => {
  $$('button', b.parentElement).forEach(x => x.classList.remove('on'));
  b.classList.add('on');
}));

// Hapus item katalog (kelola-katalog.html)
let target = null;
$$('[data-hapus]').forEach(b => b.addEventListener('click', () => {
  target = b.closest('.manage-item');
  $('#modal').classList.add('open');
}));
$('#ya-hapus')?.addEventListener('click', () => {
  target?.remove();
  $('#modal').classList.remove('open');
  const n = $$('.manage-item').length;
  $$('[data-count]').forEach(e => e.textContent = n);
});

// Checklist berkas (pesanan.html)
$$('.check input').forEach(c => c.addEventListener('change', () => {
  $('#selesai').textContent = $$('.check input:checked').length;
}));

// Sinkronkan scrim dengan drawer (beranda)
const dr = $('#drawer'), sc = $('#scrim');
if (dr && sc) new MutationObserver(() => sc.classList.toggle('open', dr.classList.contains('open')))
  .observe(dr, { attributes: true, attributeFilter: ['class'] });
