/* SuperWho capability panels: premium fade-in presentation, dismissible. */
(function (root) {
  var stage = null;
  var current = null;
  var hideTimer = null;
  var replaceTimer = null;

  function getStage() {
    if (!stage) stage = document.getElementById("swPanelStage");
    return stage;
  }

  function iconSvg(id) {
    var stroke = "none";
    var fill = "#1A1200";
    var paths = {
      social: '<path d="M8 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8.5-1a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19.5c.8-2.2 2.5-3.3 4.5-3.3s3.7 1.1 4.5 3.3M14 16.2c.5-.4 1.2-.7 2.5-.7 1.8 0 3.2.9 4 2.5"/>',
      marketing: '<path d="M4 16V8l12-4v16L4 16zm12-12 4 2v12l-4 2"/>',
      content: '<path d="M7 4h7l4 4v12H7V4zm7 0v4h4M9 12h8M9 15h6"/>',
      community: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 1.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3.6 19c.7-2 2.3-3 4.4-3s3.7 1 4.4 3M14 17c.5-.8 1.4-1.3 2.6-1.3 1.5 0 2.6.7 3.2 2"/>',
      calendar: '<path d="M6 6h12v13H6V6zm0 4h12M9 4v4M15 4v4M9 14h2M13 14h2M9 17h6"/>',
      texts: '<path d="M5 6h14v10H8l-3 3V6zm4 3h8M9 12h5"/>',
      calls: '<path d="M7 4.5h3.2l1 3.2-2 1.3a10 10 0 0 0 6 6l1.3-2 3.2 1V19c-5.8 0-14-8.2-14-14.5z"/>',
      website: '<path d="M4 6h16v12H4V6zm0 4h16M11 6c-2 3.5-2 8.5 0 12M13 6c2 3.5 2 8.5 0 12"/>',
      receivables: '<path d="M7 5h10v14H7V5zm3 4h4M10 12h4M10 15h3"/>',
      finance: '<path d="M5 17V9h3v8H5zm6 0V6h3v11h-3zm6 0v-5h3v5h-3z"/>',
      research: '<path d="M10.5 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm4.2-1.3 4 4"/>',
      emails: '<path d="M4 7h16v11H4V7zm0 0 8 6 8-6"/>',
      spreadsheets: '<path d="M6 4h12v16H6V4zm0 5h12M10 4v16"/>',
      ops: '<path d="M12 4l2 2-8 8-2-2 8-8zm4 4l4 4-8 8-4-4 8-8z"/>',
      basics: '<path d="M5 7h14v11H5V7zm0 0 7-3 7 3M12 11v7"/>',
      coo: '<path d="M12 4l7 4v5c0 4-3 7-7 8-4-1-7-4-7-8V8l7-4z"/>',
      ceo: '<path d="M12 3l2.2 4.6L19 8.3l-3.5 3.4.8 4.8L12 14.6 7.7 16.5l.8-4.8L5 8.3l4.8-.7L12 3z"/>'
    };
    var d = paths[id] || paths.basics;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="' + fill + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  }

  function clearTimers() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (replaceTimer) { clearTimeout(replaceTimer); replaceTimer = null; }
  }

  function dismiss(immediate) {
    clearTimers();
    var el = current;
    current = null;
    var mount = getStage();
    if (!el || !mount) {
      if (mount) mount.innerHTML = "";
      return;
    }
    if (immediate) {
      if (el.parentNode) el.parentNode.removeChild(el);
      return;
    }
    el.classList.add("is-out");
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 480);
  }

  function render(view) {
    var panel = document.createElement("article");
    panel.className = "sw-cap-panel";
    panel.setAttribute("data-panel", view.id || "");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", view.title || "SuperWho team");

    var dismissBtn = document.createElement("button");
    dismissBtn.type = "button";
    dismissBtn.className = "sw-cap-dismiss";
    dismissBtn.setAttribute("aria-label", "Dismiss");
    dismissBtn.textContent = "\u00d7";
    dismissBtn.addEventListener("click", function () { dismiss(false); });

    var kicker = document.createElement("p");
    kicker.className = "sw-cap-kicker";
    kicker.textContent = view.kicker || "Your SuperWho team handles this, so you don't have to";
    var top = document.createElement("div");
    top.className = "sw-cap-top";
    var icon = document.createElement("div");
    icon.className = "sw-cap-icon";
    icon.innerHTML = iconSvg(view.id);
    var copy = document.createElement("div");
    copy.className = "sw-cap-copy";
    var title = document.createElement("h3");
    title.textContent = view.title || "";
    copy.appendChild(title);
    top.appendChild(icon);
    top.appendChild(copy);
    panel.appendChild(dismissBtn);
    panel.appendChild(kicker);
    panel.appendChild(top);

    if (view.note) {
      var note = document.createElement("p");
      note.className = "sw-cap-note";
      note.textContent = view.note;
      panel.appendChild(note);
    }

    var list = document.createElement("ul");
    list.className = "sw-cap-list";
    (view.handles || []).forEach(function (item) {
      var li = document.createElement("li");
      li.className = "sw-cap-item";
      li.innerHTML = "<i></i>";
      var span = document.createElement("span");
      span.textContent = item;
      li.appendChild(span);
      list.appendChild(li);
    });
    panel.appendChild(list);

    var meta = document.createElement("div");
    meta.className = "sw-cap-meta";
    if (view.noLonger) {
      var nl = document.createElement("p");
      var nls = document.createElement("strong");
      nls.textContent = "What you no longer do";
      nl.appendChild(nls);
      nl.appendChild(document.createTextNode(view.noLonger));
      meta.appendChild(nl);
    }
    if (view.stillGet) {
      var sg = document.createElement("p");
      sg.className = "sw-cap-still";
      var sgs = document.createElement("strong");
      sgs.textContent = "You still get the results";
      sg.appendChild(sgs);
      sg.appendChild(document.createTextNode(view.stillGet));
      meta.appendChild(sg);
    }
    if (meta.childNodes.length) panel.appendChild(meta);
    return panel;
  }

  function show(view, opts) {
    opts = opts || {};
    if (!view) return;
    var mount = getStage();
    if (!mount) return;
    clearTimers();
    function mountPanel() {
      var panel = render(view);
      current = panel;
      mount.appendChild(panel);
      if (!opts.persist) {
        hideTimer = setTimeout(function () { dismiss(false); }, opts.holdMs || 14000);
      }
    }
    if (current && !opts.immediate) {
      var outgoing = current;
      current = null;
      outgoing.classList.add("is-out");
      replaceTimer = setTimeout(function () {
        if (outgoing.parentNode) outgoing.parentNode.removeChild(outgoing);
        mountPanel();
      }, 420);
      return;
    }
    if (current && opts.immediate) dismiss(true);
    mountPanel();
  }

  function bootDemo() {
    var search = "";
    try { search = String(root.location && location.search || ""); } catch (err) {}
    if (!/[?&]demo=panels(?:&|$)/.test(search)) return;
    try { document.documentElement.classList.add("demo-panels"); } catch (err) {}
    var params = {};
    search.replace(/^\?/, "").split("&").forEach(function (part) {
      var i = part.indexOf("=");
      var k = decodeURIComponent((i < 0 ? part : part.slice(0, i)) || "");
      var v = decodeURIComponent((i < 0 ? "" : part.slice(i + 1)) || "");
      params[k] = v;
    });
    var id = params.panel || params.id || "social";
    var work = params.work || "coaching";
    var pain = params.pain || "keeping up with posting and follow-up";
    function go() {
      var logic = root.SuperWhoChatLogic;
      var view = logic && logic.buildPanelView ? logic.buildPanelView(id, work, pain) : null;
      if (view) show(view, { persist: true });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(go, 240); });
    else setTimeout(go, 240);
  }

  root.SuperWhoPanels = {
    show: show,
    dismiss: dismiss,
    getCurrent: function () { return current; }
  };

  try {
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && current) dismiss(false);
    });
  } catch (err) {}

  bootDemo();
})(typeof window !== "undefined" ? window : this);
