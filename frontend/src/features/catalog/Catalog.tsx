import {useState} from 'react'
import {useSearchParams} from 'react-router-dom'
import type {Product} from '../../api/inventory'
import {Card} from '../product/Product'
import {Drawer} from '../../components/ui/Drawer'

const winterGear = new Set([12,13,14,20])

export function selectProducts(products:Product[],params:URLSearchParams){
  const term=(params.get('q')??'').trim().toLowerCase()
  const categories=params.getAll('category')
  const size=params.get('size')
  const stock=(p:Product)=>size?p.variants.find(v=>v.size_code===size)?.stock??-1:p.stock
  const min=Math.round(Number(params.get('min'))*100)
  const max=params.get('max')?Math.round(Number(params.get('max'))*100):Infinity
  return products.filter(p=>
    (p.name+' '+p.description).toLowerCase().includes(term)
    && (params.get('collection')!=='winter'||winterGear.has(p.id))
    && (!categories.length||categories.includes(p.category))
    && p.price_cents>=min&&p.price_cents<=max
    && stock(p)>=(params.has('available')?1:0)
  ).sort((a,b)=>{
    const group=Number(!stock(a))-Number(!stock(b))
    if(group)return group
    switch(params.get('sort')){
      case 'low':return a.price_cents-b.price_cents
      case 'high':return b.price_cents-a.price_cents
      case 'name':return a.name.localeCompare(b.name)
      default:return (a.featured_rank??999)-(b.featured_rank??999)
    }
  })
}

export function Catalog({products}:{products:Product[]}){
  const [params,setParams]=useSearchParams()
  const [filters,show]=useState(false)
  const items=selectProducts(products,params)
  const categories=[...new Set(products.map(p=>p.category))]
  const selected=params.getAll('category')
  const sizes=[...new Set(products.flatMap(p=>p.variants.map(v=>v.size_code)))].filter(s=>s!=='DEFAULT')
  const change=(key:string,value:string)=>{
    const updated=new URLSearchParams(params)
    if(!value)updated.delete(key)
    else if(key==='category'){
      if(selected.includes(value))updated.delete(key,value)
      else updated.append(key,value)
    }else updated.set(key,value)
    setParams(updated,{replace:true})
  }
  const tags=[...params.entries()].filter(([k])=>k!=='sort')
  const categoryButtons=<div className="tabs">
    <button aria-pressed={!selected.length} onClick={()=>change('category','')}>All</button>
    {categories.map(c=><button aria-pressed={selected.includes(c)} onClick={()=>change('category',c)} key={c}>{c}</button>)}
  </div>
  return <>
    <div className="intro">
      <h1>{params.get('collection')==='winter'?'Winter gear':'All gear'} <sup>{items.length}</sup></h1>
      <label className="search">
        <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Search gear" placeholder="Search gear" value={params.get('q')??''} onChange={e=>change('q',e.target.value)}/>
      </label>
    </div>
    <div className="toolbar">
      {categoryButtons}
      <div className="actions">
        <button className="filter" onClick={()=>show(true)}>
          <svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 7h6m5 0h9M2 17h10m5 0h5"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg>Filters
        </button>
        <select aria-label="Sort by" value={params.get('sort')??''} onChange={e=>change('sort',e.target.value)}>
          <option value="">Featured</option><option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option><option value="name">Name A–Z</option>
        </select>
      </div>
    </div>
    {tags.length>0&&<div className="tags">
      {tags.map(([k,v])=><button key={k+v} onClick={()=>change(k,k==='category'?v:'')}>
        {k==='collection'?'Winter gear':k==='available'?'In stock only':k==='min'?'Min $'+v:k==='max'?'Max $'+v:k==='size'?'Size '+v:v} ×
      </button>)}<button className="under" onClick={()=>setParams({})}>Clear all filters</button>
    </div>}
    <span className="sr-only" role="status">{items.length} products</span>
    <div className="gear">{items.map(p=><Card key={p.id} p={p} size={params.get('size')??''}/>)}</div>
    {!items.length&&<p className="py-16">No gear matches. Try another search or clear your filters.</p>}
    {filters&&<Drawer title="Filters" close={()=>show(false)}>
      <h3>Category</h3>{categoryButtons}
      <h3>Price range</h3><div className="prices">{['min','max'].map(k=>
        <input key={k} type="number" min="0" step="0.01" aria-label={k+' price'} placeholder={k==='min'?'Min $':'Max $'} value={params.get(k)??''} onChange={e=>change(k,e.target.value)}/>)}</div>
      <fieldset><legend>Size</legend>{sizes.map(s=><button key={s} aria-pressed={params.get('size')===s} onClick={()=>change('size',params.get('size')===s?'':s)}>{s}</button>)}</fieldset>
      <label><input type="checkbox" checked={params.has('available')} onChange={e=>change('available',e.target.checked?'1':'')}/> In stock only</label>
      <button className="primary" onClick={()=>show(false)}>Show {items.length} products</button>
      <button className="under" onClick={()=>setParams({})}>Clear all filters</button>
    </Drawer>}
  </>
}
