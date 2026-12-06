import Hero from '../components/home/Hero';
import { FAQSection, FeaturedTemplates, Features, FinalCTA, HowItWorks, PopularCategories, Testimonials, WhyChooseUs } from '../components/home/HomeSections';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Home() {
  useDocumentTitle('');
  return (
    <>
      <Hero />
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
