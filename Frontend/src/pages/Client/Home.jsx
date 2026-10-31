import React, { useEffect, useState } from 'react'
import Category from '../../components/Category.jsx'
import ProductCard from '../../components/ProductCard.jsx'
import Banner from '../../components/Banner.jsx'
import { getProducts } from '../../services/ProductServices.js'
import { getCategories } from '../../services/CategoryServices.js'
import { getBanners } from '../../services/HeroSectionService.js'
import { Loader2 } from 'lucide-react'

function Home() {
    const [categories, setCategories] = useState([])
    const [products, setProducts] = useState([])
    const [banners, setBanners] = useState([])
    const [loadingCategories, setLoadingCategories] = useState(true)
    const [loadingProducts, setLoadingProducts] = useState(true)

    // Fetch categories from the database
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await getCategories()
                if (res?.categories) {
                    setCategories(res.categories)
                } else if (Array.isArray(res)) {
                    setCategories(res)
                }
            } catch (error) {
                console.error("Error fetching categories:", error)
            } finally {
                setLoadingCategories(false)
            }
        }
        fetchCategories()
    }, [])

    // Fetch active storefront banners from the database
    useEffect(() => {
        const fetchBanners = async () => {
            try {
                const res = await getBanners({ isActive: true, limit: 100 })
                setBanners(res?.banners || [])
            } catch (error) {
                console.error("Error fetching banners:", error)
                setBanners([])
            }
        }
        fetchBanners()
    }, [])

    // Fetch products from the database
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await getProducts({ limit: 8, sort: "newest" })
                if (res?.products) {
                    setProducts(res.products)
                } else if (Array.isArray(res)) {
                    setProducts(res)
                }
            } catch (error) {
                console.error("Error fetching products:", error)
            } finally {
                setLoadingProducts(false)
            }
        }
        fetchProducts()
    }, [])

    return (
        <div className="w-full min-h-screen">
            <Banner banners={banners} />

            {/* Categories Section */}
            {loadingCategories ? (
                <section className="w-full bg-neutral-50 py-12 sm:py-16 px-4 sm:px-6 lg:px-12">
                    <div className="max-w-7xl mx-auto">
                        <div className="h-8 w-64 bg-neutral-200 rounded-lg animate-pulse mb-8" />
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="flex flex-col items-center p-4 rounded-2xl bg-white border border-neutral-200/80">
                                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-neutral-200 animate-pulse mb-3.5" />
                                    <div className="h-4 w-20 bg-neutral-200 rounded animate-pulse" />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            ) : (
                <Category categories={categories} />
            )}

            {/* Products Section */}
            <section className="w-full py-12 sm:py-16 px-4 sm:px-6 lg:px-12">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-2xl sm:text-4xl font-display font-medium text-neutral-900 tracking-tight mb-8 sm:mb-12">
                        Latest Products
                    </h2>

                    {loadingProducts ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden">
                                    <div className="w-full aspect-[3/4] bg-neutral-200 animate-pulse" />
                                    <div className="p-4 space-y-3">
                                        <div className="h-3 w-20 bg-neutral-200 rounded animate-pulse" />
                                        <div className="h-5 w-full bg-neutral-200 rounded animate-pulse" />
                                        <div className="h-5 w-24 bg-neutral-200 rounded animate-pulse" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : products.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                            {products.map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <p className="text-neutral-500 text-lg">No products available yet.</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}

export default Home
