import { Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import HeroSection from '@/components/home/HeroSection';
import CategoriesSection from '@/components/home/CategoriesSection';
import FeaturedFabrics from '@/components/home/FeaturedFabrics';
import FeaturedDesigns from '@/components/home/FeaturedDesigns';
import ServicesSection from '@/components/home/ServicesSection';
import CTASection from '@/components/home/CTASection';
import FeedbackSection from '@/components/home/FeedbackSection';
import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { isAuthenticated, isAdmin } = useAuth();

  // Redirect admin to admin dashboard
  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  // If authenticated user, show full content
  // If not authenticated, still show home page (public)
  return (
    <Layout>
      <HeroSection />
      {isAuthenticated && (
        <>
          <CategoriesSection />
          <FeaturedFabrics />
          <FeaturedDesigns />
        </>
      )}
      <ServicesSection />
      <CTASection />
      <FeedbackSection />
    </Layout>
  );
}
