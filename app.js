const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString('id-ID');
const rp = n => n >= 1e9 ? 'Rp ' + fmt(+(n / 1e9).toFixed(2)) + ' M'
  : n >= 1e6 ? 'Rp ' + fmt(+(n / 1e6).toFixed(1)) + ' jt' : 'Rp ' + fmt(n);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const show = (k, v) => k === 'gmv' ? rp(v) : fmt(v);

let data = [], sortKey = 'gmv', sortDir = -1;

const map = L.map('map').setView([-2.5, 118], 5);
L.maplibreGL({ style: 'https://tiles.openfreemap.org/styles/positron' }).addTo(map);
map.attributionControl.addAttribution('OpenFreeMap &copy; OpenMapTiles, data &copy; OpenStreetMap');
const layer = L.layerGroup().addTo(map);

function group(rows, key) {
  const out = {};
  rows.forEach(r => {
    const g = out[r[key]] ||= { name: r[key], propinsi: r.propinsi, lat: r.latitude, lng: r.longitude, total_order: 0, qty: 0, gmv: 0 };
    g.total_order += r.total_order; g.qty += r.qty; g.gmv += r.gmv;
  });
  return Object.values(out);
}

function fill(id, label, values) {
  const old = $(id).value;
  $(id).innerHTML = `<option value="">${label}</option>` +
    [...new Set(values)].sort().map(v => `<option>${esc(v)}</option>`).join('');
  if (values.includes(old)) $(id).value = old;
}

function bars(el, items, m) {
  const max = Math.max(...items.map(i => i[m]), 1);
  $(el).innerHTML = items.map(i =>
    `<div class="row"><span>${esc(i.name)}</span><span><i style="display:block;width:${i[m] / max * 100}%"></i></span><span>${show(m, i[m])}</span></div>`
  ).join('') || 'Tidak ada data untuk filter ini.';
}

function render(zoom) {
  const p = $('propinsi').value, k = $('kota').value, c = $('category').value, m = $('metric').value;
  const rows = data.filter(r => (!p || r.propinsi === p) && (!k || r.kota === k) && (!c || r.category === c));
  const cities = group(rows, 'kota').sort((a, b) => b[m] - a[m]);

  const sum = key => rows.reduce((s, r) => s + r[key], 0);
  $('kOrder').textContent = fmt(sum('total_order'));
  $('kQty').textContent = fmt(sum('qty'));
  $('kGmv').textContent = rp(sum('gmv'));
  $('kKota').textContent = cities.length;

  layer.clearLayers();
  const max = cities.length ? cities[0][m] : 1;
  cities.forEach((x, i) => {
    const info = `<b>${esc(x.name)}</b><br>${esc(x.propinsi)}<br>Total order: ${fmt(x.total_order)}<br>Qty: ${fmt(x.qty)}<br>GMV: ${rp(x.gmv)}`;
    L.circleMarker([x.lat, x.lng], {
      radius: 5 + 25 * Math.sqrt(x[m] / max), color: '#fff', weight: 1,
      fillColor: i < 5 ? '#e0672b' : '#0f766e', fillOpacity: .75
    }).bindTooltip(info).bindPopup(info).addTo(layer);
  });
  if (zoom && cities.length) map.fitBounds(cities.map(x => [x.lat, x.lng]), { padding: [40, 40], maxZoom: 11 });

  bars('topKota', cities.slice(0, 10), m);
  bars('topCat', group(rows, 'category').sort((a, b) => b[m] - a[m]), m);

  $('tbody').innerHTML = [...rows]
    .sort((a, b) => sortDir * (typeof a[sortKey] === 'number' ? a[sortKey] - b[sortKey] : a[sortKey].localeCompare(b[sortKey])))
    .map(r => `<tr><td>${esc(r.propinsi)}</td><td>${esc(r.kota)}</td><td>${esc(r.category)}</td><td class="n">${fmt(r.total_order)}</td><td class="n">${fmt(r.qty)}</td><td class="n">Rp ${fmt(r.gmv)}</td></tr>`)
    .join('');
}

function start(rows) {
  data = rows.filter(r => r.kota && Number.isFinite(r.latitude));
  fill('propinsi', 'Semua propinsi', data.map(r => r.propinsi));
  fill('kota', 'Semua kota', data.map(r => r.kota));
  fill('category', 'Semua category', data.map(r => r.category));
  $('load').style.display = 'none';
  render(true);
}

const options = { header: true, dynamicTyping: true, skipEmptyLines: true, complete: res => start(res.data) };

// fetch hanya jalan lewat web server; jika dibuka langsung, pakai pilih file
fetch('data_penjualan.csv')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(text => Papa.parse(text, options))
  .catch(() => $('load').style.display = 'block');

$('file').onchange = e => e.target.files[0] && Papa.parse(e.target.files[0], options);
$('propinsi').onchange = () => {
  const p = $('propinsi').value;
  $('kota').value = '';
  fill('kota', 'Semua kota', data.filter(r => !p || r.propinsi === p).map(r => r.kota));
  render(true);
};
$('kota').onchange = $('category').onchange = () => render(true);
$('metric').onchange = () => render(false);
document.querySelectorAll('th').forEach(th => th.onclick = () => {
  sortDir = sortKey === th.dataset.k ? -sortDir : -1;
  sortKey = th.dataset.k;
  render(false);
});
