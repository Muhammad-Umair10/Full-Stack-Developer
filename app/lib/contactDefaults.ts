export type ContactFieldType =
  | "text"
  | "email"
  | "tel"
  | "textarea"
  | "select";

export type ContactFieldWidth = "half" | "full";

export interface ContactFormField {
  id: string;
  key: string;
  label: string;
  type: ContactFieldType;
  required: boolean;
  placeholder: string;
  options: string[];
  width: ContactFieldWidth;
  sortOrder: number;
}

export interface ContactFaq {
  question: string;
  answer: string;
}

export interface ContactFormConfigData {
  eyebrow: string;
  heading: string;
  summary: string;
  formHeading: string;
  formSubheading: string;
  email: string;
  phone: string;
  location: string;
  hours: string;
  /** @deprecated Kept for DB column compatibility; options live on each select field. */
  serviceOptions: string[];
  fields: ContactFormField[];
  faqs: ContactFaq[];
  ctaHeading: string;
  ctaBody: string;
}

export const DEFAULT_CONTACT_SERVICE_OPTIONS = [
  "Full-Stack Web Applications",
  "Headless E-Commerce & Admin Dashboards",
  "CMS Development & WordPress Solutions",
  "Bidirectional Theme Localization (LTR ↔ RTL)",
  "Search Engine Optimization",
  "Other / Not sure yet",
];

export const DEFAULT_CONTACT_FIELDS: ContactFormField[] = [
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
    options: [...DEFAULT_CONTACT_SERVICE_OPTIONS],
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
    placeholder: "Tell me about your brand, goals, and what you want to improve.",
    options: [],
    width: "full",
    sortOrder: 4,
  },
];

export const DEFAULT_CONTACT_FAQS: ContactFaq[] = [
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

export const DEFAULT_CONTACT_CONFIG: ContactFormConfigData = {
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
  serviceOptions: [],
  fields: DEFAULT_CONTACT_FIELDS,
  faqs: DEFAULT_CONTACT_FAQS,
  ctaHeading: "Ready to start building?",
  ctaBody:
    "No pressure—just a clear conversation about what’s possible for your next web application.",
};

export function slugifyFieldKey(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

export function parseJsonArray<T>(raw: string | null | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeWidth(value: unknown, type: ContactFieldType): ContactFieldWidth {
  if (value === "half" || value === "full") return value;
  return type === "textarea" || type === "select" ? "full" : "half";
}

export function mapContactConfigRow(row: {
  eyebrow: string;
  heading: string;
  summary: string;
  formHeading: string;
  formSubheading: string;
  email: string;
  phone: string;
  location: string;
  hours: string;
  serviceOptions: string;
  fieldsJson: string;
  faqsJson: string;
  ctaHeading: string;
  ctaBody: string;
}): ContactFormConfigData {
  const legacyServiceOptions = parseJsonArray(
    row.serviceOptions,
    DEFAULT_CONTACT_SERVICE_OPTIONS
  ).map(String);

  const fieldsRaw = parseJsonArray<Partial<ContactFormField>>(
    row.fieldsJson,
    DEFAULT_CONTACT_FIELDS
  );

  let fields = fieldsRaw
    .map((field, index) => {
      const type = (
        ["text", "email", "tel", "textarea", "select"].includes(String(field.type))
          ? field.type
          : "text"
      ) as ContactFieldType;
      return {
        id: field.id || `field-${index}`,
        key: field.key || slugifyFieldKey(field.label || `field_${index}`),
        label: field.label || "Untitled",
        type,
        required: Boolean(field.required),
        placeholder: field.placeholder || "",
        options: Array.isArray(field.options) ? field.options.map(String) : [],
        width: normalizeWidth(field.width, type),
        sortOrder: Number.isFinite(field.sortOrder) ? Number(field.sortOrder) : index,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // Migrate legacy global serviceOptions into the service select field.
  fields = fields.map((field) => {
    if (
      field.key === "service" &&
      field.type === "select" &&
      field.options.length === 0 &&
      legacyServiceOptions.length > 0
    ) {
      return { ...field, options: legacyServiceOptions };
    }
    return field;
  });

  return {
    eyebrow: row.eyebrow.trim() || DEFAULT_CONTACT_CONFIG.eyebrow,
    heading: row.heading.trim() || DEFAULT_CONTACT_CONFIG.heading,
    summary: row.summary.trim() || DEFAULT_CONTACT_CONFIG.summary,
    formHeading: row.formHeading.trim() || DEFAULT_CONTACT_CONFIG.formHeading,
    formSubheading:
      row.formSubheading.trim() || DEFAULT_CONTACT_CONFIG.formSubheading,
    email: row.email.trim() || DEFAULT_CONTACT_CONFIG.email,
    phone: row.phone.trim(),
    location: row.location.trim() || DEFAULT_CONTACT_CONFIG.location,
    hours: row.hours.trim() || DEFAULT_CONTACT_CONFIG.hours,
    serviceOptions: [],
    fields: fields.length ? fields : DEFAULT_CONTACT_FIELDS,
    faqs: parseJsonArray(row.faqsJson, DEFAULT_CONTACT_FAQS),
    ctaHeading: row.ctaHeading.trim() || DEFAULT_CONTACT_CONFIG.ctaHeading,
    ctaBody: row.ctaBody.trim() || DEFAULT_CONTACT_CONFIG.ctaBody,
  };
}

export function serializeContactConfigForDb(config: ContactFormConfigData) {
  const fields = config.fields.map((field, index) => ({
    ...field,
    key: field.key.trim() || slugifyFieldKey(field.label) || `field_${index}`,
    width: field.width === "half" ? "half" : "full",
    sortOrder: index,
    options:
      field.type === "select"
        ? field.options.map((item) => item.trim()).filter(Boolean)
        : [],
  }));

  const serviceField = fields.find(
    (field) => field.key === "service" && field.type === "select"
  );

  return {
    eyebrow: config.eyebrow.trim() || DEFAULT_CONTACT_CONFIG.eyebrow,
    heading: config.heading.trim() || DEFAULT_CONTACT_CONFIG.heading,
    summary: config.summary.trim() || DEFAULT_CONTACT_CONFIG.summary,
    formHeading: config.formHeading.trim() || DEFAULT_CONTACT_CONFIG.formHeading,
    formSubheading:
      config.formSubheading.trim() || DEFAULT_CONTACT_CONFIG.formSubheading,
    email: config.email.trim() || DEFAULT_CONTACT_CONFIG.email,
    phone: config.phone.trim(),
    location: config.location.trim() || DEFAULT_CONTACT_CONFIG.location,
    hours: config.hours.trim() || DEFAULT_CONTACT_CONFIG.hours,
    // Keep column populated from the service select for older readers.
    serviceOptions: JSON.stringify(serviceField?.options ?? []),
    fieldsJson: JSON.stringify(fields),
    faqsJson: JSON.stringify(config.faqs),
    ctaHeading: config.ctaHeading.trim() || DEFAULT_CONTACT_CONFIG.ctaHeading,
    ctaBody: config.ctaBody.trim() || DEFAULT_CONTACT_CONFIG.ctaBody,
  };
}
