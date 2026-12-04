import { useEffect, useState } from 'react';
import Hero from '../components/home/Hero';
import { FAQSection, FeaturedTemplates, Features, FinalCTA, HowItWorks, PopularCategories, Testimonials, WhyChooseUs } from '../components/home/HomeSections';
import { statsService } from '../services/miscService';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Home() {
  useDocumentTitle('');
  const [stats, setStats] = useState(null);
  useEffect(() => { statsService.public().then((r) => setStats(r.stats)).catch(() => setStats(null)); }, []);
  return (
    <>
      <Hero stats={stats} />
      <PopularCategories />
      <FeaturedTemplates />
      <HowItWorks />
      <WhyChooseUs />
      <Features />
      <Testimonials />
      <FAQSection />
      <FinalCTA />
    </>
  );
}
