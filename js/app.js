(function () {
  "use strict";

  // -------------------------------------------------------------------
  // Config
  // API_URL is set in index.html (supports __API_URL__ token replacement
  // at container startup, or falls back to window.location.origin).
  // -------------------------------------------------------------------
  var API_URL = (window.API_URL || "").replace(/\/$/, "") || window.location.origin;

  // -------------------------------------------------------------------
  // DOM refs
  // -------------------------------------------------------------------
  var statusText     = document.getElementById("statusText");
  var statusDot      = document.querySelector(".dot");
  var apiUrlDisplay  = document.getElementById("apiUrlDisplay");
  var fetchBtn       = document.getElementById("fetchBtn");
  var responseBox    = document.getElementById("responseBox");

  // -------------------------------------------------------------------
  // Init
  // -------------------------------------------------------------------
  function init() {
    // Show the resolved API URL
    apiUrlDisplay.textContent = API_URL + "/api/items";

    // Mark the page as alive
    setStatus("green", "Page loaded successfully — nginx is serving static files");

    // Wire up the fetch button
    fetchBtn.addEventListener("click", fetchItems);
  }

  // -------------------------------------------------------------------
  // Fetch /api/items from the configured backend
  // -------------------------------------------------------------------
  function fetchItems() {
    fetchBtn.disabled = true;
    fetchBtn.textContent = "Fetching...";
    setResponseBox("loading", "Sending request to " + API_URL + "/api/items ...");

    fetch(API_URL + "/api/items", {
      method: "GET",
      headers: { "Accept": "application/json" },
    })
      .then(function (res) {
        var status = res.status;
        return res.text().then(function (body) {
          return { status: status, body: body };
        });
      })
      .then(function (result) {
        var pretty;
        try {
          pretty = JSON.stringify(JSON.parse(result.body), null, 2);
        } catch (_) {
          pretty = result.body;
        }

        if (result.status >= 200 && result.status < 300) {
          setStatus("green", "Backend responded with HTTP " + result.status);
          setResponseBox("success", "HTTP " + result.status + "\n\n" + pretty);
        } else {
          setStatus("yellow", "Backend returned HTTP " + result.status);
          setResponseBox("error", "HTTP " + result.status + "\n\n" + pretty);
        }
      })
      .catch(function (err) {
        setStatus("red", "Request failed — backend unreachable or CORS blocked");
        setResponseBox("error", "Error: " + err.message + "\n\nCheck that:\n  1. The backend is running\n  2. API_URL is set correctly\n  3. CORS allows this origin");
      })
      .finally(function () {
        fetchBtn.disabled = false;
        fetchBtn.textContent = "Fetch /api/items";
      });
  }

  // -------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------
  function setStatus(color, message) {
    statusDot.className = "dot dot--" + color;
    statusText.textContent = message;
  }

  function setResponseBox(state, text) {
    responseBox.className = "response-box" + (state !== "loading" ? " " + state : "");
    responseBox.textContent = text;
  }

  // -------------------------------------------------------------------
  // Boot
  // -------------------------------------------------------------------
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
