"""Curated schema.org type catalog.

Gives the agents a compact, typed target so output is structured (Person,
Organization, Article, …) instead of a dump of URLs. Property names follow
schema.org (https://schema.org). The supervisor picks a @type; the structure
agent fills its properties and returns JSON-LD (@context + @type).
"""

SCHEMA_TYPES: dict[str, list[str]] = {
    "Organization": [
        "name", "legalName", "description", "url", "logo", "foundingDate",
        "founder", "address", "email", "telephone", "sameAs",
        "numberOfEmployees", "slogan",
    ],
    "Person": [
        "name", "givenName", "familyName", "jobTitle", "worksFor", "url",
        "image", "email", "telephone", "sameAs", "description", "address",
    ],
    "NewsArticle": [
        "headline", "description", "author", "datePublished", "dateModified",
        "publisher", "articleSection", "keywords", "url", "image", "wordCount",
    ],
    "Article": [
        "headline", "description", "author", "datePublished", "dateModified",
        "publisher", "articleSection", "keywords", "url", "image",
    ],
    "WebPage": [
        "name", "description", "url", "primaryImageOfPage", "breadcrumb",
        "keywords", "inLanguage", "datePublished",
    ],
    "WebSite": [
        "name", "url", "description", "publisher", "inLanguage", "sameAs",
    ],
    "Product": [
        "name", "description", "brand", "sku", "image", "url", "category",
        "offers",           # {price, priceCurrency, availability}
        "aggregateRating",  # {ratingValue, reviewCount}
    ],
    "Event": [
        "name", "description", "startDate", "endDate", "location", "organizer",
        "offers", "url", "eventStatus", "image",
    ],
    "Place": [
        "name", "description", "address", "geo", "telephone", "url", "image",
        "openingHours",
    ],
    "Thing": ["name", "description", "url", "image"],
}


def schema_catalog_text() -> str:
    """Compact catalog string for the supervisor prompt."""
    lines = []
    for t, props in SCHEMA_TYPES.items():
        lines.append(f"- {t}: {', '.join(props)}")
    return "\n".join(lines)


def properties_for(schema_type: str) -> list[str]:
    return SCHEMA_TYPES.get(schema_type, SCHEMA_TYPES["Thing"])


VALID_TYPES = list(SCHEMA_TYPES.keys())
