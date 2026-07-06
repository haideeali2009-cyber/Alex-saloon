export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  duration: string;
  iconName: string; // Used to dynamically map Lucide icons
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "10:00 AM"
  name: string;
  phone: string;
  email: string;
  price: number;
  duration: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  rating: number;
  text: string;
  image: string;
  role: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'haircut' | 'beard' | 'interior' | 'all';
  image: string;
}

export interface SpecialOffer {
  id: string;
  title: string;
  discount: string;
  description: string;
  code: string;
  badge?: string;
}

export interface StatItem {
  id: string;
  value: number;
  label: string;
  suffix: string;
}

export interface WhyChooseUsItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}
