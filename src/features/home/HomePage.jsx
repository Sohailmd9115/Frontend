import { useState } from 'react';
import './home.css';
import './home-3d.css';
import './home-redesign.css';
import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import FunnelSection from './components/FunnelSection';
import { useReveal3D, Platform, Workflow, Security, Why, Reports, Faq, Cta } from './components/Sections3D';
import SiteFooter from './components/SiteFooter';
import DemoBookingModal from './components/DemoBookingModal';

export default function HomePage() {
  const [demoOpen, setDemoOpen] = useState(false);
  const openDemo = () => setDemoOpen(true);
  useReveal3D();

  return (
    <div className="hq hq-home min-h-screen overflow-x-clip">
      <a href="#main" className="hq-skip">Skip to content</a>
      <SiteHeader onBookDemo={openDemo} />
      <main id="main">
        <Hero onBookDemo={openDemo} />
        <FunnelSection />
        <Platform />
        <Workflow />
        <Security />
        <Why />
        <Reports />
        <Faq />
        <Cta onBookDemo={openDemo} />
      </main>
      <SiteFooter />
      <DemoBookingModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}
