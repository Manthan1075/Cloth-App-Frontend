import React from 'react'
import Category from '../../components/Category.jsx'
import Product from '../../components/ProductCard.jsx'
import Banner from '../../components/Banner.jsx'

function Home() {
    return (
        <div className="w-full min-h-screen">
            <Banner />
            <Category />
            <div className="w-full px-4 lg:px-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Product />
                <Product />
                <Product />
                <Product />
            </div>

        </div>
    )
}

export default Home