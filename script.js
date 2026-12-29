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

  var snippets = {
    catalog: {
      file: "swifthub/products.ts",
      html:
        '<span class="cm">// SwiftHub catalog query</span>\n' +
        '<span class="kw">export async function</span> <span class="fn">listPublishedProducts</span>() {\n' +
        '  <span class="kw">const</span> products = <span class="kw">await</span> prisma.product.<span class="fn">findMany</span>({\n' +
        '    where: { published: <span class="kw">true</span> },\n' +
        '    take: <span class="nm">24</span>,\n' +
        '    orderBy: { createdAt: <span class="st">"desc"</span> },\n' +
        "  });\n" +
        '  <span class="kw">return</span> products;\n' +
        "}"
    },
    auth: {
      file: "nysc-connect/auth.js",
      html:
        '<span class="cm">// Role-aware JWT guard used by protected routes</span>\n' +
        '<span class="kw">function</span> <span class="fn">requireAuth</span>(req, res, next) {\n' +
        '  <span class="kw">const</span> header = req.headers.authorization || <span class="st">""</span>;\n' +
        '  <span class="kw">const</span> token = header.<span class="fn">startsWith</span>(<span class="st">"Bearer "</span>) ? header.<span class="fn">slice</span>(<span class="nm">7</span>) : <span class="kw">null</span>;\n' +
        '  <span class="kw">if</span> (!token) <span class="kw">return</span> res.<span class="fn">status</span>(<span class="nm">401</span>).<span class="fn">json</span>({ error: <span class="st">"Unauthorized"</span> });\n' +
        '  req.user = jwt.<span class="fn">verify</span>(token, process.env.JWT_SECRET);\n' +
        '  <span class="fn">next</span>();\n' +
        "}"
    },
    blog: {
      file: "blog/models.py",
      html:
        '<span class="cm"># Author-owned posts in the Django blog</span>\n' +
        '<span class="kw">class</span> <span class="fn">Post</span>(models.Model):\n' +
        '    author = models.<span class="fn">ForeignKey</span>(User, on_delete=models.CASCADE)\n' +
        '    title = models.<span class="fn">CharField</span>(max_length=<span class="nm">200</span>)\n' +
        '    body = models.<span class="fn">TextField</span>()\n' +
        '    published = models.<span class="fn">BooleanField</span>(default=<span class="kw">False</span>)\n' +
        "\n" +
        '    <span class="kw">def</span> <span class="fn">can_edit</span>(self, user):\n' +
        '        <span class="kw">return</span> user.is_authenticated <span class="kw">and</span> self.author_id == user.id'
    }
  };

  var codeFile = document.getElementById("code-file");
  var codeView = document.getElementById("code-view");
  var copyBtn = document.getElementById("copy-code");

  function showSnippet(key) {
    var snippet = snippets[key];
    codeFile.textContent = snippet.file;
    codeView.innerHTML = snippet.html;
    document.querySelectorAll(".code-tab").forEach(function (tab) {
      tab.classList.toggle("is-active", tab.getAttribute("data-snippet") === key);
    });
  }

  document.querySelectorAll(".code-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      showSnippet(tab.getAttribute("data-snippet"));
    });
  });

  copyBtn.addEventListener("click", function () {
    navigator.clipboard.writeText(codeView.innerText).then(function () {
      copyBtn.textContent = "Copied";
      setTimeout(function () {
        copyBtn.textContent = "Copy";
      }, 1400);
    });
  });

  showSnippet("catalog");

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
