(function () {
  var root = document.documentElement;
  var themeToggle = document.querySelector(".theme-toggle");
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  var toTop = document.querySelector(".to-top");
  var form = document.getElementById("contact-form");

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function syncThemeToggle() {
    var dark = currentTheme() === "dark";
    themeToggle.setAttribute("aria-pressed", dark ? "true" : "false");
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }

  themeToggle.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch (e) {}
    syncThemeToggle();
  });

  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", function (event) {
    var saved;
    try {
      saved = localStorage.getItem("portfolio-theme");
    } catch (e) {
      return;
    }
    if (saved === "dark" || saved === "light") return;
    root.setAttribute("data-theme", event.matches ? "light" : "dark");
    syncThemeToggle();
  });

  syncThemeToggle();

  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scrollAnimation = 0;

  function headerOffset() {
    var header = document.querySelector(".site-header");
    return header ? header.offsetHeight + 8 : 72;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animateScrollTo(targetY) {
    var startY = window.scrollY;
    var distance = targetY - startY;
    if (reduceMotion || Math.abs(distance) < 2) {
      window.scrollTo({ top: targetY, left: 0, behavior: "auto" });
      return;
    }

    if (scrollAnimation) cancelAnimationFrame(scrollAnimation);
    var duration = Math.min(1100, Math.max(520, Math.abs(distance) * 0.42));
    var start = performance.now();

    function frame(now) {
      var progress = Math.min(1, (now - start) / duration);
      window.scrollTo({
        top: startY + distance * easeInOutCubic(progress),
        left: 0,
        behavior: "auto"
      });
      if (progress < 1) {
        scrollAnimation = requestAnimationFrame(frame);
      } else {
        scrollAnimation = 0;
      }
    }

    scrollAnimation = requestAnimationFrame(frame);
  }

  function scrollToHash(hash) {
    var id = (hash || "").replace("#", "");
    if (!id || id === "home" || id === "top") {
      animateScrollTo(0);
      return true;
    }
    var target = document.getElementById(id);
    if (!target) return false;
    var top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
    animateScrollTo(Math.max(0, top));
    return true;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      if (!scrollToHash(hash)) return;
      event.preventDefault();
      if (history.pushState) {
        history.pushState(null, "", hash);
      } else {
        location.hash = hash;
      }
    });
  });

  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("visible");
    });
  }

  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav a");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 }
    );
    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  document.querySelectorAll(".filter-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");
      document.querySelectorAll(".filter-btn").forEach(function (item) {
        item.classList.toggle("is-active", item === button);
      });
      document.querySelectorAll(".project-card").forEach(function (card) {
        var tags = card.getAttribute("data-tags") || "";
        card.classList.toggle("is-hidden", filter !== "all" && tags.indexOf(filter) === -1);
      });
    });
  });

  var snippetOrder = ["catalog", "auth", "blog"];
  var snippets = {
    catalog: {
      file: "swifthub/products.ts",
      code:
        "// SwiftHub catalog query\n" +
        "export async function listPublishedProducts() {\n" +
        "  const products = await prisma.product.findMany({\n" +
        "    where: { published: true },\n" +
        "    take: 24,\n" +
        '    orderBy: { createdAt: "desc" },\n' +
        "  });\n" +
        "  return products;\n" +
        "}"
    },
    auth: {
      file: "nysc-connect/auth.js",
      code:
        "// Role-aware JWT guard used by protected routes\n" +
        "function requireAuth(req, res, next) {\n" +
        '  const header = req.headers.authorization || "";\n' +
        '  const token = header.startsWith("Bearer ") ? header.slice(7) : null;\n' +
        '  if (!token) return res.status(401).json({ error: "Unauthorized" });\n' +
        "  req.user = jwt.verify(token, process.env.JWT_SECRET);\n" +
        "  next();\n" +
        "}"
    },
    blog: {
      file: "blog/models.py",
      code:
        "# Author-owned posts in the Django blog\n" +
        "class Post(models.Model):\n" +
        "    author = models.ForeignKey(User, on_delete=models.CASCADE)\n" +
        "    title = models.CharField(max_length=200)\n" +
        "    body = models.TextField()\n" +
        "    published = models.BooleanField(default=False)\n" +
        "\n" +
        "    def can_edit(self, user):\n" +
        "        return user.is_authenticated and self.author_id == user.id"
    }
  };

  var codeFile = document.getElementById("code-file");
  var codeView = document.getElementById("code-view");
  var copyBtn = document.getElementById("copy-code");
  var codeSection = document.getElementById("code");
  var currentSnippet = "catalog";
  var typeTimer = 0;
  var cycleTimer = 0;
  var typedCount = 0;
  var sectionVisible = false;

  function escapeHtml(value) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightCode(source) {
    var keywords = {
      export: 1, async: 1, function: 1, const: 1, await: 1, return: 1, true: 1,
      false: 1, null: 1, if: 1, class: 1, def: 1, and: 1, False: 1, True: 1
    };
    var html = "";
    var i = 0;
    while (i < source.length) {
      var ch = source.charAt(i);
      var next = source.charAt(i + 1);
      if ((ch === "/" && next === "/") || ch === "#") {
        var end = source.indexOf("\n", i);
        if (end === -1) end = source.length;
        html += '<span class="cm">' + escapeHtml(source.slice(i, end)) + "</span>";
        i = end;
        continue;
      }
      if (ch === '"' || ch === "'") {
        var quote = ch;
        var j = i + 1;
        while (j < source.length && source.charAt(j) !== quote) {
          if (source.charAt(j) === "\\") j += 1;
          j += 1;
        }
        j = Math.min(source.length, j + 1);
        html += '<span class="st">' + escapeHtml(source.slice(i, j)) + "</span>";
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var k = i + 1;
        while (k < source.length && /[A-Za-z0-9_]/.test(source.charAt(k))) k += 1;
        var word = source.slice(i, k);
        var after = source.charAt(k);
        var cls = keywords[word] ? "kw" : after === "(" ? "fn" : "";
        html += cls ? '<span class="' + cls + '">' + escapeHtml(word) + "</span>" : escapeHtml(word);
        i = k;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var n = i + 1;
        while (n < source.length && /[0-9]/.test(source.charAt(n))) n += 1;
        html += '<span class="nm">' + escapeHtml(source.slice(i, n)) + "</span>";
        i = n;
        continue;
      }
      if ("{}()[].,;:=<>!+-*/?|&".indexOf(ch) !== -1) {
        html += '<span class="op">' + escapeHtml(ch) + "</span>";
        i += 1;
        continue;
      }
      html += escapeHtml(ch);
      i += 1;
    }
    return html;
  }

  function syncSnippetControls(key) {
    document.querySelectorAll(".code-tab").forEach(function (tab) {
      var active = tab.getAttribute("data-snippet") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".code-dot").forEach(function (dot) {
      dot.classList.toggle("is-active", dot.getAttribute("data-snippet") === key);
    });
  }

  function clearCodeTimers() {
    if (typeTimer) {
      clearTimeout(typeTimer);
      typeTimer = 0;
    }
    if (cycleTimer) {
      clearTimeout(cycleTimer);
      cycleTimer = 0;
    }
  }

  function renderTyped(snippet, count, withCaret) {
    var visible = snippet.code.slice(0, count);
    codeView.innerHTML = highlightCode(visible) + (withCaret ? '<span class="code-caret" aria-hidden="true"></span>' : "");
  }

  function scheduleCycle() {
    if (reduceMotion || !sectionVisible) return;
    cycleTimer = setTimeout(function () {
      var index = snippetOrder.indexOf(currentSnippet);
      showSnippet(snippetOrder[(index + 1) % snippetOrder.length], false);
    }, 2800);
  }

  function typeNext() {
    var snippet = snippets[currentSnippet];
    typedCount += 1;
    var done = typedCount >= snippet.code.length;
    renderTyped(snippet, typedCount, !done);
    if (done) {
      typeTimer = 0;
      scheduleCycle();
      return;
    }
    typeTimer = setTimeout(typeNext, 28);
  }

  function showSnippet(key, fromUser) {
    var snippet = snippets[key];
    if (!snippet) return;
    currentSnippet = key;
    clearCodeTimers();
    codeFile.textContent = snippet.file;
    syncSnippetControls(key);
    copyBtn.textContent = "Copy";
    if (reduceMotion || !sectionVisible) {
      typedCount = snippet.code.length;
      renderTyped(snippet, typedCount, false);
      if (!reduceMotion && sectionVisible) scheduleCycle();
      return;
    }
    typedCount = 0;
    renderTyped(snippet, 0, true);
    typeTimer = setTimeout(typeNext, fromUser ? 120 : 180);
  }

  document.querySelectorAll(".code-tab, .code-dot").forEach(function (control) {
    control.addEventListener("click", function () {
      showSnippet(control.getAttribute("data-snippet"), true);
    });
  });

  copyBtn.addEventListener("click", function () {
    navigator.clipboard.writeText(snippets[currentSnippet].code).then(function () {
      copyBtn.textContent = "Copied";
      setTimeout(function () {
        copyBtn.textContent = "Copy";
      }, 1400);
    });
  });

  if ("IntersectionObserver" in window && codeSection) {
    var codeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          sectionVisible = entry.isIntersecting;
          if (sectionVisible) {
            showSnippet(currentSnippet, false);
          } else {
            clearCodeTimers();
          }
        });
      },
      { threshold: 0.12 }
    );
    codeObserver.observe(codeSection);
  } else {
    sectionVisible = true;
    showSnippet("catalog", false);
  }

  if (!sectionVisible) {
    typedCount = snippets.catalog.code.length;
    codeFile.textContent = snippets.catalog.file;
    renderTyped(snippets.catalog, typedCount, false);
    syncSnippetControls("catalog");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var message = form.message.value.trim();
    var subject = encodeURIComponent("Portfolio message from " + name);
    var body = encodeURIComponent(message + "\n\nFrom: " + name + " <" + email + ">");
    window.location.href = "mailto:ajahwisdomagaba@gmail.com?subject=" + subject + "&body=" + body;
  });

  window.addEventListener("scroll", function () {
    toTop.classList.toggle("show", window.scrollY > 500);
  });

  toTop.addEventListener("click", function () {
    animateScrollTo(0);
    if (history.pushState) history.pushState(null, "", "#home");
  });
})();
