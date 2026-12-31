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
let listening=false;
export function bindHeader(header,sound){
 if(!header)return;
 const theme=header.querySelector('[data-ll-theme]'),audio=header.querySelector('[data-ll-sound]');
 if(theme)theme.onclick=()=>toggleTheme();
 if(audio){
  audio.onclick=()=>sound.open();
  audio.setAttribute('aria-label',sound.preferences.muted?'Sound settings · muted':'Sound settings · on')
 }
 paintTheme();
 if(!listening){window.addEventListener('storage',event=>{if(event.key==='ssTheme')paintTheme()});listening=true}
}

// Dynamic lobby shells use the same accessible controls as static game headers.
export function headerMarkup(home='../'){
 const href=String(home).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 return '<header class="ll-header"><a class="ll-brand ll-wordmark" href="'+href+'" aria-label="Back to Lepak Lah!">LEPAK LAH!</a><div class="ll-header-tools"><button class="ll-audio-button" data-ll-sound data-audio-state type="button"><span aria-hidden="true">♫</span> Sound</button><button data-ll-theme type="button">Dark</button></div></header>';
}
