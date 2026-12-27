// The shortcut is a discreet entry point, not authentication.
export function installTeacherShortcut(target, openTeacher, blocked=()=>false){
  let pending=false;
  const reset=()=>{pending=false};
  const editing=e=>Boolean(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'));
  target.addEventListener('keydown',e=>{
    if(e.key!=='Shift'||e.ctrlKey||e.altKey||e.metaKey||editing(e)||blocked()){
      reset();return;
    }
    if(!e.repeat)pending=true;
  });
  target.addEventListener('keyup',e=>{
    if(e.key!=='Shift'){reset();return;}
    const valid=pending&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!editing(e)&&!blocked();
    reset();
    if(valid){e.preventDefault();openTeacher();}
  });
  target.addEventListener('pointerdown',reset);
  target.addEventListener('blur',reset);
}
