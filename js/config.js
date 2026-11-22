// Official support address (Will, November 21, 2026).
// Also keep this literal in the HTML of every page (no-JS fallback).
const SUPPORT_EMAIL = "support@noshotapp.io";

document.querySelectorAll(".support-email").forEach((el) => {
  el.textContent = SUPPORT_EMAIL;
  if (el.tagName === "A") el.setAttribute("href", "mailto:" + SUPPORT_EMAIL);
});
