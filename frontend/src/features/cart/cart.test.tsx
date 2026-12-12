import {expect, test} from 'vitest'
import {cartReducer, shipping} from './Cart'
import {selectProducts} from '../catalog/Catalog'
import type {Product} from '../../api/inventory'

const pack: Product = {id:1,name:'Pack', category:'Backpacks',description:'mesh',stock:4,price_cents:1500,featured_rank:1,image_path:'',specifications:{},variants:[{id:1,size_code:'DEFAULT',stock:4}]}
const jacket: Product = {...pack, id:2,name:'Fleece',category:'Apparel',stock:1,variants:[{id:2,size_code:'M',stock:1},{id:3,size_code:'XL',stock:0}]}

test('combined filters and sold out ordering',()=>{
 const all=[{...pack,stock:0,price_cents:10},jacket]
 expect(selectProducts(all,new URLSearchParams('sort=low'))[0]).toBe(jacket)
 expect(selectProducts(all,new URLSearchParams('q=mesh&category=Apparel&size=XL&available=1'))).toHaveLength(0)
 expect(selectProducts(all,new URLSearchParams('category=Apparel&category=Footwear&size=M&min=15&max=15'))).toEqual([jacket])
})
test('cart edits and shipping threshold',()=>{
 const lines=cartReducer({}, {id:2,qty:1})
 expect(cartReducer(lines,{id:2,qty:0})).toEqual({})
 expect(shipping(9999)).toBe(700)
 expect(shipping(10000)).toBe(0)
})
