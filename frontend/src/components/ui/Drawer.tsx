import {useEffect,useRef,type ReactNode} from 'react'

export function Drawer({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=ref.current!
    el.showModal()
    const old=document.body.style.overflow
    document.body.style.overflow='hidden'
    return ()=>{el.close();document.body.style.overflow=old}
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <section className="drawer">
      <div className="row"><h2>{title}</h2><button className="close" aria-label="Close" onClick={close}>×</button></div>
      {children}
    </section>
  </dialog>
}
