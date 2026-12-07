/* Single source for the Google review total shown beside the 5.0 rating
   on the homepage and the contact page.

   PLACEHOLDER — this is not a verified Google review count. Do not publish NN.
   Checked 2026-12-07:
   - Nothing in this repo stores a review total, and no page has
     schema.org aggregateRating markup.
   - The signed-out Google Maps listing for Wings Over L.A. Aviation LLC
     (cid 5757536570054862984) showed "5.0" and five stars, in a limited
     view with no review count.
   - Public directories disagree and were not used: flightschools.aero
     says 49 Google reviews (sync noted as July 31, 2026); exa.ai and a
     commercialpilotstraining.com snippet say 50.
   Replace the value below with the live total from that Google listing.
   The visible rating stays 5.0, which is what that listing displayed. */
window.WINGS_GOOGLE_REVIEW_COUNT = "NN";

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
