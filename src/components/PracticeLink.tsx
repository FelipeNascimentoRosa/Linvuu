export function PracticeLink({children}:{children:string}){
 return <a className="lv-practice" href="#practice" onClick={event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  document.getElementById('practice')?.focus({preventScroll:true});
 }}>{children} <span aria-hidden="true">↓</span></a>
}
