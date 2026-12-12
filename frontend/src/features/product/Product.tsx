import {useState} from 'react'
import {Link} from 'react-router-dom'
import {money,type Product} from '../../api/inventory'
import {useCart} from '../cart/Cart'
import {Drawer} from '../../components/ui/Drawer'

export function availability(count:number){
  return count===0?'Sold out':count<4?'Only '+count+' left':count+' in stock'
}

function Purchase({p,size,onAdded}:{p:Product;size:string;onAdded?:()=>void}){
  const {add,lines,subtotal}=useCart()
  const [selected,select]=useState(p.variants.length===1?'DEFAULT':size)
  const [qty,setQty]=useState(1)
  const variant=p.variants.find(v=>v.size_code===selected)
  const left=variant?variant.stock-(lines[variant.id]??0):0
  const remaining=10000-subtotal
  return <div className="purchase">
    <h2>{p.name}</h2>
    <p>{money(p.price_cents)} · {availability(variant?.stock??p.stock)}</p>
    {p.variants.length>1&&<fieldset><legend>{p.category==='Footwear'?'US size':'Size'}</legend>
      {p.variants.map(v=><button key={v.id} disabled={!v.stock} aria-pressed={v===variant}
        onClick={()=>{select(v.size_code);setQty(1)}}>{v.size_code}</button>)}</fieldset>}
    <div className="flex gap-3">
      <select aria-label="Quantity" value={qty} disabled={left<1} onChange={e=>setQty(+e.target.value)}>
        {Array.from({length:Math.max(1,left)},(_,i)=><option key={i}>{i+1}</option>)}
      </select>
      <button className="primary flex-1" disabled={!variant||qty>left} onClick={()=>{if(variant){onAdded?.();add(variant,qty)}}}>
        {!p.stock?'Sold out':!variant?'Select a size':!variant.stock?'Size sold out':left<=0?'All available units in cart':'Add to cart'}
      </button>
    </div>
    <small>Standard shipping {remaining>0?'$7 · '+money(remaining)+' to go for free shipping':'is free'} · Express $15</small>
  </div>
}

export function Card({p,size=''}:{p:Product;size?:string}){
  const [quick,setQuick]=useState(false)
  const {add,open,lines}=useCart()
  const choice=p.variants.find(v=>v.size_code===size)
  const stock=choice?.stock??p.stock
  const single=p.variants.length===1?p.variants[0]:undefined
  const full=single&&(lines[single.id]??0)>=stock
  const target='/shop/'+p.id+(size?'?size='+encodeURIComponent(size):'')
  return <article>
    <div className="photo">
      <Link to={target} aria-label={'View '+p.name}><img loading="lazy" src={p.image_path} alt={p.name}/></Link>
      {!stock?<span className="badge">Sold out</span>:stock<=3?<span className="badge scarce">Low stock</span>:null}
      {stock>0&&<button className="quick" aria-label={'Quick add '+p.name} disabled={full}
        onClick={()=>single?add(single):setQuick(true)}>{full?'✓':'+'}</button>}
    </div>
    <div className="caption"><Link to={target}>{p.name}</Link><span>{money(p.price_cents)}</span></div>
    <p className={'availability '+(stock<4?'low':'')}>{choice?size+' · ':''}{availability(stock)}{choice?' · '+p.stock+' total':''}</p>
    {quick&&!open&&<Drawer title="Quick add" close={()=>setQuick(false)}>
      <img className="quick-image" src={p.image_path} alt={p.name}/>
      <Purchase p={p} size={size} onAdded={()=>setQuick(false)}/>
    </Drawer>}
  </article>
}

export function Details({p,products,size}:{p:Product;products:Product[];size:string}){
  const [zoom,toggle]=useState(false)
  const others=products.filter(i=>i.id!==p.id&&i.stock>0)
  const related=others.filter(i=>i.category===p.category)
  const suggestions=related.length?related:!p.stock?others.slice(0,4):[]
  return <>
    <div className="crumbs"><Link to="/shop">Shop</Link> / <Link to={'/shop?category='+p.category}>{p.category}</Link> / {p.name}</div>
    <div className="detail">
      <button aria-label="Zoom product image" className="photo" aria-pressed={zoom} onClick={()=>toggle(!zoom)}>
        <img src={p.image_path} alt={p.name} style={{transform:zoom?'scale(1.7)':'none'}}/>
      </button>
      <section>
        <Purchase p={p} size={size}/>
        <p>{p.description}</p>
        <details><summary>Specifications</summary>
          {Object.entries(p.specifications).map(([key,value])=><p className="row" key={key}>{key}<span>{value}</span></p>)}
        </details>
      </section>
    </div>
    {!!suggestions.length&&<><h2 className="my-6">You may also like</h2>
      <div className="gear">{suggestions.map(other=><Card key={other.id} p={other}/>)}</div></>}
  </>
}
