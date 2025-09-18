export function applyTheme(mode){
  const root = document.documentElement
  const m = mode === 'light' ? 'light' : 'dark'
  root.setAttribute('data-theme', m)
  root.classList.toggle('dark', m==='dark')
  localStorage.setItem('theme_mode_v1', JSON.stringify(m))
}
export function getSavedTheme(){
  try{ return JSON.parse(localStorage.getItem('theme_mode_v1')) || 'dark' }catch{ return 'dark' }
}
