import { ENDPOINTS } from "./apiSpec";

export const DOCS_NAV = [
  {
    title: "Get started",
    items: [
      { label: "Introduction", href: "/docs" },
      { label: "Quickstart", href: "/docs/quickstart" },
      { label: "Authentication", href: "/docs/authentication" },
      { label: "Pricing & credits", href: "/docs/pricing-model" },
    ],
  },
  {
    title: "SDKs",
    items: [
      { label: "JavaScript / TypeScript", href: "/docs/sdks/javascript" },
      { label: "Python", href: "/docs/sdks/python" },
    ],
  },
  {
    title: "API reference",
    items: ENDPOINTS.map((e) => ({
      label: e.name,
      href: `/docs/api/${e.id}`,
    })),
  },
  {
    title: "Platform",
    items: [
      { label: "Feature list (SDK spec)", href: "/docs/features" },
      { label: "Errors & rate limits", href: "/docs/errors" },
    ],
  },
];
