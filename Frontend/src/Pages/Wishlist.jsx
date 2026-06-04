import React from 'react'
import Navbar from '../Components/DashboardComp.jsx/Header/Navbar'
import Footer from '../Components/DashboardComp.jsx/Footer'
import Email from '../Components/DashboardComp.jsx/Email Comp/email'
import WishlistComp from '../Components/Wishlist/WishlistComp'

const Wishlist = () => {
  return (
    <div>
      <Navbar />
      <WishlistComp />
      <div className="relative">
        <Email />
        <Footer />
      </div>
    </div>
  )
}

export default Wishlist;
