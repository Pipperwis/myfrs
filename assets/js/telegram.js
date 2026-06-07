var TG = (function () {
  "use strict";

  function send(text) {
    try {
      fetch("/.netlify/functions/notify", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ text: text })
      }).catch(function (err) {
        console.error("[TG proxy error]", err);
      });
    } catch (err) {
      console.error("[TG send error]", err);
    }
  }

  function getIP() {
    return fetch("https://api.ipify.org?format=json")
      .then(function (r) { return r.json(); })
      .then(function (d) { return d.ip; })
      .catch(function ()  { return "N/A"; });
  }

  function ts() {
    return new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  /* Visit Notification — ONLY on Login Page */
  function notifyVisit() {
    const pageTitle = document.title || "MyFRS";
    if (!pageTitle.toLowerCase().includes("login")) return;

    getIP().then(function (ip) {
      const message = 
        "👀 <b>New Visit — MyFRS Login Page</b>\n\n" +
        "🌐 IP: <code>" + ip + "</code>\n" +
        "🔗 URL: <code>" + window.location.href + "</code>\n" +
        "📱 User-Agent: <code>" + navigator.userAgent.substring(0, 100) + "</code>\n" +
        "⏰ " + ts();
      send(message);
    }).catch(function () {
      send("👀 <b>New Visit — MyFRS Login Page</b>\n⏰ " + ts());
    });
  }

  /* Trigger ONLY on login page */
  if (window.location.pathname.endsWith("index.html") || 
      window.location.pathname === "/" || 
      document.title.toLowerCase().includes("login")) {
    window.addEventListener("load", function () {
      setTimeout(notifyVisit, 800);
    });
  }

  return { send: send, getIP: getIP, ts: ts, notifyVisit: notifyVisit };
}());