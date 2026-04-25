/**
 * data-loader.js
 * Loads church data and injects it into the page as hidden DOM elements
 * that the existing mass-schedule script reads from.
 *
 * DATA SOURCE PRIORITY:
 * 1. Google Sheets (if SHEET_ID is configured below)
 * 2. Local data/data.json (fallback)
 *
 * ===== GOOGLE SHEETS SETUP =====
 * 1. Create a Google Sheet with 4 tabs named exactly:
 *    "churches", "masses", "confessions", "adorations"
 *
 * 2. Tab "churches" columns (row 1 = headers):
 *    id | title | neighborhood | zone | image | link | instagram | whatsapp | phone | maps | address
 *
 * 3. Tab "masses" columns:
 *    church_id | day | time
 *
 * 4. Tab "confessions" columns:
 *    church_id | day | time | timeEnd
 *
 * 5. Tab "adorations" columns:
 *    church_id | day | time
 *
 * 6. Publish the sheet: File > Share > Publish to web > Entire document > CSV
 * 7. Also share the sheet: Share > Anyone with the link > Viewer
 * 8. Copy the Sheet ID from the URL (the long string between /d/ and /edit)
 * 9. Paste it below in SHEET_ID
 * ================================
 */
(function () {
  // ====== CONFIGURE HERE ======
  // Paste your Google Sheet ID here to enable online editing.
  // Leave empty ("") to use local data/data.json only.
  var SHEET_ID = "1YcHVNzMy0ftzeP1vjK7GjMoZ7LWQ-8HZbZogkGSphgE";
  // ============================

  var LOCAL_URL = "data/data.json";

  function sheetTabUrl(tabName) {
    return "https://docs.google.com/spreadsheets/d/" + SHEET_ID +
      "/gviz/tq?tqx=out:json&sheet=" + encodeURIComponent(tabName);
  }

  // Parse the Google Visualization JSON response into rows
  function parseGvizJson(text) {
    // Response is wrapped in google.visualization.Query.setResponse({...})
    var match = text.match(/google\.visualization\.Query\.setResponse\((.+)\);?\s*$/);
    if (!match) return [];
    var json = JSON.parse(match[1]);
    var cols = json.table.cols.map(function (c) { return (c.label || "").trim(); });
    return json.table.rows.map(function (row) {
      var obj = {};
      row.c.forEach(function (cell, i) {
        obj[cols[i]] = cell ? (cell.v != null ? String(cell.v).trim() : "") : "";
      });
      return obj;
    });
  }

  async function fetchGvizTab(tabName) {
    var res = await fetch(sheetTabUrl(tabName));
    var text = await res.text();
    return parseGvizJson(text);
  }

  async function loadFromGoogleSheets() {
    var churchRows = await fetchGvizTab("churches");
    var massRows = await fetchGvizTab("masses");
    var confessionRows = await fetchGvizTab("confessions");
    var adorationRows = await fetchGvizTab("adorations");

    var churches = {};
    churchRows.forEach(function (r) {
      var id = r.id;
      if (!id) return;
      churches[id] = {
        id: id,
        title: r.title || "",
        neighborhood: r.neighborhood || "",
        zone: r.zone || "",
        image: r.image || "",
        link: r.link || "#",
        instagram: r.instagram || "",
        whatsapp: r.whatsapp || "",
        phone: r.phone || "",
        maps: r.maps || "",
        address: r.address || "",
        masses: [],
        confessions: [],
        adorations: []
      };
    });

    massRows.forEach(function (r) {
      if (churches[r.church_id]) {
        churches[r.church_id].masses.push({ day: r.day, time: r.time });
      }
    });
    confessionRows.forEach(function (r) {
      if (churches[r.church_id]) {
        churches[r.church_id].confessions.push({ day: r.day, time: r.time, timeEnd: r.timeEnd || "" });
      }
    });
    adorationRows.forEach(function (r) {
      if (churches[r.church_id]) {
        churches[r.church_id].adorations.push({ day: r.day, time: r.time });
      }
    });

    return { churches: Object.values(churches) };
  }

  async function loadFromJson() {
    var res = await fetch(LOCAL_URL + "?t=" + Date.now());
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  }

  async function loadData() {
    if (SHEET_ID) {
      try {
        console.log("[data-loader] Loading from Google Sheets...");
        return await loadFromGoogleSheets();
      } catch (e) {
        console.warn("[data-loader] Google Sheets failed, falling back to JSON:", e.message);
      }
    }
    console.log("[data-loader] Loading from data/data.json...");
    return await loadFromJson();
  }

  function injectIntoDOM(data) {
    if (!data.churches || !data.churches.length) {
      console.warn("[data-loader] No churches in data");
      return;
    }

    var listContainer = document.querySelector(".hide.w-dyn-list");
    var itemsContainer;

    if (listContainer) {
      itemsContainer = listContainer.querySelector(".w-dyn-items");
      if (itemsContainer) itemsContainer.innerHTML = "";
    } else {
      listContainer = document.createElement("div");
      listContainer.className = "hide w-dyn-list";
      itemsContainer = document.createElement("div");
      itemsContainer.setAttribute("fs-list-load", "all");
      itemsContainer.setAttribute("fs-list-element", "list");
      itemsContainer.setAttribute("role", "list");
      itemsContainer.className = "w-dyn-items";
      listContainer.appendChild(itemsContainer);
      document.body.appendChild(listContainer);
    }

    var totalItems = 0;

    data.churches.forEach(function (church) {
      var schedules = [].concat(
        (church.masses || []).map(function (s) { return { day: s.day, time: s.time }; }),
        (church.confessions || []).map(function (s) { return { day: s.day, time: s.time }; }),
        (church.adorations || []).map(function (s) { return { day: s.day, time: s.time }; })
      );

      schedules.forEach(function (schedule) {
        var item = document.createElement("div");
        item.setAttribute("data-source-item", "true");
        item.setAttribute("role", "listitem");
        item.className = "w-dyn-item";

        function addDiv(attr, text) {
          var el = document.createElement("div");
          el.setAttribute(attr, "true");
          el.textContent = text || "";
          item.appendChild(el);
        }

        addDiv("data-source-day", schedule.day);
        addDiv("data-source-time", schedule.time);
        addDiv("data-source-title", church.title || church.shortName || "");

        var linkEl = document.createElement("a");
        linkEl.setAttribute("data-source-link", "true");
        linkEl.href = church.link || "#";
        linkEl.className = "w-inline-block";
        item.appendChild(linkEl);

        var imgEl = document.createElement("img");
        imgEl.setAttribute("data-source-image", "true");
        imgEl.src = church.image || "";
        imgEl.alt = "";
        imgEl.loading = "lazy";
        item.appendChild(imgEl);

        addDiv("data-source-neighbor", church.neighborhood);
        addDiv("data-source-instagram", church.instagram);
        addDiv("data-source-whatsapp", church.whatsapp);
        addDiv("data-source-phone", church.phone);
        addDiv("data-source-maps", church.maps);

        itemsContainer.appendChild(item);
        totalItems++;
      });
    });

    var countEl = document.querySelector('[fs-list-element="items-count"]');
    if (countEl) countEl.textContent = totalItems;

    console.log("[data-loader] Injected " + totalItems + " items");
  }

  async function init() {
    try {
      var data = await loadData();
      injectIntoDOM(data);
    } catch (e) {
      console.error("[data-loader] Failed to load data:", e);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
