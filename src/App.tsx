import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';

import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import InvestmentStrategy from './pages/InvestmentStrategy';
import Portfolio from './pages/Portfolio';
import Sectors from './pages/Sectors';
import Team from './pages/Team';
import Sustainability from './pages/Sustainability';
import News from './pages/News';
import Contact from './pages/Contact';
import PrivacyPolicy from './pages/PrivacyPolicy';
import CookiePolicy from './pages/CookiePolicy';
import Disclaimer from './pages/Disclaimer';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/investment-strategy" element={<InvestmentStrategy />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/sectors" element={<Sectors />} />
        <Route path="/team" element={<Team />} />
        <Route path="/sustainability" element={<Sustainability />} />
        <Route path="/news" element={<News />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/cookies" element={<CookiePolicy />} />
        <Route path="/disclaimer" element={<Disclaimer />} />
      </Route>
    </Routes>
  );
}
