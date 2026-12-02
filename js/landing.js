/*
 * Share landing enhancement (c/ and d/). The page is complete without JS (that is what iMessage and crawlers see).
 * Query values are untrusted: only a UUID token, a "n-n" score and w/l/d tiles are ever read, and nothing is written
 * with innerHTML. No handle, name or free text from the URL is ever shown.
 */
(function () {
  var q = new URLSearchParams(location.search);
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var SCORE = /^(\d{1,2})-(\d{1,2})$/;
  var KEY = /^[wld]{1,12}$/;
  var $ = function (id) { return document.getElementById(id); };
  var STORE = "https://apps.apple.com/us/app/sports-crack/id6833343252";

  function setStore(campaign) {
    var a = $("store"); if (a) a.href = STORE + "?ct=" + campaign + "&mt=8";
  }

  var page = document.body.getAttribute("data-page");
  if (page === "challenge") {
    setStore("challenge");
    var t = q.get("t"), s = SCORE.exec(q.get("s") || ""), k = q.get("k");
    if (t && UUID.test(t)) {
      var open = $("open");
      var link = "faceoff://c/" + t;
      var extra = [];
      if (s) extra.push("s=" + s[1] + "-" + s[2]);
      if (k && KEY.test(k)) extra.push("k=" + k);
      if (extra.length) link += "?" + extra.join("&");
      if (open) { open.href = link; open.className += " show"; }
      var smart = document.querySelector('meta[name="apple-itunes-app"]');
      if (smart) smart.setAttribute("content", "app-id=6833343252, app-argument=" + link);
    }
    if (s) {
      $("score-n").textContent = s[1] + "–" + s[2];
      $("score").hidden = false;
      $("tagline").textContent = "Same questions. Can you beat it?";
    }
    if (k && KEY.test(k)) {
      var tiles = $("tiles"); tiles.textContent = "";
      k.split("").forEach(function (c) { var el = document.createElement("span"); el.className = "tile " + c; tiles.appendChild(el); });
    }
  } else if (page === "daily") {
    setStore("daily");
    var n = parseInt(q.get("n") || "", 10);
    if (n > 0 && n < 100000) $("daily-n").textContent = "#" + n;
  } else {
    setStore("site");
  }
})();
