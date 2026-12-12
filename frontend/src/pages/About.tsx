import { Link } from 'react-router-dom'
import ridge from '../assets/brand/ridge.webp'
import './about.css'
import ethan from '../assets/brand/ethan.webp'
import claire from '../assets/brand/claire.webp'
import marcus from '../assets/brand/marcus.webp'
import maya from '../assets/brand/maya.webp'

const leaders = [
  {
    name: 'Ethan Mercer',
    role: 'Co-Founder & CEO',
    bio: 'A mechanical engineer and mountaineer, Ethan co-founded Summit Supply in Boulder in 2018. On weekends, he hikes Colorado’s fourteeners with a notebook in his pack to jot down ideas for gear improvements.',
    portrait: ethan,
  },
  {
    name: 'Claire Bennett',
    role: 'Co-Founder & Chief Product Officer',
    bio: 'Claire designs technical apparel and leads product development at Summit Supply. She spends early mornings trail running in the foothills, where she tests how easily she can adjust a hood or reach a pocket without breaking stride.',
    portrait: claire,
  },
  {
    name: 'Marcus Hayes',
    role: 'Chief Operating Officer',
    bio: 'Marcus brings experience in outdoor equipment manufacturing to his work with factories and suppliers. He plans an annual backpacking trip with friends and takes particular pride in fitting the group’s kitchen into one small stuff sack.',
    portrait: marcus,
  },
  {
    name: 'Maya Chen',
    role: 'Head of Sustainability',
    bio: 'An environmental engineer, Maya evaluates materials for durability and repairability. She spends winter weekends cross-country skiing and teaches friends how to patch torn gear.',
    portrait: maya,
  },
]

const values = [
  ['Quality', 'M24 3C18 7 12 8 6 9v11q0 16 18 25 18-9 18-25V9Q33 8 24 3Z M15 23l6 6 12-13'],
  [
    'Innovation',
    'M18 33c0-8-8-8-8-17a14 14 0 0 1 28 0c0 9-8 9-8 17z M18 38h12m-10 5h8 M24 33V20m-5-4 5 5 5-5',
  ],
  ['Sustainability', 'M5 44 32 17 M11 38C-1 5 28 11 43 4c-1 26-5 42-32 34Z'],
  ['Adventure', 'M45 24a21 21 0 1 1-42 0 21 21 0 0 1 42 0Z M12 36l8-16 16-8-8 16Z M20 20l8 8'],
]

export function About() {
  return (
    <>
      <section className="about-hero">
        <img
          src={ridge}
          alt="Two climbers traversing a snowy ridge in the French Alps"
          fetchPriority="high"
        />
        <div className="wrap">
          <h1>Born in the Mountains.</h1>
        </div>
      </section>
      <div className="wrap about-copy">
        <section className="origin">
          <h2>Our Story</h2>
          <p>
            In 2018, a group of engineers and mountaineers in Boulder, Colorado, founded Summit
            Supply. Their first design meetings started on the trail, comparing notes on pack straps
            that slipped and zippers they couldn’t grip with gloves. They set out to build gear they
            could depend on in the backcountry.
          </p>
        </section>
        <div className="about-pair">
          <section>
            <h2>Our Mission</h2>
            <p>
              We believe the best experiences happen beyond the trail. Our mission is to equip every
              explorer with the confidence to go further.
            </p>
          </section>
          <section>
            <h2>Our Vision</h2>
            <p>
              We envision a future where more people feel at home outdoors, from their first day
              hike to their first alpine crossing.
            </p>
          </section>
        </div>
        <section>
          <h2>Our Values</h2>
          <div className="principles">
            {values.map(([name, path]) => (
              <div key={name}>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={path} />
                </svg>
                <h3>{name}</h3>
              </div>
            ))}
          </div>
        </section>
        <div className="about-pair">
          <section>
            <h2>Our Strategy</h2>
            <p>
              We sell directly to hikers and campers through our online store. We keep our range
              focused and use feedback from the field to improve fit, comfort and durability.
            </p>
          </section>
          <section>
            <h2>Our Commitment</h2>
            <p>
              We design for repair so a worn strap or broken buckle doesn’t mean replacing an entire
              pack. We prioritize durable fabrics and replaceable parts to keep gear in use longer.
            </p>
          </section>
        </div>
        <section className="people">
          <h2>Meet the Team</h2>
          <p>
            Summit Supply and its leadership team are fictional. The portraits are AI-generated.
          </p>
          <div className="team-grid">
            {leaders.map(({ name, role, bio, portrait }) => (
              <article key={name}>
                <img src={portrait} alt={name} width="480" height="480" loading="lazy" />
                <h3>{name}</h3>
                <strong>{role}</strong>
                <p>{bio}</p>
              </article>
            ))}
          </div>
          <Link className="primary" to="/shop">
            Shop gear <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </div>
    </>
  )
}
