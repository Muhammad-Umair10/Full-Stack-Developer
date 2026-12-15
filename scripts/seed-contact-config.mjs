import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const serviceOptions = [
  "Full-Stack Web Applications",
  "Headless E-Commerce & Admin Dashboards",
  "CMS Development & WordPress Solutions",
  "Bidirectional Theme Localization (LTR ↔ RTL)",
  "Search Engine Optimization",
  "Other / Not sure yet",
];

const fields = [
  {
    id: "field-name",
    key: "name",
    label: "Name",
    type: "text",
    required: true,
    placeholder: "Your name",
    options: [],
    width: "half",
    sortOrder: 0,
  },
  {
    id: "field-email",
    key: "email",
    label: "Email",
    type: "email",
    required: true,
    placeholder: "you@company.com",
    options: [],
    width: "half",
    sortOrder: 1,
  },
  {
    id: "field-service",
    key: "service",
    label: "Service interest",
    type: "select",
    required: true,
    placeholder: "Select a service",
    options: serviceOptions,
    width: "full",
    sortOrder: 2,
  },
  {
    id: "field-budget",
    key: "budget",
    label: "Budget range",
    type: "select",
    required: false,
    placeholder: "Optional",
    options: [
      "Under $1,000",
      "$1,000 – $2,500",
      "$2,500 – $5,000",
      "$5,000+",
      "Not sure yet",
    ],
    width: "full",
    sortOrder: 3,
  },
  {
    id: "field-message",
    key: "message",
    label: "Project details",
    type: "textarea",
    required: true,
    placeholder:
      "Tell me about your brand, goals, and what you want to improve.",
    options: [],
    width: "full",
    sortOrder: 4,
  },
];

const faqs = [
  {
    question: "What happens after I submit?",
    answer:
      "I review every enquiry on working days and reply to discuss fit, scope, and the best next step for your goals.",
  },
  {
    question: "How long does a typical project take?",
    answer:
      "Marketing sites and CMS builds often take 2–6 weeks. Custom applications and commerce systems usually run longer. A clear timeline is confirmed in the proposal.",
  },
  {
    question: "What's included in a quote?",
    answer:
      "Scope breakdown, milestones, and a fixed price for the agreed deliverables—no hidden fees.",
  },
  {
    question: "Do you work with startups?",
    answer:
      "Yes. From first product launches to established teams improving an existing stack.",
  },
];

const data = {
  eyebrow: "Contact",
  heading: "Let us begin with a conversation.",
  summary:
    "Tell me about your brand, business goals, and the experience you want to improve. We will start with a conversation about fit and scope.",
  formHeading: "Tell us about your project",
  formSubheading: "We respond on working days · No spam, ever",
  email: "rajputumair0301@gmail.com",
  phone: "",
  location: "Pakistan · Available for remote & freelance worldwide",
  hours: "Mon - Fri, 9 - 6 PKT",
  serviceOptions: JSON.stringify(serviceOptions),
  fieldsJson: JSON.stringify(fields),
  faqsJson: JSON.stringify(faqs),
  ctaHeading: "Ready to start building?",
  ctaBody:
    "No pressure—just a clear conversation about what’s possible for your next web application.",
};

await prisma.contactFormConfig.upsert({
  where: { id: "default" },
  create: { id: "default", ...data },
  update: data,
});

console.log("Contact form config seeded.");
await prisma.$disconnect();
