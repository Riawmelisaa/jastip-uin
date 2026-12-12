// =====================================================
// JASTIP UIN - FRONTEND APP
// Seluruh fitur diinisialisasi terpisah berdasarkan halaman.
// =====================================================

// ===== Ikon SVG =====
const P = {
  menu:"M4 6h16M4 12h16M4 18h16", back:"M19 12H5M12 19l-7-7 7-7",
  arrow:"M5 12h14M13 6l6 6-6 6", check:"M20 6 9 17l-5-5",
  x:"M18 6 6 18M6 6l12 12", plus:"M12 5v14M5 12h14",
  chev:"M9 18l6-6-6-6", wallet:"M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a1 1 0 0 1 1 1v3M3 5v14a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-4M20 12h-4a2 2 0 0 0 0 4h4z",
  search:"M4 11a7 7 0 1 0 14 0a7 7 0 0 0-14 0M21 21l-4.3-4.3",
  sliders:"M4 6h16M7 12h10M10 18h4",
  printer:"M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  utensils:"M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7",
  trash:"M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  pencil:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  user:"M8 8a4 4 0 1 0 8 0a4 4 0 0 0-8 0M4 21a8 8 0 0 1 16 0",
  home:"M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  logout:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  download:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  copy:"M9 9h11v11H9zM5 15H4V4h11v1",
  clock:"M2 12a10 10 0 1 0 20 0a10 10 0 0 0-20 0M12 6v6l4 2",
  chat:"M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2-5.4A8.4 8.4 0 1 1 21 11.5z",
  send:"M22 2 11 13M22 2l-7 20-4-9-9-4z",
  eye:"M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 0 0-6 0",
  store:"M3 9l1-5h16l1 5M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 21V12M19 21V12M5 21h14",
  bolt:"M13 2 3 14h9l-1 8 10-12h-9z",
  bag:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0",
  file:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
  up:"M4 18l6-6 4 4 6-6", down:"M4 6l6 6 4-4 6 6",
  star:"M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z",
  shield:"M12 2 20 5v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5zM9 12l2 2 4-4"
};
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));
const rp = n => Number(n || 0).toLocaleString('id-ID');
const readJSON = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const api = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: options.headers || (options.body ? { 'Content-Type': 'application/json' } : {})
  });
  const data = response.headers.get('content-type')?.includes('application/json')
    ? await response.json()
    : null;
  if (!response.ok) throw new Error(data?.message || 'Terjadi kesalahan pada server.');
  return data;
};

(async () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  const publicPages = ['masuk.html', 'daftar.html', 'admin-login.html', 'verifikasi.html'];
  try {
    const { user } = await api('/api/auth/me');
    if (user) {
      simpanSesi(user);
      if (['masuk.html', 'daftar.html'].includes(page)) {
        location.replace(user.role === 'penjual' ? 'toko-penjual.html' : 'index.html');
      }
    }
  } catch {
    if (!publicPages.includes(page)) location.replace('masuk.html');
  }
})();

document.querySelectorAll('i[data-i]').forEach(el => {
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[el.dataset.i] || ''}"/></svg>`;
});

// ===== Utilitas antarmuka =====
$$('[data-rupiah]').forEach(inp => inp.addEventListener('input', () => {
  const digits = inp.value.replace(/\D/g, '');
  inp.value = digits ? Number(digits).toLocaleString('id-ID') : '';
}));
$$('[data-toggle]').forEach(btn => btn.addEventListener('click', e => {
  e.preventDefault();
  const target = $(btn.dataset.toggle);
  target?.classList.toggle('open');
}));
$$('[data-close]').forEach(btn => btn.addEventListener('click', () => {
  $(btn.dataset.close)?.classList.remove('open');
}));
$$('[data-group] > button').forEach(btn => btn.addEventListener('click', () => {
  $$('button', btn.parentElement).forEach(x => x.classList.remove('on'));
  btn.classList.add('on');
}));
$$('[data-show-pass]').forEach(icon => {
  icon.setAttribute('role','button');
  icon.setAttribute('tabindex','0');
  icon.setAttribute('aria-label','Tampilkan atau sembunyikan kata sandi');
  const toggle = () => {
    const input = icon.parentElement.querySelector('input');
    if (!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
  };
  icon.addEventListener('click', toggle);
  icon.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
});

// ===== Data akun dan sesi =====
const ambilAkun = () => readJSON('jastip_akun', []);
const simpanAkun = akun => writeJSON('jastip_akun', akun);
const ambilSesi = () => readJSON('jastip_sesi', null);
const simpanSesi = akun => writeJSON('jastip_sesi', {
  username: akun.username, role: akun.role
});
const keluar = async () => {
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch (_) {
    // Tetap lanjut logout di frontend meskipun request server gagal.
  }
  localStorage.removeItem('jastip_sesi');
  localStorage.removeItem('jastip_admin_session');
  location.replace('masuk.html');
};

// ===== Pendaftaran =====
const formDaftar = $('#form-daftar');
if (formDaftar) {
  formDaftar.addEventListener('submit', async e => {
    e.preventDefault();
    const f = formDaftar.elements;
    const username = f.namedItem('username').value.trim();
    const password = f.namedItem('password').value;
    const password2 = f.namedItem('password2').value;
    const role = f.namedItem('role').value;
    const error = $('#err-daftar');

    if (!username || !password || !password2) {
      error.textContent = 'Semua kolom wajib diisi.'; error.hidden = false; return;
    }
    if (!/^([a-zA-Z0-9_.]){3,20}$/.test(username)) {
      error.textContent = 'Username harus 3–20 karakter.'; error.hidden = false; return;
    }
    if (password.length < 6) {
      error.textContent = 'Kata sandi minimal 6 karakter.'; error.hidden = false; return;
    }
    if (password !== password2) {
      error.textContent = 'Konfirmasi kata sandi tidak cocok.'; error.hidden = false; return;
    }

    try {
      await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, password, role }) });
      localStorage.setItem('jastip_pending_username', username);
      location.href = 'verifikasi.html';
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    }
  });
}

// ===== Login =====
const formMasuk = $('#form-masuk');
if (formMasuk) {
  formMasuk.addEventListener('submit', async e => {
    e.preventDefault();
    const f = formMasuk.elements;
    const username = f.namedItem('username').value.trim();
    const password = f.namedItem('password').value;
    const error = $('#err-masuk');

    try {
      const result = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      simpanSesi(result.user);
      if (!result.user.verified) {
        localStorage.setItem('jastip_pending_username', result.user.username);
        location.href = 'verifikasi.html';
        return;
      }
      location.href = result.user.role === 'penjual' ? 'toko-penjual.html' : 'index.html';
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    }
  });
}

// ===== Verifikasi mahasiswa saat pendaftaran =====
const formVerifikasi = $('#form-verifikasi');
const inputKTM = $('#foto-ktm');
if (formVerifikasi) {
  const usernamePending = localStorage.getItem('jastip_pending_username');
  const account = ambilAkun().find(a => a.username === usernamePending);
  if (!account || account.verified) {
    location.replace('masuk.html');
  } else {
    let oldRequest = readJSON('jastip_pengajuan_' + account.username, null);
    if (oldRequest?.status === 'Menunggu verifikasi') {
      formVerifikasi.hidden = true;
      const status = $('#status-verifikasi');
      if (status) {
        status.hidden = false;
        $('#label-status').textContent = oldRequest.status;
        $('#detail-verifikasi').textContent =
          `Halo, ${oldRequest.nama}! Pengajuan verifikasi kamu sudah diterima. Silakan menunggu admin memverifikasi akun kamu.`;
      }
    } else if (oldRequest?.status === 'Ditolak') {
      $('#err-verifikasi').textContent = 'Pengajuan sebelumnya ditolak: ' + (oldRequest.catatan || 'Silakan periksa kembali data dan ajukan ulang.');
      $('#err-verifikasi').hidden = false;
    }

    if (inputKTM) inputKTM.addEventListener('change', () => {
      const file = inputKTM.files[0];
      $('#nama-file-ktm').textContent = file ? file.name : 'Belum ada file dipilih';
    });

    $('#ubah-verifikasi')?.addEventListener('click', () => {
      formVerifikasi.hidden = false;
      $('#status-verifikasi').hidden = true;
      if (oldRequest) {
        formVerifikasi.elements.namedItem('nama').value = oldRequest.nama || '';
        formVerifikasi.elements.namedItem('nim').value = oldRequest.nim || '';
        $('#nama-file-ktm').textContent = oldRequest.fileName || 'Pilih foto KTM';
      }
    });

    formVerifikasi.addEventListener('submit', async e => {
      e.preventDefault();
      const f = formVerifikasi.elements;
      const nama = f.namedItem('nama').value.trim();
      const nim = f.namedItem('nim').value.trim();
      const file = inputKTM?.files[0];
      const error = $('#err-verifikasi');
      let message = '';
      if (!nama || !nim) message = 'Semua data mahasiswa wajib diisi.';
      else if (!/^[0-9]+$/.test(nim)) message = 'NIM harus berupa angka.';
      else if (!file && !oldRequest?.fileName) message = 'Silakan unggah foto KTM.';
      else if (file && !file.type.startsWith('image/')) message = 'Dokumen harus berupa gambar.';
      else if (file && file.size > 2*1024*1024) message = 'Ukuran foto maksimal 2 MB.';
      if (message) {
        error.textContent = message; error.hidden = false; return;
      }
      
let ktmData = oldRequest?.ktmData || '';

if (file) {
  ktmData = await new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(
      new Error('Gagal membaca foto KTM.')
    );

    reader.readAsDataURL(file);
  });
}

const request = {
  username: account.username,
  nama,
  nim,
  fileName: file ? file.name : oldRequest.fileName,
  ktmData,
  status: 'Menunggu verifikasi',
  tanggal: new Date().toLocaleDateString('id-ID'),
  catatan: ''
};

      
writeJSON('jastip_pengajuan_' + account.username, request);

// Perbarui data pengajuan yang sedang aktif
oldRequest = request;

// Sembunyikan formulir
formVerifikasi.hidden = true;

// Tampilkan status pengajuan
const status = $('#status-verifikasi');
status.hidden = false;

$('#label-status').textContent = 'Menunggu verifikasi';

$('#detail-verifikasi').textContent =
  'Pengajuan kamu sudah berhasil dikirim. Menunggu admin memverifikasi akun kamu.';

// Ubah judul dan keterangan status
status.querySelector('h3').textContent =
  'Pengajuan Berhasil Dikirim!';

status.querySelector('p').textContent =
  'Data kamu sudah diterima. Silakan tunggu admin memeriksa pengajuan verifikasi mahasiswa.';

// Sembunyikan tombol ubah selama menunggu
$('#ubah-verifikasi').hidden = true;

    });
  }
}

// ===== Data layanan demo =====
const LAYANAN = [
  {id:'maya-nasgor',toko:'Maya',nama:'Nasi Goreng',ket:'Porsi pas dan lezat',kategori:'Kuliner',ikon:'utensils',tone:'',harga:10000,link:'katalog.html',item:'Nasi Goreng Telur Suwir Komplit',status:'Menunggu pembayaran',merchant:'MAYA KULINER & CAMILAN',no:'#ORD-2026-090',kembali:'katalog.html',tahap:0,wa:'6281234567890'}
];

// ===== Data toko dan layanan milik penjual =====
const keyToko = username => 'jastip_toko_' + username;
const keyLayanan = username => 'jastip_layanan_' + username;
const ambilToko = username => readJSON(keyToko(username), null);
const ambilLayananPenjual = username => readJSON(keyLayanan(username), []);
const simpanLayananPenjual = (username, data) => writeJSON(keyLayanan(username), data);
const semuaLayananPenjual = () => ambilAkun()
  .filter(a => a.role === 'penjual' && a.verified)
  .flatMap(a => {
    const toko = ambilToko(a.username);
    if (!toko) return [];
    return ambilLayananPenjual(a.username).map(l => ({
      ...l, owner: a.username, toko: toko.nama, merchant: toko.nama.toUpperCase(),
      link: 'toko-publik.html?username=' + encodeURIComponent(a.username),
      kembali: 'toko-publik.html?username=' + encodeURIComponent(a.username),
      item: l.nama, status: 'Menunggu pembayaran', tahap: 0,
      wa: normalisasiWA(toko.whatsapp), ket: l.deskripsi, ikon: 'bag', tone: '', mulai: false
    }));
  });
const semuaLayanan = () => [...LAYANAN, ...semuaLayananPenjual()];
const rupiahAngka = value => Number(String(value || '').replace(/\D/g, '')) || 0;
const normalisasiWA = value => { let n = String(value || '').replace(/\D/g, ''); if (n.startsWith('0')) n = '62' + n.slice(1); else if (n.startsWith('8')) n = '62' + n; return n; };

const renderIcons = root => $$('i[data-i]',root).forEach(el => {
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[el.dataset.i] || ''}"/></svg>`;
});

// ===== Beranda: filter budget dan harga =====
const listLayanan = $('#list-layanan');
if (listLayanan) {
  const budget = $('[data-rupiah]', $('.budget'));
  const render = () => {
    const saldo = Number((budget?.value || '').replace(/\D/g,''));
    const sort = $('.seg button.on')?.dataset.sort || 'asc';
    const hasil = semuaLayanan().filter(l => !saldo || l.harga <= saldo)
      .sort((a,b) => sort === 'asc' ? a.harga-b.harga : b.harga-a.harga);
    listLayanan.innerHTML = hasil.map(l => `<a class="vcard" href="${l.link}">
      <div class="img ${l.tone}"><span class="tag">${esc(l.kategori)}</span><span class="ic"><i data-i="${l.ikon}"></i></span></div>
      <div class="body"><h3>${esc(l.toko)} – ${esc(l.nama)}</h3><p>${esc(l.ket)}</p><b>${l.mulai?'Mulai ':''}Rp ${rp(l.harga)}</b></div></a>`).join('');
    renderIcons(listLayanan);
    if ($('#kosong-layanan')) $('#kosong-layanan').hidden = hasil.length > 0;
  };
  budget?.addEventListener('input',render);
  $$('.seg button').forEach(b=>b.addEventListener('click',render));
  render();
}

// ===== Drawer, nama pengguna, logout =====
const drawer = $('#drawer'), scrim = $('#scrim');
if (drawer && scrim) new MutationObserver(() =>
  scrim.classList.toggle('open',drawer.classList.contains('open'))
).observe(drawer,{attributes:true,attributeFilter:['class']});
const session = ambilSesi();
const drawerOrders = $('.drawer .order');
if (session) {
  const welcome = $('.welcome small');
  if (welcome) welcome.textContent = 'Halo, ' + session.username;
  const who = $('.who b');
  if (who) who.textContent = session.username;
  const avatar = $('.who .av');
  if (avatar) avatar.textContent = session.username.charAt(0).toUpperCase();
}
if (drawerOrders) {
  const isSeller = session?.role === 'penjual';
  drawerOrders.hidden = !isSeller;
  if (isSeller) {
    const activeOrders = readJSON('jastip_pesanan', []).filter(o =>
      o.owner === session.username && [1, 2].includes(Number(o.tahap))
    );
    const count = drawerOrders.querySelector('.tag');
    const summary = drawerOrders.querySelector('.in b');
    if (count) count.textContent = activeOrders.length + ' BARU';
    if (summary) summary.textContent = activeOrders.length
      ? 'Ada ' + activeOrders.length + ' pesanan untuk tokomu'
      : 'Belum ada pesanan baru';
  }
}
$$('a[href="masuk.html"]').filter(a => /LOGOUT/i.test(a.textContent)).forEach(a =>
  a.addEventListener('click',e=>{e.preventDefault();keluar();})
);

// ===== Katalog search =====
$('#cari')?.addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase(); let count=0;
  $$('[data-mitra]').forEach(card=>{
    const match=!q || (card.textContent+' '+(card.dataset.cariEkstra||'')).toLowerCase().includes(q);
    card.hidden=!match; if(match) count++;
  });
  if($('#kosong-cari')) $('#kosong-cari').hidden=count>0;
});

const dynamicCatalog = $('#katalog-toko-baru');
if (dynamicCatalog) {
  const cards = ambilAkun().filter(a => a.role === 'penjual' && a.verified && ambilToko(a.username));
  dynamicCatalog.innerHTML = cards.map(a => {
    const store = ambilToko(a.username);
    const services = ambilLayananPenjual(a.username);
    return `<article class="vcard2" data-mitra data-cari-ekstra="${esc(store.kategori)} ${esc(store.deskripsi)}"><div class="row"><span class="ic"><i data-i="store"></i></span><b>${esc(store.nama)}</b></div><p>${esc(store.deskripsi)}</p><div class="sv"><h4>Layanan tersedia:</h4>${services.length ? services.slice(0,4).map(l=>`<div><span>${esc(l.nama)}</span><b>Rp ${rp(l.harga)}</b></div>`).join('') : '<small>Belum ada layanan</small>'}</div><a class="btn flat block" href="toko-publik.html?username=${encodeURIComponent(a.username)}">Lihat Etalase</a></article>`;
  }).join('');
  renderIcons(dynamicCatalog);
}

// ===== Preview layanan =====
const nm=$('[data-nama]'), hg=$('[data-harga]');
nm?.addEventListener('input',()=>{if($('[data-prev-nama]')) $('[data-prev-nama]').textContent=nm.value||'Nama layanan';});
hg?.addEventListener('input',()=>{if($('[data-prev-harga]')) $('[data-prev-harga]').textContent=hg.value||'0';});

// ===== Kelola katalog: modal hapus =====
let deleteTarget=null;
$$('[data-hapus]').forEach(btn=>btn.addEventListener('click',()=>{
  deleteTarget=btn.closest('.manage-item'); $('#modal')?.classList.add('open');
}));
$('#ya-hapus')?.addEventListener('click',()=>{
  deleteTarget?.remove(); deleteTarget=null; $('#modal')?.classList.remove('open');
  const n=$$('.manage-item').length; $$('[data-count]').forEach(el=>el.textContent=n);
});
$$('.check input').forEach(c=>c.addEventListener('change',()=>{
  if($('#selesai')) $('#selesai').textContent=$$('.check input:checked').length;
}));

// ===== Pembayaran: isi data dan simulasi payment gateway =====
if ($('[data-pay]')) {
  const id=new URLSearchParams(location.search).get('item');
  const service=semuaLayanan().find(x=>x.id===id);
  if (!service) {
    alert('Produk tidak ditemukan atau sudah dihapus.');
    location.replace('katalog.html');
  } else {
    if (!service.no || service.no.startsWith('#NEW')) service.no = '#ORD-' + Date.now().toString().slice(-8);
    const values={toko:service.merchant || service.toko || 'Penjual',
      no:service.no,item:service.item,status:service.status,total:rp(service.harga),merchant:service.merchant,
      kembali:service.kembali,lacak:'lacak-pesanan.html?no='+service.no.slice(1)};
    $$('[data-pay]').forEach(el=>{
      const key=el.dataset.pay;
      if(key==='kembali'||key==='lacak') el.href=values[key];
      else if(key in values) el.textContent=values[key];
    });
    document.title='Pembayaran '+service.no+' - Jastip UIN';
    $('#btn-bayar-simulasi')?.addEventListener('click',()=>{
      const orders=readJSON('jastip_pesanan',[]);
      if(!orders.some(o=>o.no===service.no)){
        orders.push({...service,pembeli:session?.username||'Pengunjung',status:'Pembayaran berhasil (simulasi)',tahap:1,tanggal:new Date().toLocaleDateString('id-ID')});
        writeJSON('jastip_pesanan',orders);
      }
      alert('Pembayaran simulasi berhasil. Pesanan tersimpan.');
      location.href='lacak-pesanan.html?no='+service.no.slice(1);
    });
  }
}

// ===== Lacak pesanan =====
const formLacak=$('#form-lacak');
if(formLacak){
  const steps=[['Pesanan dibuat','Nomor pesanan sudah terbit'],['Pembayaran dikonfirmasi','Pembayaran simulasi berhasil'],['Sedang diproses','Pesanan sedang dikerjakan penjual'],['Siap diambil','Ambil di titik temu yang disepakati'],['Selesai','Pesanan sudah diterima']];
  let active=null;
  const show=order=>{
    active=order;
    const info={no:order.no,toko:order.merchant || order.toko || 'Penjual',item:order.item,total:rp(order.harga),status:order.status||steps[order.tahap||0][0]};
    $$('[data-lacak]').forEach(el=>el.textContent=info[el.dataset.lacak]||'');
    $('#tahap-lacak').innerHTML=steps.map(([title,desc],i)=>{
      const stage=Number(order.tahap||0), cls=i<stage?'done':i===stage?'now':'';
      return `<li class="${cls}"><span class="dot">${i<stage?'✓':''}</span><div><b>${title}</b><small>${i>stage?'Menunggu':desc}</small></div></li>`;
    }).join('');
    $('#btn-terima').hidden=Number(order.tahap||0)!==3;
    $('#hasil-lacak').hidden=false; $('#err-lacak').hidden=true;
    history.replaceState(null,'','?no='+order.no.replace('#',''));
  };
  const search=q=>{
    const normalized='#'+q.trim().toUpperCase().replace(/^#/,'');
    const orders=readJSON('jastip_pesanan',[]);
    const found=orders.find(o=>o.no===normalized)||LAYANAN.find(o=>o.no===normalized);
    if(found) show(found);
    else {
      $('#hasil-lacak').hidden=true;
      $('#err-lacak').textContent=q.trim()?'Nomor pesanan tidak ditemukan.':'Masukkan nomor pesanan terlebih dahulu.';
      $('#err-lacak').hidden=false;
    }
  };
  formLacak.addEventListener('submit',e=>{e.preventDefault();search($('#no-pesanan').value);});
  $('#btn-terima')?.addEventListener('click',()=>{
    if(!active)return;
    active.tahap=4; active.status='Selesai';
    const orders=readJSON('jastip_pesanan',[]);
    const index=orders.findIndex(o=>o.no===active.no);
    if(index>=0){orders[index]=active;writeJSON('jastip_pesanan',orders);}
    show(active);
  });
  const initial=new URLSearchParams(location.search).get('no');
  if(initial){$('#no-pesanan').value=initial;search(initial);}
}

// ===== Login admin dan dashboard =====
const ADMIN_DEMO = { username: 'admin', password: 'admin123' };
const adminLoginForm = $('#form-admin-login');
if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const username = adminLoginForm.elements.namedItem('username').value.trim();
    const password = adminLoginForm.elements.namedItem('password').value;
    const error = $('#err-admin-login');
    try {
      await api('/api/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      writeJSON('jastip_admin_session', { username, loginAt: Date.now() });
      location.href = 'admin.html';
    } catch (err) {
      error.textContent = err.message || 'Username atau password admin tidak sesuai.';
      error.hidden = false;
    }
  });
}
const adminList = $('#admin-pengajuan');
if (adminList) {
  const adminSession = readJSON('jastip_admin_session', null);
  if (!adminSession || adminSession.username !== ADMIN_DEMO.username) {
    location.replace('admin-login.html');
  } else {
    const accounts = ambilAkun();
    const requests = accounts.map(a => readJSON('jastip_pengajuan_' + a.username, null)).filter(Boolean);
    const orders = readJSON('jastip_pesanan', []);
    if ($('#admin-total-akun')) $('#admin-total-akun').textContent = accounts.length;
    if ($('#admin-total-pesanan')) $('#admin-total-pesanan').textContent = orders.length;
    if ($('#admin-total-pending')) $('#admin-total-pending').textContent = requests.filter(r => r.status === 'Menunggu verifikasi').length;
    adminList.innerHTML = requests.length ? requests.map(r => `
      <article class="admin-card">
        <div class="row between"><b>${esc(r.nama)}</b><span class="verify-badge">${esc(r.status)}</span></div>
        <p><b>Username:</b> ${esc(r.username)}<br><b>NIM:</b> ${esc(r.nim)}<br><b>Dokumen:</b> ${esc(r.fileName || '-')}<br><b>Tanggal:</b> ${esc(r.tanggal || '-')}</p>
        ${r.ktmData ? `
  <div class="admin-ktm">
    <b>Foto KTM:</b>
    <a href="${r.ktmData}" target="_blank" rel="noopener">
      <img
        src="${r.ktmData}"
        alt="Foto KTM ${esc(r.nama)}"
        class="admin-ktm-image"
      >
    </a>
  </div>
` : '<p class="admin-muted">Foto KTM belum tersedia.</p>'}
        ${r.status === 'Menunggu verifikasi' ? `<div class="row"><button class="btn dark" data-approve="${esc(r.username)}">Setujui</button><button class="btn danger" data-reject="${esc(r.username)}">Tolak</button></div>` : ''}
        ${r.status === 'Ditolak' ? `<p class="admin-muted">Catatan: ${esc(r.catatan || '-')}</p>` : ''}
      </article>`).join('') : '<p class="empty">Belum ada pengajuan verifikasi.</p>';
    $$('[data-approve]').forEach(btn => btn.addEventListener('click', () => {
      const username = btn.dataset.approve;
      const list = ambilAkun(); const user = list.find(a => a.username === username);
      if (user) { user.verified = true; simpanAkun(list); }
      const req = readJSON('jastip_pengajuan_' + username, {});
      req.status = 'Terverifikasi'; req.catatan = 'Disetujui admin (simulasi)';
      writeJSON('jastip_pengajuan_' + username, req);
      alert('Akun ' + username + ' berhasil diverifikasi.'); location.reload();
    }));
    $$('[data-reject]').forEach(btn => btn.addEventListener('click', () => {
      const username = btn.dataset.reject;
      const note = prompt('Masukkan alasan penolakan:', 'Dokumen perlu diperiksa kembali.');
      if (note === null) return;
      const req = readJSON('jastip_pengajuan_' + username, {});
      req.status = 'Ditolak'; req.catatan = note;
      writeJSON('jastip_pengajuan_' + username, req);
      alert('Pengajuan ditolak. Pengguna dapat mengajukan ulang.'); location.reload();
    }));
    if ($('#admin-daftar-pesanan')) $('#admin-daftar-pesanan').innerHTML = orders.length ? orders.map(o => `<p class="admin-review"><b>${esc(o.no)}</b> — ${esc(o.item)}<br>Rp ${rp(o.harga)} · ${esc(o.status)}</p>`).join('') : '<p class="empty">Belum ada transaksi simulasi.</p>';
  }
}
$('#admin-logout')?.addEventListener('click', async () => {
  await keluar();
});

// ===== Rating dan ulasan per toko =====
const reviewForm = $('#form-ulasan');
const reviewList = $('#daftar-ulasan');
const reviewParams = new URLSearchParams(location.search);
const reviewStore = reviewParams.get('store') || '';
const reviewProductId = reviewParams.get('item') || '';
const reviewProduct = reviewStore && reviewProductId
  ? ambilLayananPenjual(reviewStore).find(service => service.id === reviewProductId)
  : null;
const reviewBack = $('.verify-header .verify-back');
if (reviewForm && reviewBack) {
  reviewBack.href = reviewStore
    ? 'toko-publik.html?username=' + encodeURIComponent(reviewStore)
    : 'katalog.html';
}
const reviewHeading = $('.verify-intro h2');
if (reviewForm && reviewHeading) {
  reviewHeading.textContent = reviewProduct
    ? 'Nilai ' + reviewProduct.nama
    : 'Pilih produk untuk dinilai';
}
if (reviewForm && !reviewProduct) reviewForm.hidden = true;
const loadReviews = () => {
  if (!reviewProduct) {
    if (reviewList) reviewList.innerHTML = '<p class="empty">Buka ulasan dari produk yang ingin kamu nilai.</p>';
    return;
  }
  const allReviews = readJSON('jastip_ulasan', []);
  let addedIds = false;
  allReviews.forEach(review => {
    if (!review.id) {
      review.id = 'review-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      addedIds = true;
    }
  });
  if (addedIds) writeJSON('jastip_ulasan', allReviews);
  const reviews = allReviews.filter(r =>
    r.store === reviewStore && r.productId === reviewProductId
  );
  if (reviewList) reviewList.innerHTML = reviews.length ? reviews.map(r => `
    <article class="review-card"><div class="row between"><b>${esc(r.nama)}</b><span class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span></div><p>${esc(r.komentar)}</p><small>${esc(r.tanggal)}</small>${session && (r.username || r.nama) === session.username ? `<div class="review-actions"><button type="button" class="btn danger review-delete" data-hapus-ulasan="${esc(r.id)}"><i data-i="trash"></i> Hapus ulasan</button></div>` : ''}</article>`).join('') : '<p class="empty">Belum ada ulasan untuk produk ini.</p>';
  if (reviewList) renderIcons(reviewList);
};
if (reviewForm) {
  loadReviews();
  reviewForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!reviewProduct) return;
    const rating = Number(reviewForm.elements.namedItem('rating').value);
    const komentar = reviewForm.elements.namedItem('komentar').value.trim();
    if (!session) { alert('Silakan login terlebih dahulu untuk memberikan ulasan.'); location.href = 'masuk.html'; return; }
    if (session.role !== 'pembeli') { alert('Ulasan hanya dapat diberikan melalui akun pembeli.'); return; }
    if (!rating || rating < 1 || rating > 5 || !komentar) { alert('Pilih rating dan isi komentar.'); return; }
    const reviews = readJSON('jastip_ulasan', []);
    reviews.unshift({ id: 'review-' + Date.now() + '-' + Math.random().toString(36).slice(2), store: reviewStore, productId: reviewProductId, username: session.username, nama: session.username, rating, komentar, tanggal: new Date().toLocaleDateString('id-ID') });
    writeJSON('jastip_ulasan', reviews);
    reviewForm.reset(); loadReviews(); alert('Terima kasih, ulasan berhasil disimpan.');
  });
}
reviewList?.addEventListener('click', e => {
  const button = e.target.closest('[data-hapus-ulasan]');
  if (!button || !session || !reviewProduct) return;
  const reviews = readJSON('jastip_ulasan', []);
  const review = reviews.find(r => r.id === button.dataset.hapusUlasan);
  if (!review || review.store !== reviewStore || review.productId !== reviewProductId || (review.username || review.nama) !== session.username) {
    alert('Kamu hanya dapat menghapus ulasan yang kamu kirim sendiri.');
    return;
  }
  if (!confirm('Hapus ulasan ini?')) return;
  writeJSON('jastip_ulasan', reviews.filter(r => r.id !== review.id));
  loadReviews();
});
loadReviews();

// ===== Pembuatan dan pengelolaan toko penjual =====
const requireSeller = () => {
  const current = ambilSesi();
  if (!current || current.role !== 'penjual') { alert('Silakan login menggunakan akun penjual.'); location.href = 'masuk.html'; return null; }
  const account = ambilAkun().find(a => a.username === current.username);
  if (!account || !account.verified) { alert('Akun penjual harus terverifikasi terlebih dahulu.'); location.href = 'masuk.html'; return null; }
  return current;
};
const storeForm = $('#form-buat-toko');
if (storeForm) {
  const current = requireSeller();
  if (current) {
    const oldStore = ambilToko(current.username);
    if (oldStore) {
      ['nama','kategori','deskripsi','whatsapp','lokasi'].forEach(k => { if (storeForm.elements.namedItem(k)) storeForm.elements.namedItem(k).value = oldStore[k] || ''; });
    }
    storeForm.addEventListener('submit', e => {
      e.preventDefault(); const f = storeForm.elements;
      const data = {
        owner: current.username,
        nama: f.namedItem('nama').value.trim(), kategori: f.namedItem('kategori').value,
        deskripsi: f.namedItem('deskripsi').value.trim(), whatsapp: f.namedItem('whatsapp').value.trim(),
        lokasi: f.namedItem('lokasi').value.trim(), dibuat: oldStore?.dibuat || new Date().toISOString()
      };
      if (!data.nama || !data.kategori || !data.deskripsi || !data.whatsapp) { alert('Lengkapi nama toko, kategori, deskripsi, dan WhatsApp.'); return; }
      writeJSON(keyToko(current.username), data);
      alert('Profil toko berhasil disimpan.'); location.href = 'toko-penjual.html';
    });
  }
}

const sellerPage = $('#seller-dashboard');
if (sellerPage) {
  const current = requireSeller();
  if (current) {
    const store = ambilToko(current.username);
    const services = ambilLayananPenjual(current.username);
    const setup = $('#seller-no-store'); const content = $('#seller-has-store');
    if (!store) { if (setup) setup.hidden = false; if (content) content.hidden = true; }
    else {
      if (setup) setup.hidden = true; if (content) content.hidden = false;
      $('#seller-store-name').textContent = store.nama;
      $('#seller-store-desc').textContent = store.deskripsi;
      $('#seller-store-category').textContent = store.kategori;
      $('#seller-service-count').textContent = services.length;
      const publicUrl = 'toko-publik.html?username=' + encodeURIComponent(current.username);
      $$('[data-store-link]').forEach(a => a.href = publicUrl);
      const list = $('#seller-service-list');
      if (list) list.innerHTML = services.length ? services.map(l => `<article class="mitem"><span class="ic"><i data-i="bag"></i></span><div class="grow"><b>${esc(l.nama)}</b><br><small>Rp ${rp(l.harga)} ${esc(l.satuan || '')}</small></div><a class="btn flat" href="edit-layanan.html?id=${encodeURIComponent(l.id)}">Edit</a></article>`).join('') : '<p class="empty">Belum ada layanan. Tambahkan layanan pertamamu.</p>';
      renderIcons(list || document);
    }
  }
}

const serviceForm = $('#form-tambah-layanan');
if (serviceForm) {
  const current = requireSeller();
  if (current) {
    if (!ambilToko(current.username)) { alert('Buat profil toko terlebih dahulu.'); location.href = 'buat-toko.html'; }
    serviceForm.addEventListener('submit', e => {
      e.preventDefault(); const f = serviceForm.elements;
      const data = { id: 'svc-' + current.username + '-' + Date.now(), owner: current.username, nama: f.namedItem('nama').value.trim(), kategori: f.namedItem('kategori').value,
        deskripsi: f.namedItem('deskripsi').value.trim(), harga: rupiahAngka(f.namedItem('harga').value), satuan: f.namedItem('satuan').value.trim() };
      if (!data.nama || !data.kategori || !data.deskripsi || data.harga <= 0) { alert('Lengkapi nama, kategori, deskripsi, dan harga yang valid.'); return; }
      const services = ambilLayananPenjual(current.username); services.push(data); simpanLayananPenjual(current.username, services);
      alert('Layanan berhasil ditambahkan ke tokomu.'); location.href = 'toko-penjual.html';
    });
  }
}

const editServiceForm = $('#form-edit-layanan');
if (editServiceForm) {
  const current = requireSeller();
  if (current) {
    const id = new URLSearchParams(location.search).get('id');
    let services = ambilLayananPenjual(current.username);
    const item = services.find(x => x.id === id);
    if (!item) { alert('Layanan tidak ditemukan.'); location.href = 'kelola-katalog.html'; }
    else {
      ['nama','kategori','deskripsi','harga','satuan'].forEach(k => { if (editServiceForm.elements.namedItem(k)) editServiceForm.elements.namedItem(k).value = item[k] ?? ''; });
      editServiceForm.addEventListener('submit', e => {
        e.preventDefault(); const f = editServiceForm.elements;
        item.nama = f.namedItem('nama').value.trim(); item.kategori = f.namedItem('kategori').value;
        item.deskripsi = f.namedItem('deskripsi').value.trim(); item.harga = rupiahAngka(f.namedItem('harga').value); item.satuan = f.namedItem('satuan').value.trim();
        if (!item.nama || !item.deskripsi || item.harga <= 0) { alert('Periksa kembali data layanan.'); return; }
        simpanLayananPenjual(current.username, services); alert('Layanan berhasil diperbarui.'); location.href = 'kelola-katalog.html';
      });
    }
  }
}

const manageList = $('#seller-manage-list');
if (manageList) {
  const current = requireSeller();
  if (current) {
    const services = ambilLayananPenjual(current.username);
    manageList.innerHTML = services.length ? services.map(l => `<article class="mitem manage-item"><span class="ic"><i data-i="bag"></i></span><div class="grow"><b>${esc(l.nama)}</b><br><small>Rp ${rp(l.harga)} ${esc(l.satuan || '')}</small></div><a class="btn flat" href="edit-layanan.html?id=${encodeURIComponent(l.id)}">Edit</a><button class="del" data-delete-service="${esc(l.id)}" aria-label="Hapus produk ${esc(l.nama)}" title="Hapus produk"><i data-i="trash"></i></button></article>`).join('') : '<p class="empty">Belum ada layanan untuk dikelola.</p>';
    renderIcons(manageList);
    $$('[data-delete-service]').forEach(btn => btn.addEventListener('click', () => {
      const ownedServices = ambilLayananPenjual(current.username);
      const target = ownedServices.find(x => x.id === btn.dataset.deleteService);
      if (!target || (target.owner && target.owner !== current.username)) {
        alert('Kamu hanya dapat menghapus produk milik tokomu sendiri.');
        return;
      }
      if (!confirm('Hapus layanan ini dari tokomu?')) return;
      simpanLayananPenjual(current.username, ownedServices.filter(x => x.id !== target.id)); location.reload();
    }));
    $$('[data-count]').forEach(el => el.textContent = services.length);
  }
}

const sellerOrders = $('#seller-order-list');
if (sellerOrders) {
  const current = requireSeller();
  if (current) {
    const renderOrders = () => {
      const orders = readJSON('jastip_pesanan', []).filter(o => o.owner === current.username);
      sellerOrders.innerHTML = orders.length ? orders.map(order => {
        const stage = Number(order.tahap || 0);
        const nextLabel = stage === 1 ? 'Mulai diproses' : stage === 2 ? 'Tandai siap diambil' : '';
        return `<article class="admin-card">
          <div class="row between"><b>${esc(order.no)}</b><span class="verify-badge">${esc(order.status || 'Pesanan diterima')}</span></div>
          <p><b>Produk:</b> ${esc(order.item)}<br><b>Pembeli:</b> ${esc(order.pembeli || 'Pengunjung')}<br><b>Total:</b> Rp ${rp(order.harga)}<br><b>Tanggal:</b> ${esc(order.tanggal || '-')}</p>
          ${nextLabel ? `<button type="button" class="btn dark" data-next-order="${esc(order.no)}">${nextLabel}</button>` : ''}
        </article>`;
      }).join('') : '<p class="empty">Belum ada pesanan untuk tokomu.</p>';
    };
    renderOrders();
    sellerOrders.addEventListener('click', e => {
      const button = e.target.closest('[data-next-order]');
      if (!button) return;
      const orders = readJSON('jastip_pesanan', []);
      const order = orders.find(o => o.no === button.dataset.nextOrder && o.owner === current.username);
      if (!order) {
        alert('Pesanan tidak ditemukan atau bukan milik tokomu.');
        return;
      }
      if (Number(order.tahap) === 1) {
        order.tahap = 2;
        order.status = 'Sedang diproses';
      } else if (Number(order.tahap) === 2) {
        order.tahap = 3;
        order.status = 'Siap diambil';
      } else {
        return;
      }
      writeJSON('jastip_pesanan', orders);
      renderOrders();
    });
  }
}

const publicStore = $('#public-store');
if (publicStore) {
  const username = new URLSearchParams(location.search).get('username');
  const store = username ? ambilToko(username) : null;
  if (!store) { publicStore.innerHTML = '<p class="empty">Toko tidak ditemukan.</p>'; }
  else {
    $('#public-store-name').textContent = store.nama;
    $('#public-store-desc').textContent = store.deskripsi;
    $('#public-store-category').textContent = store.kategori;
    $('#public-store-location').textContent = store.lokasi || 'Lokasi belum ditambahkan';
    const services = ambilLayananPenjual(username);
    const list = $('#public-store-services');
    list.innerHTML = services.length ? services.map(l => `<article class="pcard"><div class="pv"><i data-i="bag"></i><span class="pill">${esc(l.kategori)}</span></div><h3>${esc(l.nama)}</h3><p>${esc(l.deskripsi)}</p><div><span class="price">Rp ${rp(l.harga)}</span></div><a class="btn" href="pembayaran.html?item=${encodeURIComponent(l.id)}">Pesan</a><a class="btn flat review-link" href="ulasan.html?store=${encodeURIComponent(username)}&amp;item=${encodeURIComponent(l.id)}">Lihat &amp; beri ulasan</a></article>`).join('') : '<p class="empty">Toko ini belum memiliki layanan.</p>';
    renderIcons(list);
    const wa = $('#public-store-wa'); if (wa) wa.href = 'https://wa.me/' + normalisasiWA(store.whatsapp);
  }
}

// ===== Timer pembayaran (jika elemen tersedia) =====
if($('#t')){
  let seconds=898;
  const timer=setInterval(()=>{
    if(seconds>0)seconds--;
    $('#t').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    if(seconds===0)clearInterval(timer);
  },1000);
}
