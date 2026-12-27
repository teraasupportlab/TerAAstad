// The shortcut is a discreet entry point, not authentication.
export function installTeacherShortcut(target, openTeacher, blocked=()=>false){
  let pending=false;
  const reset=()=>{pending=false};
  const isShift=e=>e.key==='Shift'||e.code==='ShiftLeft'||e.code==='ShiftRight';
  const editing=e=>Boolean(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'));
  target.addEventListener('keydown',e=>{
    if(!isShift(e)||e.ctrlKey||e.altKey||e.metaKey||editing(e)||blocked()){
      reset();return;
    }
    if(!e.repeat)pending=true;
  },true);
  target.addEventListener('keyup',e=>{
    if(!isShift(e)){reset();return;}
    const valid=pending&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!editing(e)&&!blocked();
    reset();
    if(valid){e.preventDefault();openTeacher();}
  },true);
  target.addEventListener('pointerdown',reset);
  target.addEventListener('blur',reset);
}
