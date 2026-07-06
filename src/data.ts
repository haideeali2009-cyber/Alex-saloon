import { Service, Testimonial, GalleryItem, SpecialOffer, StatItem, WhyChooseUsItem } from './types';

export const SERVICES_DATA: Service[] = [
  {
    id: 'haircut',
    name: 'Royal Signature Haircut',
    category: 'Hair Styling',
    description: 'Precision cut tailored to your facial structure, complete with a luxury wash, invigorating hot towel treatment, and signature finish.',
    price: 45,
    duration: '45 Mins',
    iconName: 'Scissors'
  },
  {
    id: 'beard-styling',
    name: 'Artisanal Beard Sculpting',
    category: 'Grooming',
    description: 'Full facial hair architecture using clippers and scissors, aligned with razor contours, treated with natural premium oils and a cold towel finish.',
    price: 35,
    duration: '30 Mins',
    iconName: 'Sparkles'
  },
  {
    id: 'hair-coloring',
    name: 'Couture Hair Coloring',
    category: 'Color',
    description: 'Bespoke custom coloring or premium highlights designed specifically for men, utilizing high-end organic formulas to maintain supreme health.',
    price: 85,
    duration: '90 Mins',
    iconName: 'Palette'
  },
  {
    id: 'hair-spa',
    name: 'Deep Nourishment Hair Spa',
    category: 'Treatments',
    description: 'Intense steam therapy paired with active essential oil scalp masking to revitalize weak roots, restore deep hydration, and combat stress.',
    price: 60,
    duration: '60 Mins',
    iconName: 'Flame'
  },
  {
    id: 'keratin-treatment',
    name: 'Therapeutic Keratin Treatment',
    category: 'Treatments',
    description: 'Exclusive smoothing therapy designed to eliminate frizz, restore internal structural protein, and give hair a sleek, luxury weight.',
    price: 120,
    duration: '120 Mins',
    iconName: 'ShieldCheck'
  },
  {
    id: 'facial',
    name: 'Gold Radiance Facial',
    category: 'Skin Care',
    description: 'Premium dermal purification, charcoal blackhead extraction, 24K gold serum infusion, and a calming facial massage to restore youthful skin.',
    price: 75,
    duration: '50 Mins',
    iconName: 'Sparkles'
  },
  {
    id: 'head-massage',
    name: 'Zen Scalp & Head Massage',
    category: 'Therapy',
    description: 'Deeply relaxing pressure-point massage using cooling mint and eucalyptus oils to relieve cranial tension and boost microcirculation.',
    price: 30,
    duration: '25 Mins',
    iconName: 'Smile'
  },
  {
    id: 'hair-wash',
    name: 'Luxury Detox Hair Wash',
    category: 'Hair Styling',
    description: 'Double deep-cleansing scalp wash utilizing luxury tea tree formulas, followed by premium conditioning and a professional light blowdry.',
    price: 20,
    duration: '15 Mins',
    iconName: 'Droplet'
  },
  {
    id: 'luxury-groom-package',
    name: 'The Millionaire Groom Package',
    category: 'Ultimate',
    description: 'The ultimate royal ritual: Signature Cut, Sculpted Beard, Gold Radiance Facial, Zen Scalp Massage, and standard manicure/pedicure treatment.',
    price: 180,
    duration: '180 Mins',
    iconName: 'Crown'
  }
];

export const GALLERY_DATA: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Sleek Executive Pompadour',
    category: 'haircut',
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=800'
  },
  {
    id: 'gal-2',
    title: 'Precision Mid-Fade Beard Alignment',
    category: 'beard',
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=800'
  },
  {
    id: 'gal-3',
    title: 'Matte Black Grooming Bay',
    category: 'interior',
    image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=800'
  },
  {
    id: 'gal-4',
    title: 'Bespoke Razor Detailing',
    category: 'beard',
    image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=800'
  },
  {
    id: 'gal-5',
    title: 'Luxury Leather Chair Seating',
    category: 'interior',
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=800'
  },
  {
    id: 'gal-6',
    title: 'Texture-Enhanced French Crop',
    category: 'haircut',
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=800'
  },
  {
    id: 'gal-7',
    title: 'Therapeutic Scalp Steaming',
    category: 'interior',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=800'
  },
  {
    id: 'gal-8',
    title: 'Golden Aura Facial Treatment',
    category: 'all',
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?q=80&w=800'
  }
];

export const TESTIMONIALS_DATA: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Julian Sterling',
    rating: 5,
    text: "Alex Saloon is in a league of its own. From the matte black luxury decor to the masterfully served espresso, everything screams elite. My razor alignment is always absolute perfection.",
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400',
    role: 'Managing Director'
  },
  {
    id: 'test-2',
    name: 'Marcus Vance',
    rating: 5,
    text: "The Millionaire Groom Package is worth every single dollar. The 24K gold facial and the zen head massage literally melted away weeks of executive stress. I won't go anywhere else.",
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400',
    role: 'Tech Venture Capitalist'
  },
  {
    id: 'test-3',
    name: 'Christian Dior',
    rating: 5,
    text: "I travel globally, and Alex Saloon rivals the absolute finest grooming parlors in London and Paris. The level of hygiene and certified attention to structural hair flow is world-class.",
    image: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=400',
    role: 'Creative Director'
  },
  {
    id: 'test-4',
    name: 'Dr. Ethan Caldwell',
    rating: 5,
    text: "A truly impeccable experience. They respect your time slots flawlessly with zero wait time. The online booking system is smooth, fast, and highly professional. Masterful stylists.",
    image: 'https://images.unsplash.com/photo-1489980508314-941910ded1f4?q=80&w=400',
    role: 'Aesthetic Surgeon'
  },
  {
    id: 'test-5',
    name: 'Alina Kova',
    rating: 5,
    text: "My husband looks like a movie star every time he returns from Alex Saloon. The beard sculpting and clean taper cuts are simply magnificent. The gold-accented atmosphere is pure luxury.",
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400',
    role: 'Luxury Lifestyle Influencer'
  },
  {
    id: 'test-6',
    name: 'Dorian Hayes',
    rating: 5,
    text: "The styling consistency here is unbelievable. I’ve had my hair cut by three different barbers, and the precision layout was equally extraordinary every single time. 10/10 recommendation.",
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400',
    role: 'Art Director'
  },
  {
    id: 'test-7',
    name: 'Victoria Reed',
    rating: 5,
    text: "Booked a premium hair spa treatment for my brother's wedding prep, and the team treated him like absolute royalty. Incredible hospitality, modern gold styling, and deeply professional.",
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400',
    role: 'Event Designer'
  },
  {
    id: 'test-8',
    name: 'Pierce Montgomery',
    rating: 5,
    text: "This place sets the benchmark for male grooming. Unbelievable eye for detail, sterilized premium gold cutlery and tools, premium organic lotions, and an overall ambiance that is incredibly relaxing.",
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=400',
    role: 'Luxury Property Broker'
  }
];

export const SPECIAL_OFFERS_DATA: SpecialOffer[] = [
  {
    id: 'off-1',
    title: 'First Royal Encounter',
    discount: '20% OFF',
    description: 'Indulge in your first premium Royal Signature Haircut with a full 20% discount. Welcome to the elite tier.',
    code: 'ROYAL20',
    badge: 'NEW CLIENTS'
  },
  {
    id: 'off-2',
    title: 'The Midweek Oasis',
    discount: 'GOLD UPGRADE',
    description: 'Book any Hair Spa or Keratin treatment on Tuesdays or Wednesdays and receive a complimentary 24K Gold Facial upgrade.',
    code: 'MIDWEEKGOLD',
    badge: 'LIMITED WEEKLY'
  },
  {
    id: 'off-3',
    title: 'Academic Distinction',
    discount: '15% OFF',
    description: 'For the visionary leaders of tomorrow. Present a valid student ID to redeem 15% off all standard hair styling services.',
    code: 'SCHOLAR15',
    badge: 'STUDENT SPECIAL'
  },
  {
    id: 'off-4',
    title: 'The Weekend Vanguard',
    discount: 'COMPLIMENTARY',
    description: 'Book the Millionaire Groom Package for Friday or Saturday, and receive a free premium styling wax container.',
    code: 'VANGUARD',
    badge: 'WEEKEND LUXURY'
  }
];

export const STATS_DATA: StatItem[] = [
  { id: 'stat-clients', value: 5000, label: 'Happy Clients', suffix: '+' },
  { id: 'stat-stylists', value: 12, label: 'Professional Stylists', suffix: '+' },
  { id: 'stat-experience', value: 10, label: 'Years Experience', suffix: ' Years' },
  { id: 'stat-rating', value: 4.9, label: 'Average Rating', suffix: '★' }
];

export const WHY_CHOOSE_US_DATA: WhyChooseUsItem[] = [
  {
    id: 'why-1',
    title: 'Expert Stylists',
    description: 'Our certified master barbers are trained continuously under global standards to ensure pristine precision and layout tailoring.',
    iconName: 'Award'
  },
  {
    id: 'why-2',
    title: 'Premium Products',
    description: 'We formulate and apply only the most exclusive, organic, alcohol-free waxes, essential oils, and 24K gold skin care collections.',
    iconName: 'Sparkles'
  },
  {
    id: 'why-3',
    title: 'Luxury Experience',
    description: 'Step into an oasis of calm. Leather recliner stations, acoustic isolation, dark custom espresso bars, and ambient soundscapes.',
    iconName: 'Crown'
  },
  {
    id: 'why-4',
    title: 'Transparent Pricing',
    description: 'Highest tier elite styling made straightforward. No hidden surcharges, no complex tier lists. Just absolute premium delivery.',
    iconName: 'BadgeDollarSign'
  },
  {
    id: 'why-5',
    title: '100% Hygiene Certified',
    description: 'Every gold blade, comb, and brush undergoes full autoclave sterilization before touching your skin. Cleanliness is our absolute law.',
    iconName: 'ShieldCheck'
  },
  {
    id: 'why-6',
    title: 'Total Satisfaction',
    description: 'We do not rest until you look and feel exceptional. Complimentary adjustment touch-ups are gladly served within 48 hours.',
    iconName: 'ThumbsUp'
  }
];
