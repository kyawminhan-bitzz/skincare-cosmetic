import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import './assets/css/style.css'
import './assets/css/shop.css'
import './assets/css/checkout.css'
import './assets/css/product-detail.css'
import './assets/css/order-confirmation.css'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { Provider } from 'react-redux'
import { store } from './app/store.js'

AOS.init({
    duration: 800,      // animation ကြာချိန် (ms)
    once: true,         // တစ်ခါပဲ animate လုပ်မယ်
    offset: 100,        // scroll လုပ်တဲ့အခါ ဘယ်လောက်အကွာကစမလဲ
    easing: 'ease-out', // animation style
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>      
    </BrowserRouter> 
  </StrictMode>,
)
