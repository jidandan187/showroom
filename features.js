/* Thomy Showroom — fitur tambahan v34
   Simulasi cicilan, lupa password, info lokasi & testimoni, Google Analytics, PWA.
   Dimuat setelah script.js (memakai SITE_CONFIG, CONTACT_WA, setAuthMessage, authReady). */
(function(){
  "use strict";
  const cfg = (typeof SITE_CONFIG !== "undefined") ? SITE_CONFIG : {};
  const rp = n => "Rp " + Math.round(n).toLocaleString("id-ID");

  /* ---------- 1. Simulasi cicilan (di halaman detail mobil) ---------- */
  window.renderInstallment = function(car){
    const box = document.querySelector("#calcBox");
    if(!box) return;
    const price0 = (typeof priceValue === "function") ? priceValue(car) : 0;
    box.innerHTML =
      '<div class="calc-head"><b>SIMULASI CICILAN</b><small>Perkiraan, bukan penawaran resmi</small></div>' +
      '<label class="calc-field">Harga mobil (Rp)<input id="calcPrice" inputmode="numeric" autocomplete="off" placeholder="Masukkan harga"></label>' +
      '<label class="calc-field">Uang muka (DP) <b id="calcDpInfo"></b><input id="calcDp" type="range" min="10" max="70" step="5" value="20"></label>' +
      '<div class="calc-row">' +
        '<label class="calc-field">Tenor<select id="calcTenor">' + [1,2,3,4,5,6,7].map(y => '<option value="' + y + '"' + (y === 4 ? " selected" : "") + '>' + y + ' tahun</option>').join("") + '</select></label>' +
        '<label class="calc-field">Bunga flat / tahun (%)<input id="calcRate" inputmode="decimal" value="' + (Number(cfg.bungaFlat) || 5) + '"></label>' +
      '</div>' +
      '<div class="calc-result"><small>Perkiraan cicilan per bulan</small><strong id="calcMonthly">—</strong><span id="calcSummary">Isi harga mobil untuk melihat hitungan.</span></div>' +
      '<a class="button button-orange calc-wa" id="calcWa" target="_blank" rel="noopener">AJUKAN SIMULASI VIA WHATSAPP ↗</a>' +
      '<p class="calc-note">Hitungan memakai bunga flat. Belum termasuk asuransi, biaya administrasi, dan provisi. Besaran sebenarnya mengikuti leasing/bank.</p>';

    const $ = id => box.querySelector(id);
    const priceEl = $("#calcPrice");
    if(price0) priceEl.value = price0.toLocaleString("id-ID");

    function update(){
      const price = Number(priceEl.value.replace(/\D/g, "")) || 0;
      const pct = Number($("#calcDp").value);
      const years = Number($("#calcTenor").value);
      const rate = Math.max(0, parseFloat(String($("#calcRate").value).replace(",", ".")) || 0);
      const dp = price * pct / 100;
      $("#calcDpInfo").textContent = pct + "%" + (price ? " · " + rp(dp) : "");
      let msg = "Halo Thomy Showroom, saya ingin simulasi kredit untuk " + car.brand + " " + car.name + " tahun " + car.year + ".";
      if(!price){
        $("#calcMonthly").textContent = "—";
        $("#calcSummary").textContent = "Isi harga mobil untuk melihat hitungan.";
      }else{
        const loan = price - dp;
        const monthly = (loan + loan * rate / 100 * years) / (years * 12);
        const roundedMonthly = Math.round(monthly / 1000) * 1000;
        $("#calcMonthly").textContent = rp(roundedMonthly) + " / bln";
        $("#calcSummary").textContent = "DP " + rp(dp) + " · pinjaman " + rp(loan) + " · " + years + " tahun";
        msg += "\nHarga: " + rp(price) + "\nDP: " + pct + "% (" + rp(dp) + ")\nTenor: " + years + " tahun, bunga flat " + rate + "%/tahun\nEstimasi cicilan: " + rp(roundedMonthly) + " per bulan\nBoleh dibantu penawaran kreditnya?";
      }
      $("#calcWa").href = "https://wa.me/" + CONTACT_WA + "?text=" + encodeURIComponent(msg);
    }
    priceEl.addEventListener("input", () => {
      const digits = priceEl.value.replace(/\D/g, "");
      priceEl.value = digits ? Number(digits).toLocaleString("id-ID") : "";
      update();
    });
    ["#calcDp", "#calcTenor", "#calcRate"].forEach(id => $(id).addEventListener("input", update));
    update();
  };

  /* ---------- 2. Lupa password ---------- */
  const forgot = document.querySelector("#forgotPassword");
  if(forgot){
    forgot.addEventListener("click", async () => {
      const email = document.querySelector("#authEmail").value.trim();
      if(!/^\S+@\S+\.\S+$/.test(email)){ setAuthMessage("Isi email akunmu di atas dulu, lalu tekan \"Lupa password?\"."); return; }
      if(!authReady()){ setAuthMessage("Firebase belum dikonfigurasi."); return; }
      forgot.disabled = true; setAuthMessage("Mengirim link reset...", false);
      try{
        await window.thomyAuth.sendPasswordResetEmail(email);
        setAuthMessage("Link reset password dikirim ke " + email + ". Cek inbox atau folder spam.", false);
      }catch(err){ setAuthMessage(authErrorMessage(err)); }
      finally{ forgot.disabled = false; }
    });
  }

  /* ---------- 3. Info lokasi, jam buka, testimoni ---------- */
  (function infoBlocks(){
    const anchor = document.querySelector("#kontak");
    if(!anchor) return;
    const mk = (tag, cls, text) => { const e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; };
    if(cfg.alamat || cfg.jamBuka || cfg.mapsUrl){
      const sec = mk("section", "info-showroom section-wrap"); sec.id = "info-showroom";
      const head = mk("div", "section-heading"); const hd = mk("div");
      hd.appendChild(mk("p", "eyebrow", "KUNJUNGI KAMI"));
      const h2 = mk("h2"); h2.append("LOKASI & ", mk("span", "", "JAM BUKA.")); hd.appendChild(h2); head.appendChild(hd); sec.appendChild(head);
      const grid = mk("div", "info-grid");
      if(cfg.alamat){ const c = mk("div", "info-card"); c.append(mk("small", "", "ALAMAT"), mk("b", "", cfg.alamat));
        if(cfg.mapsUrl){ const a = mk("a", "button button-dark", "BUKA DI GOOGLE MAPS ↗"); a.href = cfg.mapsUrl; a.target = "_blank"; a.rel = "noopener"; c.appendChild(a); }
        grid.appendChild(c); }
      if(cfg.jamBuka){ const c = mk("div", "info-card"); c.append(mk("small", "", "JAM BUKA"), mk("b", "", cfg.jamBuka)); grid.appendChild(c); }
      sec.appendChild(grid); anchor.parentNode.insertBefore(sec, anchor);
    }
    if(Array.isArray(cfg.testimoni) && cfg.testimoni.length){
      const sec = mk("section", "testi section-wrap"); sec.id = "testimoni";
      const head = mk("div", "section-heading"); const hd = mk("div");
      hd.appendChild(mk("p", "eyebrow", "TESTIMONI"));
      const h2 = mk("h2"); h2.append("KATA ", mk("span", "", "PEMBELI.")); hd.appendChild(h2); head.appendChild(hd); sec.appendChild(head);
      const grid = mk("div", "testi-grid");
      cfg.testimoni.slice(0, 6).forEach(t => {
        const c = mk("figure", "testi-card");
        c.append(mk("blockquote", "", "“" + (t.teks || "") + "”"));
        const cap = mk("figcaption"); cap.append(mk("b", "", t.nama || "Pembeli"), mk("span", "", t.mobil ? " · " + t.mobil : ""));
        c.appendChild(cap); grid.appendChild(c);
      });
      sec.appendChild(grid); anchor.parentNode.insertBefore(sec, anchor);
    }
  })();

  /* ---------- 4. Google Analytics (aktif jika SITE_CONFIG.gaId diisi) ---------- */
  if(cfg.gaId && /^G-[A-Z0-9]+$/i.test(cfg.gaId)){
    const s = document.createElement("script"); s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.gaId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", cfg.gaId);
    // Catat aksi penting: buka detail mobil & klik WhatsApp
    document.addEventListener("click", e => {
      const d = e.target.closest("[data-detail]"); if(d) gtag("event", "view_item", {item_id: d.dataset.detail});
      const w = e.target.closest("a[href*='wa.me']"); if(w) gtag("event", "click_whatsapp");
    });
  }

  /* ---------- 5. PWA: bisa dipasang di layar utama ---------- */
  if("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")){
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }
})();
