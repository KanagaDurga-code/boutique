import { useState, useEffect } from 'react';
import { Star, MessageSquare, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { API_BASE_URL } from '@/services/api';


interface Feedback {
  _id: string;
  feedback: string;
  rating: number;
  customerName: string;
  createdAt: string;
}

export default function FeedbackSection() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/orders/feedback/public`);


        const data = await response.json();
        if (data.success) {
          setFeedbacks(data.feedbacks);
        }
      } catch (error) {
        console.error('Error fetching feedback:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedback();
  }, []);

  if (loading || feedbacks.length === 0) return null;

  return (
    <section id="feedback-section" className="boutique-section bg-muted/30 overflow-hidden">
      <div className="boutique-container">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <MessageSquare className="h-5 w-5 text-secondary" />
            <span className="text-secondary font-bold uppercase tracking-wider text-sm">Testimonials</span>
          </div>
          <h2 className="boutique-heading mb-4">What Our Customers Say</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We take pride in our work and strive to provide the best fashion experience for every customer.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {feedbacks.map((item) => (
            <Card key={item._id} className="boutique-card border-none shadow-sm relative overflow-visible">
              <div className="absolute -top-4 -left-4 bg-secondary text-secondary-foreground p-3 rounded-xl shadow-lg">
                <Quote className="h-6 w-6" />
              </div>
              <CardContent className="pt-10 pb-8 px-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${i < item.rating ? 'text-secondary fill-secondary' : 'text-muted-foreground'}`} 
                    />
                  ))}
                </div>
                <p className="text-foreground/90 italic mb-6 line-clamp-4">"{item.feedback}"</p>
                <div className="flex items-center gap-3 border-t pt-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {item.customerName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground">{item.customerName}</h4>
                    <p className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
