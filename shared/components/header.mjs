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
  const label=dark?'Switch to light mode':'Switch to dark mode';
  const shape=dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4m11.2-11.2L19 5"/>':'<path d="M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"/>';
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+shape+'</svg>';
  button.setAttribute('aria-label',label);
  button.setAttribute('title',label);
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
  sound.paintButton(audio);
 }
 paintTheme();
 if(!listening){window.addEventListener('storage',event=>{if(event.key==='ssTheme')paintTheme()});listening=true}
}

// Dynamic lobby shells use the same accessible controls as static game headers.
export function headerMarkup(home='../'){
 const href=String(home).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 return '<header class="ll-header"><a class="ll-brand ll-wordmark" href="'+href+'" aria-label="Back to Lepak Lah!">LEPAK LAH!</a><div class="ll-header-tools"><button class="ll-audio-button" data-ll-sound data-audio-state type="button"><span aria-hidden="true">♫</span> Sound</button><button data-ll-theme type="button">Dark</button></div></header>';
}
