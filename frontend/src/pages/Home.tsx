import { Link } from 'react-router-dom'
import type { Product } from '../api/inventory'
import { Card } from '../features/product/Product'
import './home.css'

const categories = [
  ['Backpacks', 1],
  ['Camping', 5],
  ['Footwear', 9],
  ['Apparel', 14],
  ['Accessories', 17],
] as const

function Banner({ winter = false }: { winter?: boolean }) {
  const title = winter ? 'Built for winter.' : 'Beyond the trail.'
  return (
    <section className={'landscape ' + (winter ? 'winter' : 'hero')}>
      <img
        alt=""
        src={winter ? '/landscapes/winter.webp' : '/landscapes/misty-mountains.webp'}
        loading={winter ? 'lazy' : 'eager'}
        fetchPriority={winter ? 'auto' : 'high'}
      />
      <div className="wrap">
        {winter ? <h2>{title}</h2> : <h1>{title}</h1>}
        <Link className="shop-link" to={winter ? '/shop?collection=winter' : '/shop'}>
          {winter ? 'Shop winter gear' : 'Shop gear'} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  )
}

function Support() {
  return (
    <div className="help-links wrap">
      <Link to="/contact#shipping">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 17V5h13v12H8m7-8h4l3 4v4h-2M4 17H2m13 0h1" />
          <circle cx="6" cy="17" r="2" />
          <circle cx="18" cy="17" r="2" />
        </svg>
        Shipping
      </Link>
      <Link to="/contact#sizing">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="7" width="20" height="10" rx="2" />
          <path d="M6 7v5m4-5v3m4-3v5m4-5v3" />
        </svg>
        Sizing
      </Link>
      <Link to="/contact">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="m3 6 9 7 9-7" />
        </svg>
        Contact us
      </Link>
    </div>
  )
}

export function Home({ products }: { products: Product[] }) {
  const featured = products
    .filter((p) => p.featured_rank !== null)
    .sort((a, b) => a.featured_rank! - b.featured_rank!)
    .slice(0, 4)
  return (
    <>
      <Banner />
      <div className="wrap collections">
        <section>
          <h2>Shop by Category</h2>
          <div className="category-grid">
            {categories.map(([name, id]) => (
              <Link key={name} to={'/shop?category=' + name}>
                <span>
                  <img src={'/products/' + id + '.webp'} alt="" loading="lazy" />
                </span>
                {name}
              </Link>
            ))}
          </div>
        </section>
        <section>
          <div className="row">
            <h2>Featured Gear</h2>
            <Link to="/shop">Shop all ↗</Link>
          </div>
          <div className="gear">
            {featured.map((p) => (
              <Card key={p.id} p={p} />
            ))}
          </div>
        </section>
      </div>
      <Banner winter />
      <section className="mission">
        <img
          src="/landscapes/mission-forest.webp"
          alt="A stream cascading through moss-covered rocks in a sunlit evergreen forest"
          loading="lazy"
        />
        <div>
          <h2>Our Mission</h2>
          <p>
            We believe the best experiences happen beyond the trail. Our mission is to equip every
            explorer with the confidence to go further.
          </p>
          <Link className="under" to="/about">
            About us ↗
          </Link>
        </div>
      </section>
      <Support />
    </>
  )
}
