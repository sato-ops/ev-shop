const $ = id => document.getElementById(id);
const yen = n => Math.round(n).toLocaleString('ja-JP') + '円';

// ===== ここを書き換えると、色と車種を変更できます =====
// [色の名前, ボディ色, 背景の壁の色]
const paints = [
  ['レッド', '#c4161c', '#8a1116'],
  ['ホワイト', '#eceeee', '#59646b'],
  ['ブルー', '#1c5fc4', '#123f80'],
  ['ティール', '#23898b', '#0f5357'],
  ['グラファイト', '#4a4f55', '#a5301f'],
  ['サンド', '#c9b595', '#75614a'],
];
// name:車名 maker:メーカー grade:グレード p:価格(円) r:航続距離(km) text:説明 color:paintsの番号
// shape:絵の形 l:全長 h:全高 w:ホイールベース o:前輪までの長さ (絵を描くためのおおよその寸法、m)
const cars = [
  {name:'MODEL 3', maker:'テスラ', grade:'Premium RWD', p:5313000, r:594, text:'低く流れるルーフのセダン。', color:0, shape:'sedan', l:4.72, h:1.44, w:2.875, o:.84},
  {name:'SEAL', maker:'BYD', grade:'標準グレード', p:4950000, r:640, text:'走りを重視した上級セダン。', color:3, shape:'sedan', l:4.8, h:1.46, w:2.92, o:.88},
  {name:'MODEL Y', maker:'テスラ', grade:'Premium RWD', p:5587000, r:547, text:'広い荷室を備えた電動SUV。', color:1, shape:'suv', l:4.8, h:1.625, w:2.89, o:.87},
  {name:'MODEL Y L', maker:'テスラ', grade:'3列シート', p:7490000, r:788, text:'3列シートを備えたロングボディ。', color:4, shape:'long', l:4.97, h:1.67, w:3.04, o:.87},
  {name:'SEALION 7', maker:'BYD', grade:'RWD', p:4983000, r:590, text:'クーペのような輪郭の電動SUV。', color:2, shape:'suv', l:4.83, h:1.62, w:2.93, o:.9},
  {name:'DOLPHIN', maker:'BYD', grade:'Baseline', p:2992000, r:415, text:'街で扱いやすいコンパクトカー。', color:5, shape:'hatch', l:4.29, h:1.55, w:2.7, o:.8},
  {name:'RACCO', maker:'BYD', grade:'200', p:2145000, r:210, text:'両側電動スライドドアの軽EV。', color:3, shape:'kei', l:3.395, h:1.8, w:2.5, o:.5},
];

// ===== 車のイラスト(SVG) =====
// 座標は 0〜1 (横は全長、縦は全高に対する割合)
// body:車体の輪郭 glass:窓 doors:ドアの線 belt:窓の下端 shoulder:側面の光の高さ
const shapes = {
  sedan: {body:'M 0 .4 C .003 .48 .02 .53 .055 .56 C .13 .63 .21 .67 .295 .7 C .37 .87 .45 .99 .56 1 C .67 1 .78 .89 .88 .765 C .93 .755 .97 .74 .985 .71 C .995 .6 1 .5 .995 .39 C .995 .28 .985 .22 .96 .2',
    glass:'M .335 .71 C .4 .85 .47 .94 .56 .945 C .66 .945 .75 .87 .825 .765 C .8 .745 .76 .735 .7 .73 Z', doors:[.33,.565,.76], belt:.71, shoulder:.6},
  suv: {body:'M 0 .4 C 0 .5 .02 .57 .06 .6 C .13 .66 .2 .69 .27 .71 C .34 .86 .42 .98 .53 1 C .66 1.01 .8 .93 .9 .79 C .94 .78 .975 .765 .985 .72 C .99 .6 1 .5 .995 .4 C .995 .3 .985 .24 .96 .22',
    glass:'M .31 .715 C .37 .84 .44 .94 .53 .945 C .66 .95 .77 .89 .86 .785 C .84 .755 .8 .745 .74 .735 Z', doors:[.3,.54,.755], belt:.71, shoulder:.62},
  long: {body:'M 0 .4 C 0 .5 .02 .57 .06 .6 C .13 .66 .19 .69 .26 .71 C .33 .87 .41 .985 .53 1 C .7 1.01 .84 .97 .935 .81 C .96 .8 .98 .77 .987 .72 C .99 .6 1 .5 .995 .4 C .995 .3 .985 .24 .96 .22',
    glass:'M .3 .715 C .36 .85 .43 .94 .53 .945 C .69 .955 .81 .92 .895 .79 C .87 .755 .82 .745 .76 .735 Z', doors:[.29,.53,.75], belt:.71, shoulder:.62},
  hatch: {body:'M 0 .38 C 0 .49 .02 .56 .06 .6 C .12 .66 .18 .69 .23 .71 C .31 .87 .39 .98 .5 1 C .66 1.01 .8 .98 .91 .93 C .925 .87 .945 .79 .965 .71 C .985 .6 1 .5 .995 .39 C .995 .3 .985 .24 .96 .22',
    glass:'M .275 .715 C .34 .85 .41 .935 .5 .945 C .64 .955 .76 .935 .85 .895 C .86 .86 .87 .82 .87 .79 C .83 .75 .78 .735 .7 .73 Z', doors:[.27,.535,.76], belt:.71, shoulder:.6},
  kei: {body:'M 0 .28 C 0 .42 .005 .5 .025 .54 C .06 .58 .1 .59 .135 .6 C .17 .75 .21 .9 .26 .96 C .32 .995 .45 1 .6 1 C .75 1 .85 .995 .93 .985 C .97 .975 .98 .93 .985 .86 C .995 .6 1 .4 .995 .26 C .995 .2 .985 .17 .96 .16',
    glass:'M .175 .61 C .21 .75 .245 .87 .285 .91 C .33 .935 .6 .94 .9 .925 C .93 .91 .935 .8 .935 .64 C .8 .62 .4 .61 .175 .61 Z', doors:[.24,.515,.86], belt:.61, shoulder:.5},
};
let uid = 0;
function draw(car, paint) {
  const s = shapes[car.shape], kei = car.shape === 'kei', id = 'c' + uid++;
  const L = car.l * 190, H = car.h * 190, x0 = 500 - L / 2, ground = 360;
  const f = n => n.toFixed(1), X = u => x0 + u * L, Y = v => ground - v * H;
  const path = t => t.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, u, v) => f(X(+u)) + ' ' + f(Y(+v)));
  const R = {kei:53, hatch:61, sedan:64}[car.shape] || 68, A = R + 9, cy = ground - R;
  const front = x0 + car.o * 190, rear = front + car.w * 190, sill = ground - (car.shape === 'sedan' ? 36 : 42);
  const dx = Math.sqrt(A * A - (sill - cy) ** 2), sh = Y(s.shoulder);
  const arch = x => `L${f(x + dx)} ${f(sill)} A${A} ${A} 0 1 0 ${f(x - dx)} ${f(sill)}`;
  const well = x => `<path d="M${f(x - dx - 1)} ${f(sill)}A${A + 1} ${A + 1} 0 1 1 ${f(x + dx + 1)} ${f(sill)}Z" fill="#070808"/>`;
  const body = path(s.body) + arch(rear) + arch(front) + `L${f(X(.05))} ${f(sill - 2)} C${f(X(.015))} ${f(sill - 6)} ${f(X(0))} ${f(sill - 22)} ${f(X(0))} ${f(Y(.38))}Z`;
  const roof = path(s.body.split(' C ').slice(0, 5).join(' C '));
  const spokes = [0, 72, 144, 216, 288].map(a => `<path d="M-5 -8L-11 ${-R * .68}L-3 ${-R * .7}L0 -12L3 ${-R * .7}L11 ${-R * .68}L5 -8Z" transform="rotate(${a})"/>`).join('');
  const wheel = x => `<g transform="translate(${f(x)} ${cy})"><circle r="${R}" fill="#0b0c0d"/><circle r="${R - 2}" fill="none" stroke="#34383b" stroke-width="1.5"/><circle r="${R * .75}" fill="#1c1f21"/><circle r="${R * .48}" fill="#3b4043"/><g fill="url(#${id}r)">${spokes}</g><circle r="${R * .73}" fill="none" stroke="#c3c8ca" stroke-width="3"/><circle r="9" fill="#23272a" stroke="#aeb4b7" stroke-width="2"/></g>`;
  const door = u => `<path d="M${f(X(u))} ${f(Y(s.belt))}C${f(X(u) - 5)} ${f((sh + sill) / 2)} ${f(X(u) + 2)} ${f(sill - 40)} ${f(X(u) + (u < .4 ? 16 : u > .7 ? -26 : 0))} ${f(sill - 20)}"/>`;
  const handle = x => `<rect x="${f(x)}" y="${f(sh + 18)}" width="34" height="5" rx="2.5"/>`;
  const headlight = path('M .008 .5 C .03 .535 .07 .565 .115 .575 C .1 .54 .05 .505 .008 .47 Z');
  const taillight = path(kei ? 'M .965 .62 L 1 .62 L 1 .42 L .972 .42 Z' : 'M .9 .675 C .94 .68 .97 .68 1 .675 L 1 .625 C .97 .625 .94 .635 .9 .675 Z');
  const top = kei ? 10 : 45;
  return `<svg viewBox="20 ${top} 960 ${385 - top}" role="img" aria-label="${car.name}のイラスト" style="--p:${paint}">
<defs>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in oklab,var(--p) 62%,#fff)"/><stop offset=".36" style="stop-color:color-mix(in oklab,var(--p) 86%,#fff)"/><stop offset=".56" style="stop-color:var(--p)"/><stop offset="1" style="stop-color:color-mix(in oklab,var(--p) 42%,#08090a)"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#6d7a82"/><stop offset=".45" stop-color="#20272b"/><stop offset="1" stop-color="#0e1113"/></linearGradient>
<linearGradient id="${id}r" gradientUnits="userSpaceOnUse" x1="0" y1="-50" x2="0" y2="50"><stop stop-color="#f0f3f4"/><stop offset="1" stop-color="#8f979b"/></linearGradient>
<radialGradient id="${id}s"><stop offset=".55" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<clipPath id="${id}c"><path d="${body}"/></clipPath><clipPath id="${id}w"><path d="${path(s.glass)}"/></clipPath>
</defs>
<ellipse cx="500" cy="${ground}" rx="${f(L * .54)}" ry="17" fill="url(#${id}s)"/>
${well(front)}${well(rear)}
<path d="${body}" fill="url(#${id}b)"/>
<g clip-path="url(#${id}c)">
<path d="M${f(x0)} ${f(sh + 20)}C${f(X(.25))} ${f(sh - 4)} ${f(X(.7))} ${f(sh - 6)} ${f(X(1))} ${f(sh - 12)}V${f(sh + 4)}C${f(X(.7))} ${f(sh + 8)} ${f(X(.3))} ${f(sh + 12)} ${f(x0)} ${f(sh + 20)}Z" fill="#fff" opacity=".3"/>
<path d="M${f(X(.2))} ${sill - 32}C${f(X(.4))} ${sill - 50} ${f(X(.6))} ${sill - 50} ${f(X(.84))} ${sill - 62}V${sill + 9}H${f(X(.2))}Z" fill="#000" opacity=".2"/>
<path d="M${f(x0)} ${sill - 11}H${f(X(1))}V${sill + 20}H${f(x0)}Z" fill="#111314"/>
<path d="${headlight}" fill="#f6fbff"/><path d="${taillight}" fill="#e3101a"/>
<g fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2">${s.doors.map(door).join('')}</g>
</g>
<path d="${roof}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
<path d="${path(s.glass)}" fill="url(#${id}g)" stroke="#0a0b0c" stroke-width="4"/>
<g clip-path="url(#${id}w)"><path d="M${f(X(s.doors[1]) - 5)} 0h11l3 400h-17Z" fill="#08090a"/><path d="M${f(X(s.doors[2]) - 4)} 0h8l8 400h-9Z" fill="#08090a"/><path d="M${f(X(.45))} 0h46L${f(X(.4))} 400h-46Z" fill="#fff" opacity=".13"/></g>
<path d="M${f(X(s.doors[0] + .03))} ${f(Y(s.belt) - 2)}c-4 -20 -34 -20 -36 -6c0 8 20 10 36 6Z" style="fill:color-mix(in oklab,var(--p) 75%,#000)"/>
<g fill="#000" opacity=".5">${handle(X(s.doors[1]) - 44)}${handle(kei ? X(s.doors[1]) + 12 : X(s.doors[2]) - 52)}</g>
${wheel(front)}${wheel(rear)}</svg>`;
}

// ===== トップのショールーム =====
let current = 0, color = 0;
const press = (box, i) => [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));

function applyColor() {
  const [name, body, wall] = paints[color];
  $('top').style.setProperty('--wall', wall);
  $('stage').firstElementChild.style.setProperty('--p', body);
  $('cn').textContent = name;
  press($('sw'), color);
}
function show(i) {
  current = i;
  const c = cars[i];
  color = c.color;
  $('name').textContent = c.name;
  $('grade').textContent = c.maker + ' ' + c.grade;
  $('hp').textContent = yen(c.p);
  $('hr').textContent = c.r + 'km';
  $('stage').innerHTML = draw(c, paints[color][1]);
  press($('pick'), i);
  applyColor();
}
$('sw').innerHTML = paints.map(p => `<button aria-label="${p[0]}" title="${p[0]}" style="--c:${p[1]}"><i></i></button>`).join('');
$('pick').innerHTML = cars.map(c => `<button>${draw(c, paints[c.color][1])}${c.name}</button>`).join('');
[...$('sw').children].forEach((b, i) => b.onclick = () => { color = i; applyColor(); });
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
    .map(c => `<article class="car" style="--wall:${paints[c.color][2]}">${draw(c, paints[c.color][1])}<div><small>${c.maker} ${c.grade}</small><h3 class="lat">${c.name}</h3><p>${c.text}航続${c.r}km。</p><footer><span class="price">${yen(c.p)}</span><a class="btn" href="#top" data-i="${cars.indexOf(c)}" aria-label="${c.name}を見る">見る</a></footer></div></article>`)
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

show(0);
list();
loan();
