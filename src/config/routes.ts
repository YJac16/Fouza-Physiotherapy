/**
 * Application route map — single source of truth for navigation & redirects.
 */
export const routes = {
  marketing: {
    home: "/",
    about: "/about",
    meetFouza: "/meet-fouza",
    team: "/meet-fouza",
    services: "/services",
    service: (slug: string) => `/services/${slug}` as const,
    conditions: "/conditions",
    condition: (slug: string) => `/conditions/${slug}` as const,
    pricing: "/pricing",
    faq: "/faq",
    contact: "/contact",
    blog: "/blog",
    blogPost: (slug: string) => `/blog/${slug}` as const,
    reviews: "/reviews",
    privacy: "/privacy",
    terms: "/terms",
  },
  booking: {
    root: "/book",
    confirm: "/book/confirm",
    success: "/book/success",
  },
  auth: {
    login: "/login",
    register: "/register",
    forgotPassword: "/forgot-password",
    resetPassword: "/reset-password",
    callback: "/auth/callback",
    logout: "/auth/logout",
  },
  portal: {
    root: "/portal",
    login: "/portal/login",
    appointments: "/portal/appointments",
    appointment: (id: string) => `/portal/appointments/${id}` as const,
    programmes: "/portal/programmes",
    invoices: "/portal/invoices",
    invoice: (id: string) => `/portal/invoices/${id}` as const,
    forms: "/portal/forms",
    documents: "/portal/documents",
    letters: "/portal/documents",
    letter: (id: string) => `/portal/letters/${id}` as const,
    notifications: "/portal/notifications",
    profile: "/portal/profile",
  },
  admin: {
    root: "/admin",
    login: "/admin/login",
    dashboard: "/admin",
    patients: "/admin/patients",
    patient: (id: string) => `/admin/patients/${id}` as const,
    appointments: "/admin/appointments",
    clinicalNotes: "/admin/clinical-notes",
    clinicalNote: (id: string) => `/admin/clinical-notes/${id}` as const,
    newClinicalNote: "/admin/clinical-notes/new",
    initialAssessments: "/admin/initial-assessments",
    initialAssessment: (id: string) => `/admin/initial-assessments/${id}` as const,
    newInitialAssessment: "/admin/initial-assessments/new",
    programmes: "/admin/programmes",
    consentForms: "/admin/consent-forms",
    consentFormPatient: (patientId: string) =>
      `/admin/consent-forms/${patientId}` as const,
    captureConsent: (patientId: string) =>
      `/admin/consent-forms/${patientId}/capture` as const,
    billing: "/admin/billing",
    newInvoice: "/admin/billing/new",
    invoices: "/admin/billing",
    invoice: (id: string) => `/admin/billing/${id}` as const,
    statements: "/admin/billing/statements",
    reviews: "/admin/reviews",
    blog: "/admin/blog",
    analytics: "/admin/analytics",
    practice: "/admin/practice",
    settings: "/admin/settings",
    users: "/admin/users",
    availability: "/admin/availability",
    documents: "/admin/documents",
    letters: "/admin/letters",
    letter: (id: string) => `/admin/letters/${id}` as const,
    newLetter: "/admin/letters/new",
    notifications: "/admin/notifications",
  },
  api: {
    health: "/api/health",
  },
} as const;

/**
 * Separate portal / admin login entry points.
 * Single constants so they can be swapped to dedicated subdomains later
 * (e.g. portal.fouzaphysiotherapy.co.za / admin.fouzaphysiotherapy.co.za).
 */
export const PATIENT_LOGIN_URL = routes.portal.login;
export const ADMIN_LOGIN_URL = routes.admin.login;
