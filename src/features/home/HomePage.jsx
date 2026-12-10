import { useState } from 'react';
import './home.css';
import './home-3d.css';
import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import PlatformSection from './components/PlatformSection';
import WorkflowSection from './components/WorkflowSection';
import SecuritySection from './components/SecuritySection';
import WhySection from './components/WhySection';
import ReportsSection from './components/ReportsSection';
import FaqSection from './components/FaqSection';
import CtaSection from './components/CtaSection';
import SiteFooter from './components/SiteFooter';
import DemoBookingModal from './components/DemoBookingModal';

export default function HomePage() {
  const [demoOpen, setDemoOpen] = useState(false);
  const openDemo = () => setDemoOpen(true);

  return (
    <div className="hq hq-home min-h-screen overflow-x-clip">
      <a href="#main" className="hq-skip">Skip to content</a>
      <SiteHeader onBookDemo={openDemo} />
      <main id="main">
        <Hero onBookDemo={openDemo} />
        <PlatformSection />
        <WorkflowSection />
        <SecuritySection />
        <WhySection />
        <ReportsSection />
        <FaqSection />
        <CtaSection onBookDemo={openDemo} />
      </main>
      <SiteFooter />
      <DemoBookingModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}