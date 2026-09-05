import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Layers } from 'lucide-react'

// Default fallback categories matching database model structure (name, slug, image, parentCategory, isActive)
const FALLBACK_CATEGORIES = [
  {
    _id: 'cat-1',
    name: 'Kurtas & Tunics',
    slug: 'kurtas',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=600&q=80',
    parentCategory: null,
    isActive: true
  },
  {
    _id: 'cat-2',
    name: 'Designer Sarees',
    slug: 'sarees',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    parentCategory: null,
    isActive: true
  },
  {
    _id: 'cat-3',
    name: 'Western Dresses',
    slug: 'dresses',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
    parentCategory: null,
    isActive: true
  },
  {
    _id: 'cat-4',
    name: 'Dupattas & Shawls',
    slug: 'dupattas',
    image: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=80',
    parentCategory: null,
    isActive: true
  },
  {
    _id: 'cat-5',
    name: 'Bridal Lehengas',
    slug: 'lehengas',
    image: 'https://images.unsplash.com/photo-1563178406-4cdc2923acbc?auto=format&fit=crop&w=600&q=80',
    parentCategory: null,
    isActive: true
  },
  {
    _id: 'cat-6',
    name: 'Co-ord Suits & Sets',
    slug: 'suits',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
    parentCategory: null,
    isActive: true
  }
]

function Category({
  categories = [], // Array of category items from MongoDB: [{ name, slug, image, parentCategory, isActive }]
  title = "Explore By Category",
  mainOnly = false,
  viewAllLink = "/categories"
}) {
  // Filter active categories and optional parentCategory filter
  const activeCategories = React.useMemo(() => {
    if (Array.isArray(categories) && categories.length > 0) {
      let filtered = categories.filter(c => c && c.isActive !== false)
      if (mainOnly) {
        filtered = filtered.filter(c => !c.parentCategory)
      }
      if (filtered.length > 0) return filtered
    }
    return FALLBACK_CATEGORIES
  }, [categories, mainOnly])

  if (!activeCategories || activeCategories.length === 0) {
    return null
  }

  return (
    <section className="w-full bg-neutral-50 py-12 sm:py-16 px-4 sm:px-6 lg:px-12 font-body">
      <div className="max-w-7xl mx-auto">

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>

            <h2 className="text-2xl sm:text-4xl font-display font-medium text-neutral-900 tracking-tight">
              {title}
            </h2>
          </div>

          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="group inline-flex items-center gap-2 text-sm font-medium text-neutral-900 hover:text-amber-600 transition-colors"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {activeCategories.map((cat) => {
            const categoryUrl = `/category/${cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')}`

            return (
              <Link
                key={cat._id || cat.slug || cat.name}
                to={categoryUrl}
                className="group flex flex-col items-center text-center bg-white p-3.5 sm:p-4 rounded-2xl border border-neutral-200/80 shadow-xs hover:shadow-xl hover:border-amber-400/50 transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Circular / Arch Image Thumbnail */}
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden mb-3.5 bg-neutral-100 ring-4 ring-neutral-100 group-hover:ring-amber-300 transition-all duration-300">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'flex'
                      }}
                    />
                  ) : null}

                  {/* Fallback Icon when image is null or fails to load */}
                  <div
                    className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-100 to-amber-200 text-amber-800 ${cat.image ? 'hidden' : 'flex'
                      }`}
                  >
                    <Layers className="w-8 h-8 opacity-80" />
                  </div>

                  {/* Subtle Gradient Ring Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Category Name */}
                <h3 className="text-xs sm:text-sm font-medium text-neutral-800 group-hover:text-amber-700 transition-colors line-clamp-1">
                  {cat.name}
                </h3>

                {/* Subtle Arrow Indicator on hover */}
                <span className="text-[11px] font-semibold text-amber-600 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center gap-1">
                  Explore <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default Category
