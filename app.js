/* ============================================================
   The Phantom Tax — interactions
   Vanilla JS, no dependencies.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- formatting helpers ---------- */
  function fmtMoney(billions) {
    // input in $ billions, return human string
    if (billions >= 1) return "$" + trim(billions) + "B";
    var m = billions * 1000;
    if (m >= 1) return "$" + trim(m) + "M";
    var k = m * 1000;
    return "$" + Math.round(k) + "K";
  }
  function trim(n) {
    // up to 2 decimals, no trailing zeros
    return parseFloat(n.toFixed(2)).toLocaleString("en-US");
  }
  function pct(n) { return parseFloat(n.toFixed(1)) + "%"; }

  /* ============================================================
     SCROLL PROGRESS
     ============================================================ */
  var progress = document.getElementById("scrollProgress");
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    progress.style.width = (p * 100).toFixed(2) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ============================================================
     REVEAL ON SCROLL + bar/counter triggers
     ============================================================ */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      // counters
      e.target.querySelectorAll("[data-count]").forEach(startCounter);
      if (e.target.hasAttribute("data-count")) startCounter(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll(".reveal, .split, .valbar, .rcard").forEach(function (el) {
    io.observe(el);
  });

  /* ============================================================
     ANIMATED COUNTERS
     ============================================================ */
  function startCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    var target = parseFloat(el.dataset.target != null ? el.dataset.target : el.dataset.count);
    var prefix = el.dataset.prefix || "";
    var suffix = el.dataset.suffix || "";
    var format = el.dataset.format || "auto";

    if (reduceMotion) { el.textContent = render(target); return; }

    var dur = 1400, start = performance.now();
    function render(v) {
      var out;
      if (format === "int") out = Math.round(v).toLocaleString("en-US");
      else if (format === "dec") out = (Math.round(v * 10) / 10).toLocaleString("en-US");
      else out = (Math.round(v * 10) / 10).toString();
      return prefix + out + suffix;
    }
    function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = render(target * eased);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = render(target);
    }
    requestAnimationFrame(tick);
  }

  /* ============================================================
     FORCED-SALE SIMULATOR
     ============================================================ */
  var elNet = document.getElementById("netWorth");
  var elIll = document.getElementById("illiquid");

  var out = {
    net:        document.getElementById("netWorthOut"),
    ill:        document.getElementById("illiquidOut"),
    total:      document.getElementById("totalBill"),
    annual:     document.getElementById("annualBill"),
    liquid:     document.getElementById("liquidCash"),
    forced:     document.getElementById("forcedSale"),
    forcedSub:  document.getElementById("forcedSaleSub"),
    forcedCard: document.getElementById("shortfallCard"),
    dilution:   document.getElementById("dilution"),
    dilutionSub:document.getElementById("dilutionSub"),
    ownerKeep:  document.getElementById("ownerKeep"),
    ownerSold:  document.getElementById("ownerSold"),
    ownerPct:   document.getElementById("ownerPct"),
    verdict:    document.getElementById("verdict")
  };

  function simulate() {
    var net = parseFloat(elNet.value);          // $B
    var illPct = parseFloat(elIll.value) / 100;  // fraction

    var illiquidVal = net * illPct;              // $B locked in company
    var liquidVal = net * (1 - illPct);          // $B spendable

    var totalTax = net * 0.05;                   // 5% one-time
    var annualTax = totalTax / 5;                // billed over 5 yrs

    // Liquid cash must cover the bill first; remainder forces a sale.
    var forced = Math.max(0, totalTax - liquidVal);
    forced = Math.min(forced, illiquidVal);      // can't sell more than you own

    var dilution = illiquidVal > 0 ? (forced / illiquidVal) * 100 : 0;
    var remainStake = 100 - dilution;

    // --- write outputs ---
    out.net.textContent = "$" + trim(net) + "B";
    out.ill.textContent = Math.round(illPct * 100) + "%";

    out.total.textContent = fmtMoney(totalTax);
    out.annual.textContent = fmtMoney(annualTax) + " / yr for 5 years";

    out.liquid.textContent = fmtMoney(liquidVal);

    out.forced.textContent = forced > 0 ? fmtMoney(forced) : "$0";
    out.dilution.textContent = pct(dilution);

    out.ownerKeep.style.width = remainStake + "%";
    out.ownerSold.style.width = dilution + "%";
    out.ownerPct.textContent = pct(remainStake);

    var hot = forced > 0;
    out.forcedCard.classList.toggle("is-hot", hot);
    if (hot) {
      out.forcedSub.textContent = "Even all liquid wealth falls short";
      out.dilutionSub.textContent = "of the company sold to outside buyers";
    } else {
      out.forcedSub.textContent = "Liquid wealth covers the 5% — this time";
      out.dilutionSub.textContent = "no shares sold — yet";
    }

    out.verdict.innerHTML = verdictFor(net, illPct, forced, dilution);
  }

  function verdictFor(net, illPct, forced, dilution) {
    var bill = net * 0.05;
    if (forced <= 0) {
      return "Still <strong>" + fmtMoney(bill) +
        "</strong> owed in <em>cash</em> on wealth that mostly isn't cash. Push the illiquid slider toward 99% — where most founders actually live — and even spending every liquid dollar won't cover the bill.";
    }
    if (dilution >= 3) {
      return "The cash is gone. They must sell <strong>" + fmtMoney(forced) + "</strong> — about " +
        pct(dilution) + " of the company — into a market that may have no buyer, to pay tax on a gain they never took. <strong>Then the bill returns next year.</strong>";
    }
    return "Their liquid wealth runs dry. <strong>" + fmtMoney(forced) +
      "</strong> now has to come out of the business itself — a forced, real sale to settle a purely phantom gain.";
  }

  elNet.addEventListener("input", simulate);
  elIll.addEventListener("input", simulate);
  simulate();

  /* ============================================================
     SHARE
     ============================================================ */
  var shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var data = {
        title: "The Phantom Tax",
        text: "California wants to tax money that doesn't exist yet. Run the numbers:",
        url: window.location.href
      };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          var old = shareBtn.textContent;
          shareBtn.textContent = "Link copied ✓";
          setTimeout(function () { shareBtn.textContent = old; }, 1800);
        });
      }
    });
  }
})();
