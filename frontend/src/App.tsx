

import { BrowserRouter, Route, Routes, NavLink } from 'react-router';
import './App.css'
import Footer from './components/Footer';

import Header from './components/Header'
import MainPage from './pages/MainPage';
import ProductPage from './pages/ProductPage';





console.log('App Component');

function App() {

  return (
    <BrowserRouter>
      <Header />
      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/products">Products</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/products" element={<ProductPage />} />
      </Routes>
      <Footer a="1" b={1} c />
    </BrowserRouter>
  )
}

export default App
