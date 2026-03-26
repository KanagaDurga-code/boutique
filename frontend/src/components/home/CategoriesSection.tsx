import { Link } from 'react-router-dom';
import { categories } from '@/data/mockData';
import designFrock from '@/assets/design-frock.jpg';
import designAnarkali from '@/assets/design-anarkali.jpg';
import designLehenga from '@/assets/design-lehenga.jpg';
import designKurti from '@/assets/design-kurti.jpg';
import designChudidar from '@/assets/design-chudidar.jpg';
import designPalazzo from '@/assets/design-palazzo.jpg';
import designSharara from '@/assets/design-sharara.jpg';
import designGown from '@/assets/design-gown.jpg';
import designSalwar from '@/assets/design-salwar.jpg';
import uniformSchool from '@/assets/uniform-school.jpg';

const categoryImages: Record<string, string> = {
  frock: designFrock,
  anarkali: designAnarkali,
  lehenga: designLehenga,
  kurti: designKurti,
  chudidar: designChudidar,
  palazzo: designPalazzo,
  sharara: designSharara,
  gown: designGown,
  salwar: designSalwar,
  uniform: uniformSchool
};

export default function CategoriesSection() {
  return (
    <section className="boutique-section bg-background">
      <div className="boutique-container">
        <div className="text-center mb-12">
          <span className="text-secondary font-medium uppercase tracking-wider text-sm">
            Explore Our Range
          </span>
          <h2 className="boutique-heading text-foreground mt-2">
            Browse by Category
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            From elegant traditional wear to practical school uniforms, 
            find the perfect style for every occasion.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              to={category.id === 'uniform' ? '/uniforms' : `/designs?category=${category.id}`}
              className="group relative aspect-[3/4] rounded-xl overflow-hidden hover-lift animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <img
                src={categoryImages[category.id]}
                alt={category.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
                <span className="text-3xl mb-2 block">{category.icon}</span>
                <h3 className="font-serif text-lg font-semibold text-primary-foreground">
                  {category.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
