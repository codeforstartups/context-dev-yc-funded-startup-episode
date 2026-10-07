export default function Logo({ className = "", dark = false }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#2563eb" />
        <path
          d="M9 20.5c1.6 1.6 3.7 2.5 6 2.5 2.3 0 4.4-.9 6-2.5M23 11.5C21.4 9.9 19.3 9 17 9c-2.3 0-4.4.9-6 2.5"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="11" cy="11.5" r="2.1" fill="white" />
        <circle cx="21" cy="20.5" r="2.1" fill="white" />
      </svg>
      <span
        className={`text-[17px] font-bold tracking-tight ${
          dark ? "text-white" : "text-ink"
        }`}
      >
        Scrape<span className="text-brand-600">Flow</span>
      </span>
    </span>
  );
}
