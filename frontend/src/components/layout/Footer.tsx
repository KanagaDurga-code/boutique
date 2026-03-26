import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Instagram, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="boutique-container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-serif text-2xl font-bold mb-4">
              Riniya's Fashions
            </h3>

            <p className="text-primary-foreground/80 leading-relaxed">
              Your destination for exquisite fabrics and customized stitching services.
              Traditional elegance meets modern design.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Quick Links</h4>
            <nav className="flex flex-col gap-2">
              <Link to="/collection" className="text-primary-foreground/80 hover:text-secondary transition-colors">
                Browse Collection
              </Link>
              <Link to="/designs" className="text-primary-foreground/80 hover:text-secondary transition-colors">
                Design Gallery
              </Link>
              <Link to="/uniforms" className="text-primary-foreground/80 hover:text-secondary transition-colors">
                School Uniforms
              </Link>
              <Link to="/about" className="text-primary-foreground/80 hover:text-secondary transition-colors">
                About Us
              </Link>
              <Link to="/" onClick={(e) => {
                e.preventDefault();
                document.getElementById('feedback-section')?.scrollIntoView({ behavior: 'smooth' });
              }} className="text-primary-foreground/80 hover:text-secondary transition-colors">
                Customer Testimonials
              </Link>
            </nav>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Our Services</h4>
            <ul className="flex flex-col gap-2 text-primary-foreground/80">
              <li>Custom Dress Stitching</li>
              <li>Fabric Sales</li>
              <li>School Uniform Stitching</li>
              <li>Alteration Services</li>
              <li>Bridal Collections</li>
            </ul>
          </div>

          {/* Contact */}
          {/* Contact - REMOVED as per request */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Follow Us</h4>
            <div className="flex gap-4 mt-4">
              <a href="#" className="p-2 bg-primary-foreground/10 rounded-full hover:bg-secondary hover:text-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-primary-foreground/10 rounded-full hover:bg-secondary hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-12 pt-8 text-center text-primary-foreground/60">
          <p>© 2025 Riniya Fashions. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}