import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, User, LogOut, ChevronDown, Package, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';


export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // User navigation links (only shown when logged in as user)
  const userNavLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Designs', path: '/designs' },
    { name: 'Collection', path: '/collection' },
    { name: 'Uniforms', path: '/uniforms' },
    { name: 'Start Order', path: '/order/custom' },
    { name: 'Contact', path: '/contact' }
  ];

  // Admin sees no nav links - only order management
  const adminNavLinks: { name: string; path: string }[] = [];

  const navLinks = isAdmin ? adminNavLinks : (isAuthenticated ? userNavLinks : []);

  return (
    <header className="sticky top-0 z-50 glass-effect border-b border-border">
      <div className="boutique-container">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to={isAdmin ? '/admin' : '/'} className="flex items-center group">
            <span className="font-serif text-xl md:text-2xl font-bold text-primary tracking-tight transition-colors group-hover:text-primary/80">
              Riniya's Fashions
            </span>
          </Link>

          {/* Desktop Navigation - Only for logged in users */}
          {isAuthenticated && !isAdmin && (
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-foreground/80 hover:text-primary transition-colors font-medium"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          )}

          {/* Admin Dashboard Title */}
          {isAuthenticated && isAdmin && (
            <div className="hidden lg:flex items-center">
              <span className="text-foreground font-medium">Admin Dashboard</span>
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated && !isAdmin && (
              <>
                <Link to="/order-history" className="relative p-2 hover:bg-muted rounded-full transition-colors group">
                  <Package className="h-5 w-5 text-foreground group-hover:text-primary transition-colors" />
                </Link>
                <Link to="/cart" className="relative p-2 hover:bg-muted rounded-full transition-colors group">
                  <ShoppingBag className="h-5 w-5 text-foreground group-hover:text-primary transition-colors" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-extrabold rounded-full h-4 w-4 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-3">
                {/* User Account Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded-lg transition-colors">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64 bg-card border shadow-lg z-50">
                    {/* User Details Section */}
                    <div className="p-3 border-b border-border">
                      <p className="font-semibold text-foreground">{user?.name}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                      {user?.phone && (
                        <p className="text-sm text-muted-foreground">{user.phone}</p>
                      )}
                      {user?.address && (
                        <div className="flex items-start gap-1 mt-1">
                          <MapPin className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                          <p className="text-xs text-muted-foreground line-clamp-2">{user.address}</p>
                        </div>
                      )}
                      <span className={`inline-block mt-2 text-xs font-bold px-2 py-1 rounded ${isAdmin
                        ? 'bg-secondary text-secondary-foreground'
                        : 'bg-primary/10 text-primary'
                        }`}>
                        {isAdmin ? 'ADMIN' : 'CUSTOMER'}
                      </span>
                    </div>

                    {!isAdmin && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link to="/dashboard" className="w-full cursor-pointer">
                            <User className="mr-2 h-4 w-4" />
                            My Dashboard
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/order-history" className="w-full cursor-pointer">
                            <Package className="mr-2 h-4 w-4" />
                            Order History
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/track-order" className="w-full cursor-pointer">
                            <MapPin className="mr-2 h-4 w-4" />
                            Track Order
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}

                    <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                {/* Login Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-1">
                      Login
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 bg-card border shadow-lg z-50">
                    <DropdownMenuItem asChild>
                      <Link to="/login" className="w-full cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Customer Login
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/login" className="w-full cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Admin Login
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="default" asChild>
                  <Link to="/register">Sign up</Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 hover:bg-muted rounded-lg transition-colors"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border animate-slide-up">
            <nav className="flex flex-col gap-2">
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="px-4 py-3 text-foreground/80 hover:text-primary hover:bg-muted rounded-lg transition-colors font-medium"
                >
                  {link.name}
                </Link>
              ))}
              <div className="border-t border-border mt-2 pt-4 px-4 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    <div className="p-3 bg-muted rounded-lg mb-2">
                      <p className="font-semibold">{user?.name}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                    </div>
                    {!isAdmin && (
                      <>
                        <Link
                          to="/order-history"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-2 py-2 text-foreground"
                        >
                          <Package className="h-4 w-4" />
                          Order History
                        </Link>
                        <Link
                          to="/track-order"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-2 py-2 text-foreground"
                        >
                          <MapPin className="h-4 w-4" />
                          Track Order
                        </Link>
                      </>
                    )}
                    <Button variant="outline" onClick={handleLogout}>
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" asChild>
                      <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button variant="default" asChild>
                      <Link to="/register" onClick={() => setIsMenuOpen(false)}>
                        Sign up
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header >
  );
}
