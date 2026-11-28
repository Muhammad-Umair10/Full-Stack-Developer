export interface ClientReview {
    id: string;
    clientName: string;
    role: string;
    company: string;
    projectType: string;
    rating: number;
    quote: string;
    metricBadge: string;
    avatarInitials: string;
    featured?: boolean;
}

export const CLIENT_REVIEWS: ClientReview[] = [
    {
        id: "review-1",
        clientName: "Mark Henderson",
        role: "Founder & Director",
        company: "Brush Brothers AU",
        projectType: "Custom Web Platform & SEO",
        rating: 5,
        quote:
            "Umair completely rebuilt our web presence with zero template bloat. The custom interactive before/after portfolio grid and technical SEO setup doubled our organic quote requests within the first month.",
        metricBadge: "98/100 PageSpeed Score",
        avatarInitials: "MH",
        featured: true,
    },
    {
        id: "review-2",
        clientName: "Usman Tariq",
        role: "Managing Partner",
        company: "PC Guys PK",
        projectType: "Custom E-Commerce & PC Builder",
        rating: 5,
        quote:
            "Instead of weighing our store down with heavy plugins, he architected a custom step-by-step PC compatibility builder and mega-menu from scratch. Checkout speed and mobile conversions improved immediately.",
        metricBadge: "Custom PHP & WooCommerce",
        avatarInitials: "UT",
        featured: true,
    },
    {
        id: "review-3",
        clientName: "Shaheer Ali",
        role: "Operations Lead",
        company: "Connective Services Group",
        projectType: "Full-Stack Portal & Referral Flow",
        rating: 5,
        quote:
            "Direct communication from day one. He translated our rough prototype and referral workflows into a fast, responsive production interface ahead of schedule with clean, maintainable code.",
        metricBadge: "Delivered Ahead of Schedule",
        avatarInitials: "SA",
    },
    {
        id: "review-4",
        clientName: "David Vance",
        role: "Product Manager",
        company: "Shift Run Athletics",
        projectType: "Headless Storefront (Next.js + Lunar)",
        rating: 5,
        quote:
            "The sub-second page transitions and real-time variant stock handling gave our footwear launch the exact high-end feel we needed. His grasp of both frontend polish and database architecture stands out.",
        metricBadge: "Headless Next.js + Laravel",
        avatarInitials: "DV",
    },
];