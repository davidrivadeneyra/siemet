const tocLinks = [...document.querySelectorAll("[data-toc-link]")];
const sections = [document.querySelector("#inicio"), ...document.querySelectorAll("[data-article-section]")].filter(Boolean);

if (tocLinks.length && sections.length && "IntersectionObserver" in window) {
  const setActiveLink = (id) => {
    tocLinks.forEach((link) => link.classList.toggle("is-active", link.hash === `#${id}`));
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveLink(visible.target.id);
    },
    { rootMargin: "-18% 0px -68%", threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
  tocLinks.forEach((link) => link.addEventListener("click", () => setActiveLink(link.hash.slice(1))));
}
