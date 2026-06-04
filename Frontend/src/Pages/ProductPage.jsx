import React from 'react'
import Product from '../Components/Product/Product'
import Footer from '../Components/DashboardComp.jsx/Footer'
import Email from '../Components/DashboardComp.jsx/Email Comp/email'
import RatingsCustomer from '../Components/DashboardComp.jsx/RatingCustomer/RatingsCustomer'

const ProductPage = () => {
  return (
    <div>
      <Product/>
      <RatingsCustomer/>
      <div className='relative'>
        <Email/>
        
            
        <Footer/>
        </div>
    </div>
  )
}

export default ProductPage
