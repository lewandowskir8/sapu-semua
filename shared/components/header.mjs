// Theme remains compatible with all existing games through ssTheme.
// Sound is provided by the existing shared audio module, never duplicated here.
export function isDark(){
 try{return (localStorage.getItem('ssTheme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark'}catch{return false}
}
export function paintTheme(dark=isDark()){
 document.documentElement.classList.toggle('night',dark);
 const meta=document.querySelector('meta[name=color-scheme]');
 if(meta)meta.content=dark?'dark':'light';
 document.querySelectorAll('[data-ll-theme]').forEach(button=>{
  button.replaceChildren();
  const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent=dark?'☀':'☾';
  button.append(icon,document.createTextNode(dark?' Light':' Dark'));
  button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
 })
 return dark;
}
export function toggleTheme(){
 const dark=!document.documentElement.classList.contains('night');
 try{localStorage.setItem('ssTheme',dark?'dark':'light')}catch{}
 return paintTheme(dark)
}
export function bindHeader(header,sound){
 if(!header)return;
 const theme=header.querySelector('[data-ll-theme]'),audio=header.querySelector('[data-ll-sound]');
 if(theme)theme.onclick=()=>toggleTheme();
 if(audio){
  audio.onclick=()=>sound.open();
  audio.setAttribute('aria-label',sound.preferences.muted?'Sound settings · muted':'Sound settings · on')
 }
 paintTheme();
 window.addEventListener('storage',event=>{if(event.key==='ssTheme')paintTheme()})
}
