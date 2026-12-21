/**
 * js/main.js — the page's entry point (index.html). It only starts js/app.js, once every module has been read: so
 * nothing in app.js runs while the modules are still being defined. Inside Maryam's own activity layer (js/io/marc.js)
 * the page does not start: it hands the result to the page around it and stops, writing nothing.
 */
import { arrenca } from "./app.js?v=142";
import { reenvia } from "./io/marc.js?v=142";

if (reenvia(window))
  document.documentElement.setAttribute("data-llest", ""); // index.html's watchdog: no reload
else arrenca();
