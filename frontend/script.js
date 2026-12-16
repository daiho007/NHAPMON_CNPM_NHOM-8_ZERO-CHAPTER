const $=s=>document.querySelector(s)
const data=[
['Vân Hải Trường Ca','Thanh Sơn','Kiếm hiệp',128,4,'Một kiếm khách trở về Vân Sơn với lá thư được gửi từ hai mươi năm trước.'],
['Hạ Còn Vương Nắng','An Nhiên','Ngôn tình',36,7,'Mùa hè cuối cùng ở Đà Lạt, Mai tìm thấy lời hẹn trong cuốn lưu bút cũ.'],
['Đèn Đêm Phố Cổ','Lam Vũ','Tâm linh',52,2,'Mỗi đêm rằm, tiệm đèn lại nhận một đơn hàng từ căn nhà bỏ hoang.'],
['Trở Về Tuổi Hai Mươi','Minh Châu','Trọng sinh',86,1,'Tỉnh dậy đúng ngày nhập học, Linh quyết định chọn một con đường khác.'],
['Lạc Giữa Hoàng Thành','Nguyệt An','Xuyên không',22,8,'Một lần chạm vào tấm gương đồng đưa cô sinh viên lịch sử về kinh thành xưa.'],
['Bên Kia Mùa Gió','Hải Nam','Đam mỹ',60,3,'Hai người bạn thời thơ ấu gặp lại nhau tại ngọn hải đăng quê nhà.'],
['Thành Phố Sau Mưa','Hạ Vy','Hiện đại',12,6,'Một nhiếp ảnh gia lần theo những góc phố trong bộ ảnh của cha.'],
['Kiếm Dưới Trăng','Lâm Phong','Kiếm hiệp',90,5,'Trên đường tìm sư phụ, A Vân phát hiện bí mật của môn phái.']
]
const fav=new Set(JSON.parse(localStorage.zcFav||'[]'))
const genre=$('#genre'), q=$('#query'), tabs=[...document.querySelectorAll('#tabs button')]
for(const g of new Set(data.map(b=>b[2])))genre.add(new Option(g,g))
function theme(d){
 document.body.classList.toggle('dark',d)
 $('#theme').textContent=d?'☀':'☾'
 $('#theme').setAttribute('aria-pressed',d)
}
theme(localStorage.zcTheme?localStorage.zcTheme==='dark':matchMedia('(prefers-color-scheme: dark)').matches)
$('#theme').onclick=()=>{const d=!document.body.classList.contains('dark');localStorage.zcTheme=d?'dark':'light';theme(d)}
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
let mode=0
function draw(){
 $('.heart').classList.toggle('active',mode===2)
 tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===mode))
 const ids=data.map((_,i)=>i).filter(i=>{
 const [name,author,g]=data[i]
 return (!genre.value||genre.value===g)&&fold(name+' '+author).includes(fold(term))&&(mode!==2||fav.has(i))&&(mode!==3||i%2===1)
 })
 if(mode===1)ids.sort((a,b)=>data[b][4]-data[a][4])
 $('#result-count').textContent=ids.length?ids.length+' truyện':mode===2?'Không có truyện yêu thích phù hợp. Nhấn ♡ để lưu truyện.':'Không tìm thấy truyện phù hợp.'
 $('#books').innerHTML=ids.map(i=>{
 const [name,author,g,n]=data[i]
 return `<li><a href="?story=${i}"><div class="cover" aria-hidden="true" style="--h:${[0,195,65,300,140,36,224,100][i]}deg"><b>${name}</b></div><h3>${name}</h3></a><p>${author} · ${g}</p>Chương ${n} ${i%2?' · Hoàn thành':''}<button aria-label="Yêu thích ${name}" aria-pressed="${fav.has(i)}" data-id="${i}">${fav.has(i)?'♥':'♡'}</button></li>`
 }).join('')
}
$('#books').onclick=e=>{
 if(!e.target.matches('button'))return
 const i=+e.target.dataset.id
 if(fav.has(i))fav.delete(i);else fav.add(i)
 localStorage.zcFav=JSON.stringify([...fav]);draw()
 const heart=$('.heart svg')
 heart.classList.remove('pulse')
 requestAnimationFrame(()=>requestAnimationFrame(()=>heart.classList.add('pulse')))
 const current=document.querySelector('[data-id="'+i+'"]')
 if(current){current.focus({preventScroll:true});current.classList.add('pulse')}
}
tabs.forEach((t,i)=>t.onclick=()=>{mode=i;draw()})
genre.onchange=draw
let term=''
const box=$('#searchBox'),trigger=$('#toggleSearch'),form=$('#searchForm')
function openSearch(open){
 form.hidden=!open
 trigger.setAttribute('aria-expanded',open)
}
function suggest(){
 const key=fold(q.value.trim())
 const hits=data.map((b,i)=>fold(b[0]+' '+b[1]).includes(key)?'<a href="?story='+i+'">'+b[0]+' · '+b[1]+'</a>':'').filter(Boolean)
 $('#matches').innerHTML=key?(hits.slice(0,5).join('')||'Không tìm thấy truyện'):''
}
q.oninput=suggest
box.onpointerenter=e=>{if(e.pointerType==='mouse')openSearch(true)}
box.onpointerleave=()=>{if(!box.contains(document.activeElement))openSearch(false)}
trigger.onclick=()=>{openSearch(true);q.focus()}
box.onkeydown=e=>{if(e.key==='Escape'){trigger.focus();openSearch(false)}}
box.onfocusout=e=>{if(!box.contains(e.relatedTarget))openSearch(false)}
document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))openSearch(false)})
const homeTitle=document.title
function route(){
 document.title=homeTitle
 const id=new URLSearchParams(location.search).get('story')
 const book=id!==null&&/^\d+$/.test(id)&&!location.hash&&data[id]
 $('#library').hidden=!!book;$('#detail').hidden=!book
 if(book){
 $('#detail-title').textContent=book[0];$('#detail-meta').textContent=book.slice(1,3).join(' · ')+' · '+book[3]+' chương';$('#intro').textContent=book[5];document.title=book[0]+' | ZeroChapter';return
 }
 mode=location.hash==='#fav'?2:location.hash==='#full'?3:0
 term=location.hash==='#results'?(new URLSearchParams(location.search).get('q')||'').trim():''
 q.value=term;genre.value='';$('#clear').hidden=!term
 $('.section-title').textContent=term?'Kết quả cho “'+term+'”':'Kho truyện'
 suggest();draw()
 if(location.hash)$('#filters').scrollIntoView()
}
window.onhashchange=route
document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{if(location.hash===a.hash){e.preventDefault();route()}})
route()

// Thanh đầu trang: bỏ qua rung nhẹ và độ nảy ở hai đầu trang.
const header=$('.site-header')
let lastY=Math.max(0,scrollY)
function showHeader(){header.classList.remove('is-hidden')}
function measureHeader(){
 document.documentElement.style.setProperty('--nav-height',header.offsetHeight+'px')
}
measureHeader()
new ResizeObserver(measureHeader).observe(header)
header.addEventListener('focusin',showHeader)
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse' && e.clientY<=16)showHeader()
},{passive:true})
window.addEventListener('scroll',()=>{
 const y=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight))
 const delta=y-lastY
 if(y<=12 || !form.hidden || header.querySelector(':focus-visible')){
  showHeader()
 }else if(Math.abs(delta)<8){
  return
 }else if(delta<0){
  showHeader()
 }else if(y>header.offsetHeight){
  header.classList.add('is-hidden')
 }
 lastY=y
},{passive:true})
