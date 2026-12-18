window.zcAppearance = (() => {
 const themes = ['forest','indigo','cosmic']
 function current(){
  const saved=localStorage.getItem('zc_theme')
  if(localStorage.zcTheme==='dark')return 'cosmic'
  if(saved==='indigo'||saved==='forest')return saved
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
