const $ = id => document.getElementById(id);
const yen = n => Math.round(n).toLocaleString('ja-JP') + '円';

// ===== ここを書き換えると、車種を変更できます =====
// name:車名 maker:メーカー grade:グレード p:価格(円) r:航続距離(km) text:説明
// photo:imagesフォルダーの写真名(大きい写真は 名前.jpg、小さい写真は 名前-s.jpg)
// by:撮影者 license:写真のライセンス source:写真の入手元
const BYSA = 'CC BY-SA 4.0', COMMONS = 'https://commons.wikimedia.org/wiki/File:';
const cars = [
  {name:'MODEL 3', maker:'テスラ', grade:'Premium RWD', p:5313000, r:594, text:'低く流れるルーフのセダン。', photo:'model-3', by:'Chanokchon', license:BYSA, source:COMMONS + '2023_Tesla_Model_3_Highland_Long_Range_AWD.jpg'},
  {name:'SEAL', maker:'BYD', grade:'標準グレード', p:4950000, r:640, text:'走りを重視した上級セダン。', photo:'seal', by:'Alexander-93', license:BYSA, source:COMMONS + 'BYD_Seal_IAA_2023_1X7A0501.jpg'},
  {name:'MODEL Y', maker:'テスラ', grade:'Premium RWD', p:5587000, r:547, text:'広い荷室を備えた電動SUV。', photo:'model-y', by:'Ethan Llamas', license:BYSA, source:COMMONS + 'Tesla_Model_Y_Juniper_Long_Range_AWD_Ultra_Red_03.jpg'},
  {name:'MODEL Y L', maker:'テスラ', grade:'3列シート', p:7490000, r:788, text:'3列シートを備えたロングボディ。', photo:'model-y-l', by:'Ethan Llamas', license:BYSA, source:COMMONS + 'Tesla_Model_Y_L_Premium_Long_Range_AWD_Diamond_Black_01.jpg'},
  {name:'SEALION 7', maker:'BYD', grade:'RWD', p:4983000, r:590, text:'クーペのような輪郭の電動SUV。', photo:'sealion-7', by:'Chanokchon', license:BYSA, source:COMMONS + '2024_BYD_Sealion_7_Performance_AWD.jpg'},
  {name:'DOLPHIN', maker:'BYD', grade:'Baseline', p:2992000, r:415, text:'街で扱いやすいコンパクトカー。', photo:'dolphin', by:'Alexander-93', license:BYSA, source:COMMONS + 'BYD_Dolphin_IAA_2023_1X7A0634.jpg'},
  {name:'RACCO', maker:'BYD', grade:'200', p:2145000, r:210, text:'両側電動スライドドアの軽EV。', photo:'racco', by:'TTTNIS', license:'CC0', source:COMMONS + 'BYD_Racco_Prototype.jpg'},
];

// ===== トップのショールーム =====
let current = 0;
const press = (box, i) => [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));

function show(i) {
  current = i;
  const c = cars[i];
  $('name').textContent = c.name;
  $('grade').textContent = c.maker + ' ' + c.grade;
  $('hp').textContent = yen(c.p);
  $('hr').textContent = c.r + 'km';
  $('stage').innerHTML = `<img src="images/${c.photo}.jpg" alt="${c.maker} ${c.name}の写真">`;
  press($('pick'), i);
}
$('pick').innerHTML = cars.map(c => `<button><img src="images/${c.photo}-s.jpg" alt="">${c.name}</button>`).join('');
[...$('pick').children].forEach((b, i) => b.onclick = () => show(i));

// ===== 車種一覧(絞り込みと並び替え) =====
const makers = ['すべて', 'テスラ', 'BYD'];
let maker = 0;
$('mk').innerHTML = makers.map(m => `<button>${m}</button>`).join('');
function list() {
  const v = $('sort').value, key = v.slice(-1), dir = v[0] === '-' ? -1 : 1;
  press($('mk'), maker);
  $('grid').innerHTML = cars
    .filter(c => !maker || c.maker === makers[maker])
    .sort((a, b) => dir * (a[key] - b[key]))
    .map(c => `<article class="car"><img src="images/${c.photo}-s.jpg" alt="${c.maker} ${c.name}の写真" loading="lazy"><div><small>${c.maker} ${c.grade}</small><h3 class="lat">${c.name}</h3><p>${c.text}航続${c.r}km。</p><footer><span class="price">${yen(c.p)}</span><a class="btn" href="#top" data-i="${cars.indexOf(c)}" aria-label="${c.name}を見る">見る</a></footer></div></article>`)
    .join('') + '<div class="ask"><h3>迷ったら、乗り比べてから決められます。</h3><a class="btn" href="#book">試乗を予約</a></div>';
}
[...$('mk').children].forEach((b, i) => b.onclick = () => { maker = i; list(); });
$('sort').onchange = list;
$('grid').onclick = e => { const a = e.target.closest('[data-i]'); if (a) show(+a.dataset.i); };

// ===== 航続距離の棒グラフ =====
const longest = Math.max(...cars.map(c => c.r));
$('bars').innerHTML = [...cars].sort((a, b) => b.r - a.r)
  .map(c => `<li>${c.name}<span class="lat" style="width:${c.r / longest * 100}%">${c.r}km</span></li>`).join('');

// ===== ローン試算(元利均等) =====
$('lc').innerHTML = $('bc').innerHTML = cars.map((c, i) => `<option value="${i}">${c.maker} ${c.name}</option>`).join('');
function loan() {
  const price = cars[$('lc').value].p, down = $('ld').value * 10000, months = $('ly').value * 12, rate = $('lr').value / 1200;
  const debt = price - down, monthly = debt * rate / (1 - (1 + rate) ** -months);
  $('ldo').textContent = $('ld').value + '万円';
  $('lyo').textContent = $('ly').value + '年(' + months + '回)';
  $('lro').textContent = (+$('lr').value).toFixed(1) + '%';
  $('pay').innerHTML = Math.round(monthly).toLocaleString('ja-JP') + '<small>円</small>';
  $('ldl').innerHTML = [['車両本体価格', price], ['借入額', debt], ['利息の合計', monthly * months - debt], ['支払総額(頭金込み)', monthly * months + down]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd class="lat">${yen(v)}</dd></div>`).join('');
}
['lc', 'ld', 'ly', 'lr'].forEach(id => $(id).addEventListener('input', loan));
$('hl').onclick = () => { $('lc').value = current; loan(); };
$('hb').onclick = () => { $('bc').value = current; };

// ===== 試乗予約(サンプルのため送信はしない) =====
const t = new Date();
t.setDate(t.getDate() + 1);
$('bd').min = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, '0'), String(t.getDate()).padStart(2, '0')].join('-');
$('f').onsubmit = e => {
  e.preventDefault();
  const [y, m, d] = $('bd').value.split('-').map(Number);
  $('done').textContent = new Date(y, m - 1, d).getDay() === 3
    ? '水曜は定休日です。別の日をお選びください。'
    : `${$('bn').value}様、${m}月${d}日に${cars[$('bc').value].name}の試乗をご希望ですね。これはサンプルのため、予約は送信されていません。`;
};

// ===== 写真の出典 =====
const ccLink = {'CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/deed.ja', 'CC0':'https://creativecommons.org/publicdomain/zero/1.0/deed.ja'};
$('credits').innerHTML = cars.map(c => `<li>${c.name}: <a href="${c.source}">${c.by}</a> / <a href="${ccLink[c.license]}">${c.license}</a></li>`).join('');

show(0);
list();
loan();
