
import { Link } from 'react-router-dom';
import { ChefHat, Heart, Instagram, Linkedin, Mail, Phone } from 'lucide-react';
import { siteInfo } from '@/lib/siteInfo';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-chef-charcoal border-t border-chef-charcoal/20">
      <div className="container-max section-padding py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <ChefHat className="h-8 w-8 text-chef-olive-chiaro" />
              <span className="text-2xl font-playfair font-bold text-white">
                SOS Cucina
              </span>
            </div>
            <p className="text-gray-300 leading-relaxed mb-6 max-w-md">
              Consulenza culinaria professionale per ristoranti, hotel e catering. 
              Ordine nei conti, nel menu e nel lavoro di tutti i giorni.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              <a 
                href="https://www.instagram.com/_soscucina_/" 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label="Instagram di SOS Cucina"
                className="text-gray-400 hover:text-chef-olive-chiaro transition-colors"
              >
                <Instagram className="h-6 w-6" />
              </a>
              <a 
                href="https://www.linkedin.com/company/sos-cucina/"
                target="_blank" 
                rel="noopener noreferrer"
                aria-label="Pagina LinkedIn di SOS Cucina"
                className="text-gray-400 hover:text-chef-olive-chiaro transition-colors"
              >
                <Linkedin className="h-6 w-6" />
              </a>
              <a 
                href="mailto:info@soscucina.it"
                aria-label="Scrivi a SOS Cucina"
                className="text-gray-400 hover:text-chef-olive-chiaro transition-colors"
              >
                <Mail className="h-6 w-6" />
              </a>
              <a 
                href="tel:+393492169864"
                aria-label="Chiama SOS Cucina"
                className="text-gray-400 hover:text-chef-olive-chiaro transition-colors"
              >
                <Phone className="h-6 w-6" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-semibold mb-4">Servizi</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="/#services" className="hover:text-chef-olive-chiaro transition-colors">Menu Engineering</a></li>
              <li><a href="/#services" className="hover:text-chef-olive-chiaro transition-colors">Consulenza Operativa</a></li>
              <li><a href="/#services" className="hover:text-chef-olive-chiaro transition-colors">Team Training</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contatti</h4>
            <div className="space-y-3 text-gray-300">
              <div>
                <div className="text-sm text-gray-400">Telefono</div>
                <a href="tel:+393492169864" className="hover:text-chef-olive-chiaro transition-colors">
                  +39 349 216 9864
                </a>
              </div>
              <div>
                <div className="text-sm text-gray-400">Email</div>
                <a href="mailto:info@soscucina.it" className="hover:text-chef-olive-chiaro transition-colors">
                  info@soscucina.it
                </a>
              </div>
              <div>
                <div className="text-sm text-gray-400">WhatsApp</div>
                <a href="https://wa.me/393492169864" target="_blank" rel="noopener noreferrer" className="hover:text-chef-olive-chiaro transition-colors">
                  Invia messaggio
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-chef-charcoal/20 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-400 text-sm">
              © {currentYear} SOS Cucina · Consulenza Culinaria di {siteInfo.owner}
              {siteInfo.piva ? ` · P.IVA ${siteInfo.piva}` : ''}
              {siteInfo.sedeLegale ? ` · ${siteInfo.sedeLegale}` : ''}. Tutti i diritti riservati.
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-gray-400">
              <Link to="/strumenti" className="hover:text-chef-olive-chiaro transition-colors">Strumenti</Link>
              <Link to="/formazione" className="hover:text-chef-olive-chiaro transition-colors">Formazione e certificazioni</Link>
              <Link to="/media" className="hover:text-chef-olive-chiaro transition-colors">Media</Link>
              <Link to="/articoli" className="hover:text-chef-olive-chiaro transition-colors">Articoli</Link>
              <Link to="/calcolatore-food-cost" className="hover:text-chef-olive-chiaro transition-colors">Calcolatore food cost</Link>
              <Link to="/app-food-cost" className="hover:text-chef-olive-chiaro transition-colors">App food cost</Link>
              <Link to="/test-cucina" className="hover:text-chef-olive-chiaro transition-colors">Test della cucina</Link>
              <Link to="/privacy" className="hover:text-chef-olive-chiaro transition-colors">Privacy e cookie</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

