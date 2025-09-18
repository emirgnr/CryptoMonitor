export function ensureNotifyPermission(){
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission !== 'denied') Notification.requestPermission(()=>{})
  return Notification.permission === 'granted'
}
export function notifyCross(title, body){
  try{
    if (!('Notification' in window)) return
    if (Notification.permission !== 'granted') return
    const n = new Notification(title, { body })
    if ('vibrate' in navigator) navigator.vibrate([60, 20, 60])
    setTimeout(()=>n.close(), 4000)
  }catch{}
}
