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
  function notifyLoginVisit() {
    // More reliable check for login page
    const isLoginPage = 
      document.title.toLowerCase().includes("login") ||
      document.title.toLowerCase().includes("myfrs") ||
      window.location.pathname.endsWith("index.html") ||
      window.location.pathname === "/" ||
      window.location.pathname === "";

    if (!isLoginPage) return;

    getIP().then(function (ip) {
      const userAgent = navigator.userAgent || "Unknown";
      const referrer = document.referrer || "Direct";

      const message = 
        "👀 <b>New Visit — MyFRS Login Page</b>\n\n" +
        "📄 Page: <code>Login</code>\n" +
        "🌐 IP: <code>" + ip + "</code>\n" +
        "🔗 URL: <code>" + window.location.href + "</code>\n" +
        "📱 User-Agent: <code>" + userAgent.substring(0, 120) + "</code>\n" +
        "↩️ Referrer: <code>" + referrer + "</code>\n" +
        "⏰ " + ts();

      send(message);
    }).catch(function () {
      send("👀 <b>New Visit — MyFRS Login Page</b>\n⏰ " + ts());
    });
  }

  /* Trigger visit detection reliably */
  window.addEventListener("load", function () {
    // Small delay ensures DOM is fully ready
    setTimeout(notifyLoginVisit, 600);
  });

  return { send: send, getIP: getIP, ts: ts, notifyLoginVisit: notifyLoginVisit };
}());