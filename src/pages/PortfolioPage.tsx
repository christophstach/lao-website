import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';
import { GallerySection } from '../components/GallerySection';
import { Hero } from '../components/Hero';
import { MovementSection } from '../components/MovementSection';
import { StudioSection } from '../components/StudioSection';

/** The one-page portfolio, at `/` and `/es`. */
export function PortfolioPage() {
  return (
    <>
      <Hero />
      <MovementSection />
      <StudioSection />
      <GallerySection />
      <AboutSection />
      <ContactSection />
    </>
  );
}
