/* ==========================================================================
   TOPA — icon set (inline SVG, stroke = currentColor, 24×24 grid)
   No emoji as icons, no icon fonts. Icons are decorative unless labelled by
   the surrounding button; every call site sets aria-hidden on the svg.
   ========================================================================== */
(function () {
  "use strict";

  var P = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    bag: '<path d="M6 8h12l1 11.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    heart:
      '<path d="M12 20s-7.5-4.4-7.5-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.7C19.5 15.6 12 20 12 20Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m14 6-6 6 6 6"/>',
    arrowLeft: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    arrowUpLeft: '<path d="M17 17 7 7m0 7V7h7"/>',
    star: '<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.7Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    truck:
      '<path d="M3 7.5h10v9H3zM13 11h4l3 3v2.5h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    shield: '<path d="M12 4 5.5 6.6v5.2c0 4 2.7 6.9 6.5 8.2 3.8-1.3 6.5-4.2 6.5-8.2V6.6Z"/><path d="m9 12 2 2 4-4"/>',
    refresh: '<path d="M4.5 10a8 8 0 0 1 13.6-3.2L20 9"/><path d="M20 4.5V9h-4.5"/><path d="M19.5 14a8 8 0 0 1-13.6 3.2L4 15"/><path d="M4 19.5V15h4.5"/>',
    card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10.5h18M6.5 14.5h3"/>',
    sparkle:
      '<path d="M12 3.5c.6 3.6 1.4 4.4 5 5-3.6.6-4.4 1.4-5 5-.6-3.6-1.4-4.4-5-5 3.6-.6 4.4-1.4 5-5Z"/><path d="M18 15c.3 1.7.8 2.2 2.5 2.5-1.7.3-2.2.8-2.5 2.5-.3-1.7-.8-2.2-2.5-2.5 1.7-.3 2.2-.8 2.5-2.5Z"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5"/>',
    ruler:
      '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>',
    gift: '<path d="M4.5 9.5h15V20h-15zM3 9.5h18M12 9.5V20"/><path d="M12 9.5C10.5 6 9 5 7.5 5.6 6 6.2 6.4 8.4 8 9.5M12 9.5C13.5 6 15 5 16.5 5.6 18 6.2 17.6 8.4 16 9.5"/>',
    phone: '<path d="M7 4.5h3l1.5 4-2 1.5a10 10 0 0 0 4.5 4.5l1.5-2 4 1.5v3A2.5 2.5 0 0 1 17 20C10.4 19.6 4.4 13.6 4 7A2.5 2.5 0 0 1 7 4.5Z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0c0 5 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.5"/>',
    instagram:
      '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.3h.01"/>',
    telegram: '<path d="m20 5-3 14-6-4.5L20 5ZM11 14.5 6 12l13-6.5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    alert: '<path d="M12 4.5 21 19.5H3Z"/><path d="M12 10v4M12 16.8h.01"/>',
    leaf: '<path d="M5 19c0-7 5-12 14-13-1 9-6 14-13 14"/><path d="M5 19c3-4 6-6 9-7"/>',
    scissors:
      '<circle cx="7" cy="6.5" r="2.2"/><circle cx="7" cy="17.5" r="2.2"/><path d="M8.8 7.8 19 17M8.8 16.2 19 7"/>',
    wish: '<path d="M12 20s-7.5-4.4-7.5-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.7C19.5 15.6 12 20 12 20Z"/>'
  };

  window.svgIcon = function svgIcon(name, extra) {
    var body = P[name] || P.sparkle;
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"' +
      (extra ? " " + extra : "") +
      ">" +
      body +
      "</svg>"
    );
  };
})();
