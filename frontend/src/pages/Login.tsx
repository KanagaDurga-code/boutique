import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { LogIn, Eye, EyeOff, User, Shield } from 'lucide-react';
import { API_BASE_URL } from '@/services/api';


export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginType, setLoginType] = useState<'user' | 'admin'>('user');

  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await login(email, password);

    if (result.success) {
      // Check if login type matches user role
      const isAdminEmail = email === 'admin@riniyafashions.com';

      if (loginType === 'admin' && !isAdminEmail) {
        setError("Access Denied: This account does not have admin privileges.");
        setIsLoading(false);
        return;
      }

      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in."
      });

      // Redirect based on role
      if (isAdminEmail) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(result.message || "Invalid email or password. Please try again.");
    }

    setIsLoading(false);
  };

  const handleGoogleLogin = async (overriddenUser?: any) => {
    setIsLoading(true);
    setError(null);
    try {
      let gUser;

      if (overriddenUser) {
        gUser = overriddenUser;
      } else {
        const { signInWithGoogle } = await import('@/lib/firebase');
        gUser = await signInWithGoogle();
      }

      const response = await fetch(`${API_BASE_URL}/auth/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleId: gUser.uid,
          email: gUser.email,
          name: gUser.displayName,
          photo: gUser.photoURL
        })
      });

      if (!response.ok) {
        // If the response is not OK (e.g., 4xx or 5xx status)
        // First, try to parse as JSON in case the server still sends it.
        // If that fails, read as text.
        const errorBody = await response.text(); // Read as text
        console.error("Server error response:", errorBody);
        // You might want to display a generic error or parse the text if it's a known format
        throw new Error(`Google login failed with status: ${response.status}. Server message: ${errorBody.substring(0, 100)}`);
      }

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        toast({
          title: "Successfully logged in!",
          description: `Welcome, ${data.user.name}`
        });

        window.location.href = '/';
      } else {
        setError(data.message || "Google login failed.");
      }
    } catch (err: any) {
      console.error("Google login error:", err);
      setError("Google Login failed. Please try again or check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-burgundy/5 via-background to-gold/5 px-4 py-12">
      {/* Centered Brand Name */}
      <div className="text-center mb-8 animate-fade-in">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-2">
          Riniya's Fashions
        </h1>
        <div className="flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-gold" />
          <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">Premium Boutique & Tailoring</p>
          <span className="h-px w-8 bg-gold" />
        </div>
      </div>

      <div className="w-full max-w-md animate-slide-up">
        <Card className="border-none shadow-boutique overflow-hidden bg-card/50 backdrop-blur-sm">
          <div className="h-1.5 bg-gradient-to-r from-primary via-secondary to-primary" />
          <CardHeader className="text-center pb-2">
            <CardTitle className="font-serif text-2xl">Welcome Back</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Google Login Button */}
            {loginType === 'user' && (
              <div className="mb-6 space-y-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-12 border-2 hover:bg-muted font-semibold rounded-full flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => handleGoogleLogin()}
                  disabled={isLoading}
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Continue with Google
                </Button>


                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-muted" />
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-tighter">
                    <span className="bg-card px-2 text-muted-foreground">Or with email</span>
                  </div>
                </div>
              </div>
            )}

            {/* Login Type Selector */}
            <div className="mb-6">
              <Label htmlFor="loginType" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Login As</Label>
              <Select value={loginType} onValueChange={(value: 'user' | 'admin') => setLoginType(value)}>
                <SelectTrigger className="mt-1.5 bg-muted/30 border-none h-11 focus:ring-1 focus:ring-primary/20 transition-all">
                  <SelectValue placeholder="Select login type" />
                </SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  <SelectItem value="user">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />
                      <span className="font-medium">Customer Login</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="admin">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      <span className="font-medium">Admin Login</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-muted/30 border-none h-11 focus:ring-1 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" title="password-label" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-muted/30 border-none h-11 focus:ring-1 focus:ring-primary/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-[11px] p-3 rounded-lg animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5" />
                    <span className="font-medium">{error}</span>
                  </div>
                </div>
              )}

              <Button type="submit" variant="default" size="lg" className="w-full h-11 bg-primary hover:bg-burgundy-dark text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99] mt-2" disabled={isLoading}>
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <>
                    {loginType === 'admin' ? <Shield className="mr-2 h-4 w-4" /> : <LogIn className="mr-2 h-4 w-4" />}
                    {loginType === 'admin' ? 'Admin Sign In' : 'Sign In'}
                  </>
                )}
              </Button>
            </form>

            {loginType === 'user' && (
              <div className="mt-8 text-center text-xs text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary font-bold hover:underline">
                  Sign up here
                </Link>
              </div>
            )}


          </CardContent>
        </Card>
      </div>
    </div>
  );
}
