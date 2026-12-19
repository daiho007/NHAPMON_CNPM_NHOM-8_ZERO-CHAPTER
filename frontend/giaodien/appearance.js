window.zcAppearance = (() => {
 const themes = ['forest','indigo','cosmic']
 function current(){
  const saved=localStorage.getItem('zc_theme')
  if(localStorage.zcTheme==='dark')return 'cosmic'
  if(saved==='indigo'||saved==='forest')return 'forest'
  if(localStorage.zcTheme==='light')return 'forest'
  if(saved==='cosmic'||matchMedia('(prefers-color-scheme: dark)').matches)return 'cosmic'
  return 'forest'
 }
 function apply(name,save=true){
  if(!themes.includes(name))return
  document.documentElement.dataset.theme=name
  if(save){
   localStorage.setItem('zc_theme',name)
   localStorage.zcTheme=name==='cosmic'?'dark':'light'
   if(name!=='cosmic')localStorage.setItem('zcLightTheme',name)
  }
 }
 apply(current(),false)
 return {current,apply}
})()

function zcMenu(trigger,menu){
 trigger.setAttribute('aria-controls',menu.id)
 trigger.setAttribute('aria-expanded','false')
 const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false')}
 trigger.onclick=e=>{
  e.preventDefault()
  menu.hidden=!menu.hidden
  trigger.setAttribute('aria-expanded',String(!menu.hidden))
 }
 document.addEventListener('click',e=>{if(!trigger.contains(e.target))close()})
 document.addEventListener('focusin',e=>{if(!trigger.contains(e.target)&&!menu.contains(e.target))close()})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!menu.hidden){close();trigger.focus()}
 })
}
