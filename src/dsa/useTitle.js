import { useEffect } from "react";

const SITE_TITLE = "Raja Mishra | Java Backend Developer";
const FALLBACK_DESCRIPTION = "Raja Mishra is a Java backend developer working with Spring Boot, PostgreSQL, and AWS. Explore selected projects, experience, and Java learning tools.";

function setMeta(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.setAttribute("content", value);
}

/** Keeps each client-rendered route's search and social metadata in sync. */
export function useTitle(title, description = FALLBACK_DESCRIPTION, indexable = true) {
  useEffect(() => {
    if (indexable) return undefined;
    let robots = document.querySelector('meta[name="robots"]');
    const original = robots?.getAttribute("content");
    // A direct visit can start from the host's static 404 document. Navigating
    // back to a real page must remove its noindex directive as well.
    const previous = original && /noindex/i.test(original) ? "index, follow, max-image-preview:large" : original;
    const created = !robots;
    if (created) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, follow");
    return () => {
      if (created) robots.remove();
      else if (previous === null) robots.removeAttribute("content");
      else robots.setAttribute("content", previous);
    };
  }, [indexable]);

  useEffect(() => {
    const brandedTitle = title.includes("Raja Mishra") ? title : `${title} | Raja Mishra`;
    const conciseDescription = String(description || FALLBACK_DESCRIPTION).replace(/\s+/g, " ").trim().slice(0, 155);
    document.title = brandedTitle;
    setMeta('meta[name="description"]', conciseDescription);
    setMeta('meta[property="og:title"]', brandedTitle);
    setMeta('meta[property="og:description"]', conciseDescription);
    setMeta('meta[name="twitter:title"]', brandedTitle);
    setMeta('meta[name="twitter:description"]', conciseDescription);
    return () => {
      document.title = SITE_TITLE;
      setMeta('meta[name="description"]', FALLBACK_DESCRIPTION);
      setMeta('meta[property="og:title"]', SITE_TITLE);
      setMeta('meta[property="og:description"]', FALLBACK_DESCRIPTION);
      setMeta('meta[name="twitter:title"]', SITE_TITLE);
      setMeta('meta[name="twitter:description"]', FALLBACK_DESCRIPTION);
    };
  }, [title, description]);
}
