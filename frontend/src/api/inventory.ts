import {useCallback, useEffect, useState} from 'react'

export type Variant = {id:number;size_code:string;stock:number}
export type Product = {
  id:number; name:string; category:string; price_cents:number; image_path:string
  description:string; specifications:Record<string,string>; featured_rank:number|null
  stock:number; variants:Variant[]
}
export const money = (cents:number) => (cents / 100).toLocaleString('en-US',{style:'currency',currency:'USD'})
export function useInventory(){
  const [products,setProducts]=useState<Product[]>([])
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading')
  const [revision,setRevision]=useState(0)
  const refresh=useCallback(()=>setRevision(n=>n+1),[])
  useEffect(()=>{
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),10000)
    let active=true
    fetch('/api/v1/products',{signal:controller.signal}).then(async response=>{
      if(!response.ok) throw new Error()
      const result=await response.json()
      if(!Array.isArray(result)) throw new Error()
      if(active){setProducts(result);setStatus('ready')}
    }).catch(()=>{if(active)setStatus('error')}).finally(()=>clearTimeout(timer))
    return ()=>{active=false;controller.abort();clearTimeout(timer)}
  },[revision])
  useEffect(()=>{
    window.addEventListener('focus',refresh)
    return ()=>window.removeEventListener('focus',refresh)
  },[refresh])
  return {products,status,refresh}
}
