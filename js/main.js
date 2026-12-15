/**
 * js/main.js — the page's entry point (index.html). It only starts js/app.js, once every module has been read: so
 * nothing in app.js runs while the modules are still being defined.
 */
import { arrenca } from "./app.js?v=66";

arrenca();
