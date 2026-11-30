/* Layered side profiles for the route, in a shared 30 × 42 drawing space. */
(function () {
  "use strict";

  var ink = "#56392a";
  var gold = "#e2b96b";
  var paper = "#eddbb1";
  function path(d, fill, stroke) {
    return '<path d="' + d + '" fill="' + fill + '" stroke="' + (stroke || ink) + '"/>';
  }
  function leg(cls, d, fill) {
    return '<g class="paper-leg ' + cls + '">' + path(d, fill) + '</g>';
  }
  function person(back, coat, front, trousers) {
    return back +
      leg("paper-leg-back", "M13 27l3 1-1 8-4 2-3-1 4-3z", "#9b795a") +
      leg("paper-leg-front", "M13 27l5 1-2 9-4 2-4-1 4-3z", trousers) +
      '<g class="paper-body">' + coat + front + '</g>';
  }

  var portraits = {
    wukong: person(
      path("M20 28q8-1 6-7 5 7-2 10l-4 0z", "#9b532c"),
      path("M11 17l8-2 4 8-4 8-10-2 2-6-3-3z", "#be823c") +
      path("M10 25l11 1-2 3-10-1z", "#87402c") +
      path("M16 19l3 1-3 6-7-2 1-3 5 2z", "#dfa650"),
      path("M12 9l3-3 6 2 1 6-4 5-6-2-1-2-4-1 2-4z", "#a66236") +
      path("M12 11l5-1 2 4-2 3-4-1-2-2-3-1z", "#ebbc7d") +
      path("M8 10l5-2 8 1-1 2-8-1-4 2z", gold) +
      path("M5 6h1v29H5z", "#ad6a33", "#74462c") +
      path("M4.4 5h2.2v4H4.4zM4.4 31h2.2v4H4.4z", gold),
      "#503a2e"
    ),
    tang: person(
      path("M18 17l5 2 1 12-5 1-2-7z", "#98513a"),
      path("M10 18l7-3 5 6 2 12-16-1 2-7-2-3z", "#b54934") +
      path("M11 18l5-2 3 12-2 5-6-1 3-9z", "#e4ac62") +
      path("M11 25l7 4m-8 1 8 2m3-11 1 7", "none", "#f1cb87"),
      path("M10 9l6-1 3 3-1 6-6 1-3-4-2-1 2-2z", "#ecbf92") +
      path("M8 10l1-5 3 2 2-4 2 4 4-2-1 5-6 1z", "#a34b36") +
      path("M8 10h11", "none", gold) +
      path("M4 5v32m0-31c-5 0-4 7 0 7 5 0 4-7 0-7z", "none", "#a66e30"),
      "#7b4836"
    ),
    bailong:
      path("M25 20q7 2 5 9l-2-2-4-3z", "#8f8573") +
      leg("paper-leg-back", "M9 24l3 1-2 8 2 4-3 0-2-4z", "#b7b2a0") +
      leg("paper-leg-back paper-hind-leg", "M23 24l3 1-1 7 2 5h-3l-2-5z", "#b7b2a0") +
      leg("paper-leg-front", "M8 25l3-1-1 8-2 5H5l2-5z", "#e5ddc9") +
      leg("paper-leg-front paper-hind-leg", "M22 25h4l-1 7-2 5h-3l2-5z", "#e5ddc9") +
      '<g class="paper-body">' +
      path("M6 14l1-5 2 3 3-3 1 6 3 6 8-1 4 4-1 5-7 1-10-1-4-4 0-5-5 2-1-3z", "#eee4cf") +
      path("M10 13l2 1 4 7-3 3-2-4z", "#b3aea0") +
      path("M16 20l8-1 2 3-2 5-8-1z", "#a95038") +
      path("M17 22l8-1m-12-4-7 3", "none", "#8e5a3d") +
      path("M5 15l1.1-.4.4.8-1 .5z", ink) + "</g>",
    bajie: person(
      path("M19 17l7-6 2 1-6 9z", "#8b6842") +
      path("M25 13l1-5 5-2 1 1-4 2-1 4z", "#887064"),
      path("M10 16l10 1 5 8-4 7-12-1-4-5 2-6z", "#77665d") +
      path("M9 26l13 1-2 4-10-1z", "#af825a") +
      path("M16 18l5 2-4 5-7-1 1-3 5 1z", "#a39482"),
      path("M11 8l5-1 6 3-1 6-5 3-7-2-2-2-4 0-1-3 2-2 5 1z", "#c39479") +
      path("M16 9l4-4 2 3-1 4-4 1z", "#b38168") +
      path("M7 10l4-5 7 0 2 4-6 1z", "#5d4b43") +
      path("M5 12h1m6 1h1", "none"),
      "#53463d"
    ),
    shaseng: person(
      path("M2 11l28 5-.4 1.3-28-5z", "#ab7947") +
      path("M23 15l1 9m5-8-1 8", "none") +
      path("M22 23l7 1 1 6-8 1-2-4z", "#9a7858"),
      path("M10 18l8-2 4 5 0 9-5 2-9-3 2-6-3-1z", "#537262") +
      path("M10 25l11 1-1 3-11-1z", "#bd9c5d") +
      path("M17 21l-6 2-3-2 1-2 4 1 3-2z", "#a66f4a") +
      path("M13 18l1 4 2 .8 2-2 1-3", "none", paper),
      path("M11 8l4-2 5 1 1 4-2 5-6 1-4-3-2-1 2-2z", "#b47e5a") +
      path("M10 8l2-3 7 1 2 3-5-1-4 1zM11 14l5 0 3-2 0 4-3 3-4-2z", "#574134"),
      "#4a5445"
    )
  };

  window.xiyouPaperFigure = function (id) {
    return '<ellipse class="paper-feet" cx="15" cy="39" rx="10.5" ry="2.4"/>' + (portraits[id] || "");
  };
})();
