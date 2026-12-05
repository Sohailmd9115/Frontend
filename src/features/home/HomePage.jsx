import './home.css';
import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import PlatformSection from './components/PlatformSection';
import WorkflowSection from './components/WorkflowSection';
import WhySection from './components/WhySection';
import ReportsSection from './components/ReportsSection';
import FaqSection from './components/FaqSection';
import CtaSection from './components/CtaSection';
import SiteFooter from './components/SiteFooter';

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-canvas">
      <SiteHeader />
      <main>
        <Hero />
        <PlatformSection />
        <WorkflowSection />
        <WhySection />
        <ReportsSection />
        <FaqSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
