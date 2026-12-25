
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { siteInfo } from '@/lib/siteInfo';

const sections = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Servizi' },
  { id: 'about', label: 'Chi Sono' },
  { id: 'projects', label: 'Progetti' },
];

export const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isResourcesOpen, setIsResourcesOpen] = useState(false);
  const resourcesRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Il menu del telefono si chiude toccando fuori o con Esc.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handlePointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setIsMobileMenuOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isMobileMenuOpen]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onHome = pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isResourcesOpen) return;
    const handlePointer = (e: MouseEvent | TouchEvent) => {
      if (resourcesRef.current && !resourcesRef.current.contains(e.target as Node)) {
        setIsResourcesOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsResourcesOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('touchstart', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('touchstart', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isResourcesOpen]);

  const goToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    if (onHome) {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const goToPage = (path: string) => {
    setIsMobileMenuOpen(false);
    navigate(path);
  };

  const solid = isScrolled || !onHome;

  const voce = solid || isMobileMenuOpen ? 'text-chef-olive' : 'text-chef-olive-chiaro';

  return (
    <nav ref={navRef} className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      solid || isMobileMenuOpen ? 'bg-[#F8F6F0] shadow-lg' : 'bg-transparent'
    }`}>
      <div className="container-max section-padding">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <button onClick={() => goToSection('home')} className="flex items-center space-x-2 shrink-0 mr-6">
            <div className="h-7 w-7 md:h-8 md:w-8 object-fill">
              <img src='/logo-svg.svg' alt=''/>
            </div>
            <span className={`text-lg md:text-xl font-playfair font-bold ${voce}`}>
              SOS Cucina
            </span>
          </button>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-4 xl:space-x-6 whitespace-nowrap">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => goToSection(s.id)}
                className={`${voce} hover:text-chef-terracotta transition-colors`}
              >
                {s.label}
              </button>
            ))}
            <div className="relative" ref={resourcesRef}>
              <button
                onClick={() => setIsResourcesOpen(!isResourcesOpen)}
                className={`${voce} hover:text-chef-terracotta transition-colors`}
                aria-expanded={isResourcesOpen}
              >
                Risorse
              </button>
              {isResourcesOpen && (
                <div className="absolute right-0 top-full mt-3 w-72 whitespace-normal bg-[#F8F6F0] shadow-lg rounded-md border border-chef-olive/20 py-2 z-50">
                  {[
                    { label: 'Strumenti per la cucina', path: '/strumenti' },
                    { label: 'Formazione', path: '/formazione' },
                    { label: 'Media', path: '/media' },
                    { label: 'Articoli', path: '/articoli' },
                    { label: 'Calcolatore food cost', path: '/calcolatore-food-cost' },
                    { label: 'Test gratuito: quanto è in ordine la tua cucina?', path: '/test-cucina' },
                  ].map((r) => (
                    <button
                      key={r.path}
                      onClick={() => { setIsResourcesOpen(false); goToPage(r.path); }}
                      className="block w-full text-left px-4 py-2 text-chef-charcoal hover:text-chef-olive hover:bg-white/60 transition-colors"
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => goToSection('contact')}
              className={`${voce} hover:text-chef-terracotta transition-colors`}
            >
              Contatti
            </button>
            <Button asChild className="bg-chef-olive hover:bg-chef-olive/90 text-white">
              <Link to="/prenota">
                Prenota il check-up
              </Link>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6 text-chef-charcoal" />
            ) : (
              <Menu className={`h-6 w-6 ${voce}`} />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-16 md:top-20 left-0 w-full bg-[#F8F6F0] shadow-lg border-t border-chef-olive/20">
            <div className="section-padding py-4 space-y-4">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => goToSection(s.id)}
                  className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
                >
                  {s.label}
                </button>
              ))}
              <button
                onClick={() => goToPage('/strumenti')}
                className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
              >
                Strumenti per la cucina
              </button>
              <button
                onClick={() => goToPage('/formazione')}
                className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
              >
                Formazione
              </button>
              <button
                onClick={() => goToPage('/media')}
                className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
              >
                Media
              </button>
              <button
                onClick={() => goToPage('/articoli')}
                className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
              >
                Articoli
              </button>
              <button
                onClick={() => goToPage('/calcolatore-food-cost')}
                className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
              >
                Calcolatore food cost
              </button>
              <button
                onClick={() => goToPage('/test-cucina')}
                className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
              >
                Test gratuito: quanto è in ordine la tua cucina?
              </button>
              <button
                onClick={() => goToSection('contact')}
                className="block w-full text-left text-chef-charcoal hover:text-chef-olive transition-colors"
              >
                Contatti
              </button>
              <Button asChild className="w-full bg-chef-olive hover:bg-chef-olive/90 text-white">
                <Link to="/prenota" onClick={() => setIsMobileMenuOpen(false)}>
                  Prenota il check-up gratuito
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
