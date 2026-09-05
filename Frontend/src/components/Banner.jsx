import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
    ChevronLeft,
    ChevronRight,
    ArrowRight,
    ShoppingBag,
    Sparkles,
    Truck,
    ShieldCheck,
    RotateCcw,
    Award
} from 'lucide-react'

// Default fallback banners matching database schema structure
const FALLBACK_BANNERS = [
    {
        _id: 'default-1',
        title: 'Timeless Elegance & Modern Luxury',
        image: '/images/hero_banner_1.jpg',
        redirectUrl: '/category/outerwear',
        isActive: true,
    },
    {
        _id: 'default-2',
        title: 'Minimalist Modern Streetwear Essentials',
        image: '/images/hero_banner_2.jpg',
        redirectUrl: '/category/mens',
        isActive: true,
    },
    {
        _id: 'default-3',
        title: 'Vibrant Summer Resort & Vacation Wear',
        image: '/images/hero_banner_3.jpg',
        redirectUrl: '/category/women',
        isActive: true,
    }
]

const TRUST_BADGES = [
    { icon: Truck, text: "Free Express Shipping" },
    { icon: ShieldCheck, text: "Authentic Quality Guarantee" },
    { icon: RotateCcw, text: "Easy 15-Day Returns" },
    { icon: Award, text: "Exclusive Fashion Collection" }
]

function Banner({
    banners = [], // Array of banner objects from backend DB: [{ title, image, redirectUrl, isActive }]
    // Single banner props fallback support
    image,
    title,
    redirectUrl,
    autoPlay = true,
    autoPlayInterval = 5000,
    showTrustBadges = true
}) {
    // Normalize input data: filter active banners
    const activeBanners = React.useMemo(() => {
        // 1. If banners array passed
        if (Array.isArray(banners) && banners.length > 0) {
            const filtered = banners.filter(b => b && b.isActive !== false)
            if (filtered.length > 0) return filtered
        }
        // 2. If single banner props passed
        if (image) {
            return [{
                _id: 'single-prop',
                title: title || '',
                image: image,
                redirectUrl: redirectUrl || '',
                isActive: true
            }]
        }
        // 3. Default fallback banners if no data provided yet
        return FALLBACK_BANNERS
    }, [banners, image, title, redirectUrl])

    const [currentIndex, setCurrentIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)
    const [touchStart, setTouchStart] = useState(0)
    const [touchEnd, setTouchEnd] = useState(0)
    const timerRef = useRef(null)

    const isMultiBanner = activeBanners.length > 1

    // Handle slide navigation
    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % activeBanners.length)
    }

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)
    }

    // Reset current index if banners array changes
    useEffect(() => {
        if (currentIndex >= activeBanners.length) {
            setCurrentIndex(0)
        }
    }, [activeBanners.length, currentIndex])

    // Autoplay functionality
    useEffect(() => {
        if (autoPlay && isMultiBanner && !isHovered) {
            timerRef.current = setInterval(nextSlide, autoPlayInterval)
        }
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current)
            }
        }
    }, [currentIndex, isHovered, autoPlay, isMultiBanner, autoPlayInterval])

    // Touch Swipe for mobile
    const handleTouchStart = (e) => {
        setTouchStart(e.targetTouches[0].clientX)
    }

    const handleTouchMove = (e) => {
        setTouchEnd(e.targetTouches[0].clientX)
    }

    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return
        const distance = touchStart - touchEnd
        if (distance > 50) {
            nextSlide()
        } else if (distance < -50) {
            prevSlide()
        }
        setTouchStart(0)
        setTouchEnd(0)
    }

    // If no banners active
    if (!activeBanners || activeBanners.length === 0) {
        return null
    }

    return (
        <div className="w-full relative bg-neutral-950 font-body select-none overflow-hidden">
            {/* Hero Banner Slider Container */}
            <div
                className="relative h-[420px] sm:h-[520px] md:h-[600px] lg:h-[680px] w-full overflow-hidden"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {activeBanners.map((item, index) => {
                    const isActive = index === currentIndex
                    const targetUrl = item.redirectUrl || '/'
                    const isExternal = targetUrl.startsWith('http://') || targetUrl.startsWith('https://')

                    return (
                        <div
                            key={item._id || index}
                            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
                                }`}
                        >
                            {/* Background Image Container */}
                            <div className="absolute inset-0 overflow-hidden">
                                <img
                                    src={item.image}
                                    alt={item.title || "Banner"}
                                    className={`w-full h-full object-cover object-center transform transition-transform duration-7000 ease-out ${isActive ? 'scale-105' : 'scale-100'
                                        }`}
                                    onError={(e) => {
                                        // Fallback placeholder image if image fails to load
                                        e.target.src = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&q=80"
                                    }}
                                />

                                {/* Dark Luxury Scrim & Gradient Overlays for readable text */}
                                <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/85 via-neutral-950/40 to-transparent z-10" />
                                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-transparent to-neutral-950/20 z-10" />
                            </div>

                            {/* Banner Text Overlay & CTA */}
                            <div className="relative z-20 max-w-7xl mx-auto h-full px-6 sm:px-10 lg:px-12 flex flex-col justify-center">
                                <div className="max-w-2xl text-white space-y-4 sm:space-y-6">

                                    {/* Banner Title */}
                                    {item.title && (
                                        <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-medium leading-[1.15] tracking-tight text-white drop-shadow-md">
                                            {item.title}
                                        </h2>
                                    )}

                                    {/* Redirect CTA Button (if redirectUrl exists) */}
                                    {item.redirectUrl && (
                                        <div className="pt-2">
                                            {isExternal ? (
                                                <a
                                                    href={targetUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-white text-neutral-950 font-medium text-sm sm:text-base hover:bg-amber-400 transition-all duration-300 shadow-xl hover:shadow-amber-400/25 hover:-translate-y-0.5 active:translate-y-0"
                                                >
                                                    <ShoppingBag className="w-4 h-4 text-neutral-950 group-hover:scale-110 transition-transform" />
                                                    <span>Shop Now</span>
                                                    <ArrowRight className="w-4 h-4 text-neutral-950 group-hover:translate-x-1 transition-transform" />
                                                </a>
                                            ) : (
                                                <Link
                                                    to={targetUrl}
                                                    className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-white text-neutral-950 font-medium text-sm sm:text-base hover:bg-amber-400 transition-all duration-300 shadow-xl hover:shadow-amber-400/25 hover:-translate-y-0.5 active:translate-y-0"
                                                >
                                                    <ShoppingBag className="w-4 h-4 text-neutral-950 group-hover:scale-110 transition-transform" />
                                                    <span>Shop Now</span>
                                                    <ArrowRight className="w-4 h-4 text-neutral-950 group-hover:translate-x-1 transition-transform" />
                                                </Link>
                                            )}
                                        </div>
                                    )}

                                </div>
                            </div>

                        </div>
                    )
                })}

                {/* Carousel Navigation Arrows (Rendered only if multiple banners exist) */}
                {isMultiBanner && (
                    <>
                        <button
                            onClick={prevSlide}
                            aria-label="Previous Slide"
                            className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-neutral-950/40 text-white hover:bg-white hover:text-neutral-950 border border-white/20 transition-all duration-300 backdrop-blur-md group"
                        >
                            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                        </button>

                        <button
                            onClick={nextSlide}
                            aria-label="Next Slide"
                            className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-neutral-950/40 text-white hover:bg-white hover:text-neutral-950 border border-white/20 transition-all duration-300 backdrop-blur-md group"
                        >
                            <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                    </>
                )}

                {/* Slide Indicator Dots (Rendered only if multiple banners exist) */}
                {isMultiBanner && (
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-neutral-950/60 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
                        {activeBanners.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                aria-label={`Go to slide ${idx + 1}`}
                                className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex
                                    ? 'w-8 bg-amber-400'
                                    : 'w-2 bg-white/40 hover:bg-white/70'
                                    }`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Value Proposition / Trust Features Strip */}
            {showTrustBadges && (
                <div className="bg-neutral-900 border-t border-neutral-800 text-neutral-300 py-4 px-6">
                    <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        {TRUST_BADGES.map((item, idx) => {
                            const IconComp = item.icon
                            return (
                                <div key={idx} className="flex items-center justify-center gap-2.5 py-1">
                                    <IconComp className="w-4 h-4 text-amber-400 shrink-0" />
                                    <span className="text-xs sm:text-sm font-medium tracking-wide">
                                        {item.text}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Banner
