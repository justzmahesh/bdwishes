// birthday-app/src/components/MemoryTimeline.jsx
import React from 'react'
import { motion } from 'framer-motion'

const defaultItems = [
  { year: 'First Sight', tag: '✨', title: 'The Look', text: 'That first glance that said everything.', img: '/images/first-sight.jpg' },
  { year: 'First Hug', tag: '🤗', title: 'Warmth', text: 'Safe, soft, and exactly right.', img: '/images/first-hug.jpg' },
  { year: 'First Kiss', tag: '💋', title: 'Spark', text: 'Fireworks and butterflies.', img: '/images/first-kiss.jpg' },
  { year: 'First Trip', tag: '🚗', title: 'Wanderers', text: 'Wrong turns, perfect memories.', img: '/images/first-trip.jpg' },
  { year: 'First Song', tag: '🎵', title: 'Our Vibe', text: 'On repeat since forever.', img: '/images/first-song.jpg' },
  { year: 'Right Now', tag: '🎂', title: 'This Surprise', text: 'A tiny web party just for you!', img: '/images/this-surprise.jpg' },
]

function PhotoCard({ item, idx, onOpen }) {
  return (
    <motion.article
      key={idx}
      className="group cursor-pointer select-none bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.35, delay: idx * 0.05 }}
      onClick={() => onOpen?.(item)}
      role="button"
      tabIndex={0}
      aria-label={`${item.title} — ${item.year}`}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen?.(item)}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <span className="text-sm font-extrabold text-rose-700 tracking-wide uppercase">
          {item.year}
        </span>
        <span className="text-xs bg-rose-50 text-rose-700 px-2 py-1 rounded-full">
          {item.tag}
        </span>
      </div>

      {/* Image */}
      <figure className="relative w-full pt-[66%] overflow-hidden">
        <img
          src={item.img || `https://picsum.photos/seed/${idx}/600/400`}
          alt=""
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </figure>

      {/* Caption */}
      <div className="px-4 pb-4 pt-3 text-center">
        <h3 className="font-semibold text-gray-800">{item.title}</h3>
        <p className="text-gray-600 text-sm mt-1">{item.text}</p>
      </div>
    </motion.article>
  )
}

export default function MemoryTimeline({ items = defaultItems, onOpen }) {
  return (
    <section className="py-12 md:py-16 bg-white" id="memories">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-6 md:mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-rose-700 uppercase tracking-wide">
            Memory Timeline
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            Just photos of our firsts — click any to open 💖
          </p>
        </div>

        <div className="grid gap-7 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m, idx) => (
            <PhotoCard key={idx} item={m} idx={idx} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </section>
  )
}
