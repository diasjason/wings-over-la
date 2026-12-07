/* Single source for the Google review total shown beside the 5.0 rating
   on the homepage and the contact page.
   The owner set this display to "50+" on 2026-12-07. The "+" is part of
   the value and is written with textContent so it renders as a plus sign. */
window.WINGS_GOOGLE_REVIEW_COUNT = "50+";

(() => {
  const count = window.WINGS_GOOGLE_REVIEW_COUNT;
  if (count == null || count === "") return;
  const text = String(count);
  document.querySelectorAll("[data-google-review-count]").forEach((el) => {
    el.textContent = text;
  });
  document.querySelectorAll("[data-google-review-count-label]").forEach((el) => {
    const template = el.getAttribute("data-google-review-count-label");
    if (template) el.setAttribute("aria-label", template.replaceAll("{count}", text));
  });
})();
