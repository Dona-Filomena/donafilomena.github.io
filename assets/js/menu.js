/* =========================================================
   DOÑA FILOMENA · Carta (carta.html, para las mesas / QR)
   y Pedidos online (pedir.html, delivery o retiro).
   Los datos están en data.js. body[data-page] = "carta" | "pedir"
   ========================================================= */
(() => {
  "use strict";

  const PAGE = document.body.dataset.page;
  const PEDIR = PAGE === "pedir";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ITEM = Object.fromEntries(MENU.map(i => [i.id, i]));
  const CAT = Object.fromEntries(CATEGORIAS.map(c => [c.id, c]));
  const LOCAL = LOCALES.peninsula;
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const fmt = n => "$" + Number(n).toLocaleString("es-CL");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const hm = min => { const m = ((min % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  const waLink = (num, txt) => `https://wa.me/${num}${txt ? "?text=" + encodeURIComponent(txt) : ""}`;
  // Abre WhatsApp una sola vez. window.open con "noopener" siempre devuelve null, así que el
  // respaldo anterior (location.href) abría WhatsApp dos veces. En celular se abre en la misma pestaña.
  const abrirWA = url => {
    const tactil = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    if (tactil) { location.href = url; return; }
    const w = window.open(url, "_blank");
    if (w) { try { w.opener = null; } catch (e) { /* nada */ } } else location.href = url;
  };
  const telOk = t => String(t).replace(/\D/g, "").length >= 8;
  const nombreItem = it => {
    const pre = CAT[it.cat].pre;
    return pre && !norm(it.nm).startsWith(norm(pre).split(" ")[0]) && !/^hamburguesa/i.test(it.nm) ? `${pre} ${it.nm}` : it.nm;
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }
  };
  // Guarda pedido + cliente en la planilla (Formulario de Google). No bloquea el WhatsApp.
  const registrar = d => {
    if (typeof REGISTRO === "undefined" || !REGISTRO.url) return;
    try {
      const det = [d.dir && `Dirección: ${d.dir}`, d.pago && `Pago: ${d.pago}`, d.nota && `Nota: ${d.nota}`,
        `Cantidad: ${d.cantidad}`, `Acepta promos: ${d.acepta ? "Sí" : "No"}`].filter(Boolean).join(" | ");
      const v = { ...d, detalle: det }, f = new URLSearchParams();
      Object.entries(REGISTRO.campos).forEach(([k, id]) => f.append("entry." + id, v[k] ?? ""));
      fetch(REGISTRO.url, { method: "POST", mode: "no-cors", body: f, keepalive: true });
    } catch { /* sin conexión */ }
  };

  /* ---------- hora de Chile y horario ---------- */
  function ahoraCL() {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Santiago", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(new Date()).map(x => [x.type, x.value]));
      const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
      return { day, min: (Number(p.hour) % 24) * 60 + Number(p.minute), ymd: `${p.year}-${p.month}-${p.day}` };
    } catch {
      const d = new Date(), z = n => String(n).padStart(2, "0");
      return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes(), ymd: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` };
    }
  }
  function estado(loc) {
    const { day, min, ymd } = ahoraCL(), H = loc.horario;
    const ayer = H[(day + 6) % 7], hoyC = cierreDe(loc.id, ymd);
    if (ayer && !cierreDe(loc.id, ymd && sumaDias(ymd, -1))) { const c = toMin(ayer[1]); if (c > 1440 && min < c - 1440) return { open: true, txt: `Abierto · cierra ${hm(c)}` }; }
    const hoy = hoyC ? null : H[day];
    if (hoy) {
      const o = toMin(hoy[0]), c = toMin(hoy[1]);
      if (min >= o && min < c) return { open: true, txt: `Abierto · cierra ${hm(c)}` };
      if (min < o) return { open: false, txt: `Cerrado · abre hoy ${hm(o)}` };
    }
    const pre = hoyC ? `Cerrado por ${hoyC.motivo}` : "Cerrado";
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (H[d] && !cierreDe(loc.id, ymd && sumaDias(ymd, i))) return { open: false, txt: `${pre} · abre ${i === 1 ? "mañana" : "el " + DIAS[d]} ${H[d][0]}` };
    }
    return { open: false, txt: pre };
  }

  /* ---------- cierres especiales (data.js → CIERRES) ---------- */
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const sumaDias = (ymd, n) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  const cierreDe = (locId, ymd) => (typeof CIERRES === "undefined" || !ymd) ? null :
    CIERRES.find(c => c.fecha === ymd && (!c.locales || c.locales.includes(locId))) || null;
  function avisoCierre() {
    if (typeof CIERRES === "undefined" || document.getElementById("avisoCierre")) return;
    const { ymd } = ahoraCL(); if (!ymd) return;
    const c = CIERRES.filter(x => x.fecha >= ymd && (x.avisoDesde || x.fecha) <= ymd).sort((a, b) => a.fecha < b.fecha ? -1 : 1)[0];
    if (!c) return;
    const [y, m, d] = c.fecha.split("-").map(Number), wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const quien = c.locales && c.locales.length === 1 && typeof LOCALES !== "undefined" && LOCALES[c.locales[0]] ? ` en ${LOCALES[c.locales[0]].corto}` : "";
    const txt = c.fecha === ymd
      ? `Hoy ${d} de ${MESES[m - 1]} estamos cerrados${quien} por ${c.motivo}. Puedes dejar tu pedido por WhatsApp y te respondemos al abrir.`
      : `El ${DIAS[wd]} ${d} de ${MESES[m - 1]} cerramos${quien} por ${c.motivo}.`;
    const el = document.createElement("div");
    el.id = "avisoCierre"; el.className = "aviso-cierre"; el.setAttribute("role", "status");
    el.textContent = txt;
    document.body.prepend(el);
  }
  function happyHour() {
    const { day, min } = ahoraCL(), d = toMin(HAPPY_HOUR.desde), h = toMin(HAPPY_HOUR.hasta);
    if (HAPPY_HOUR.dias.includes(day) && min >= d && min < h) return { live: true, title: "Happy Hour activo ahora", sub: HAPPY_HOUR.promo };
    return { live: false, title: "Happy Hour", sub: `${HAPPY_HOUR.texto} · ${HAPPY_HOUR.promo}` };
  }

  /* ---------- estado ---------- */
  const state = {
    cart: Object.fromEntries(Object.entries(store.get("df-cart", {})).filter(([id, q]) => ITEM[id] && q > 0)),
    modo: store.get("df-modo", LOCAL.entrega[0]),
    zona: null,
    q: ""
  };

  /* ---------- tarjetas ---------- */
  const ICON_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>';
  const priceHTML = it => it.precio == null ? `<span class="price q">Consultar</span>` : `<span class="price">${fmt(it.precio)}</span>`;
  const TAGS = { pedido: "Más pedido", casa: "De la casa", economica: "Promo", nuevo: "Nuevo" };
  const tagsHTML = it => (it.tags || []).map(t => `<span class="tag ${t}">${TAGS[t] || t}</span>`).join("");

  function control(id) {
    if (!PEDIR) return "";
    const it = ITEM[id], q = state.cart[id] || 0;
    if (!q) return `<button class="add" data-add="${id}" aria-label="Agregar ${esc(it.nm)}">${ICON_PLUS}</button>`;
    return `<span class="step" role="group" aria-label="Cantidad de ${esc(it.nm)}"><button data-dec="${id}" aria-label="Quitar uno">−</button><b aria-live="polite">${q}</b><button data-inc="${id}" aria-label="Agregar uno">+</button></span>`;
  }
  const refreshControls = id => $$(`[data-ctl="${id}"]`).forEach(el => { el.innerHTML = control(id); });

  const card = i => `
    <article class="mc${i.img ? " has-img" : ""}" data-open="${i.id}" tabindex="0" aria-label="${esc(nombreItem(i))}, ${i.precio == null ? "consultar precio" : fmt(i.precio)}">
      ${i.img ? `<div class="mc-pic"><img src="${i.img}" alt="" loading="lazy" width="320" height="320"></div>` : ""}
      <div class="mc-txt">
        ${(i.tags || []).length ? `<div class="tagrow">${tagsHTML(i)}</div>` : ""}
        <h4>${esc(i.nm)}</h4>
        ${i.desc ? `<p>${esc(i.desc)}</p>` : ""}
        <div class="mc-foot">${priceHTML(i)}${PEDIR ? `<span class="mc-ctl" data-ctl="${i.id}">${control(i.id)}</span>` : ""}</div>
      </div>
    </article>`;

  const destacados = () => MENU.filter(i => i.img && (i.tags || []).some(t => t === "pedido" || t === "casa"));

  /* ---------- carta ---------- */
  function renderChips() {
    $("#mnChips").innerHTML = (!state.q ? `<a class="chip" href="#c-top" data-chip="top">⭐ ${PEDIR ? "Más pedidos" : "Recomendados"}</a>` : "") +
      CATEGORIAS.filter(c => MENU.some(i => i.cat === c.id)).map(c => `<a class="chip" href="#c-${c.id}" data-chip="${c.id}">${esc(c.nombre)}</a>`).join("");
  }

  let spy;
  function renderMenu() {
    const q = norm(state.q.trim());
    let html = "", n = 0;
    if (!q) {
      const top = destacados();
      html += `<section class="mcat" id="c-top" data-cat="top">
        <h2>${PEDIR ? "Los más pedidos" : "Recomendados de la casa"}</h2>
        <p class="mcat-sub">${PEDIR ? "Lo que más sale del local, listo para tu casa." : "Lo que más piden nuestros clientes. Toca un plato para ver la foto en grande."}</p>
        <div class="mrow">${top.map(card).join("")}</div></section>`;
    }
    CATEGORIAS.forEach(c => {
      let items = MENU.filter(i => i.cat === c.id);
      if (q) items = items.filter(i => norm(i.nm + " " + (i.desc || "") + " " + c.nombre).includes(q));
      if (!items.length) return;
      n += items.length;
      // en la carta, primero los platos con foto
      if (!PEDIR) items = [...items.filter(i => i.img), ...items.filter(i => !i.img)];
      html += `<section class="mcat" id="c-${c.id}" data-cat="${c.id}">
        <h2>${esc(c.nombre)}</h2>${c.sub ? `<p class="mcat-sub">${esc(c.sub)}</p>` : ""}
        <div class="mgrid">${items.map(card).join("")}</div></section>`;
    });
    $("#mnList").innerHTML = html;
    $("#emptySearch").hidden = !q || n > 0;
    renderChips();
    // categoría activa al hacer scroll
    if (spy) spy.disconnect();
    if ("IntersectionObserver" in window) {
      spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) marcarChip(e.target.dataset.cat); }), { rootMargin: "-140px 0px -65% 0px" });
      $$(".mcat").forEach(s => spy.observe(s));
    }
  }
  function marcarChip(id) {
    $$("#mnChips .chip").forEach(c => c.classList.toggle("on", c.dataset.chip === id));
    const on = $(`#mnChips .chip[data-chip="${id}"]`), bar = $("#mnChips");
    if (on) bar.scrollTo({ left: on.offsetLeft - bar.clientWidth / 2 + on.offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
  }

  /* ---------- ficha del producto ---------- */
  let pmId = null, pmQty = 1, pmPrev = null;
  function openPM(id) {
    const it = ITEM[id];
    if (!it) return;
    pmId = id; pmQty = 1; pmPrev = document.activeElement;
    $("#pmPic").innerHTML = it.img ? `<img src="${it.img}" alt="${esc(nombreItem(it))}">` : `<div class="pm-ph">${esc(CAT[it.cat].nombre)}</div>`;
    $("#pmPic").classList.toggle("noimg", !it.img);
    $("#pmTags").innerHTML = tagsHTML(it);
    $("#pmName").textContent = nombreItem(it);
    $("#pmDesc").textContent = it.desc || "";
    $("#pmCat").textContent = CAT[it.cat].nombre + (CAT[it.cat].sub ? " · " + CAT[it.cat].sub : "");
    renderPMFoot();
    $("#pm").classList.add("on"); $("#pm").setAttribute("aria-hidden", "false");
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => $("#pmClose").focus(), 60);
  }
  function renderPMFoot() {
    const it = ITEM[pmId];
    if (!PEDIR) {
      $("#pmFoot").innerHTML = `${priceHTML(it)}<span class="pm-hint">¿Se te antojó? Pídeselo a tu garzón 🙋</span>`;
      return;
    }
    const txt = it.precio == null ? "Agregar · precio a confirmar" : `Agregar · ${fmt(it.precio * pmQty)}`;
    $("#pmFoot").innerHTML = `<span class="step big" role="group" aria-label="Cantidad"><button data-pmq="-1" aria-label="Uno menos">−</button><b>${pmQty}</b><button data-pmq="1" aria-label="Uno más">+</button></span>
      <button class="btn btn-primary pm-add" data-pmadd>${txt}</button>`;
  }
  function closePM() {
    if (!$("#pm").classList.contains("on")) return;
    $("#pm").classList.remove("on"); $("#pm").setAttribute("aria-hidden", "true");
    if (!PEDIR || !$("#drawer").classList.contains("on")) document.documentElement.style.overflow = "";
    if (pmPrev && pmPrev.isConnected) pmPrev.focus({ preventScroll: true });
  }

  /* ---------- carrito (solo pedir.html) ---------- */
  const lineas = () => Object.entries(state.cart).map(([id, q]) => ({ it: ITEM[id], q }));
  const cantidad = () => lineas().reduce((s, l) => s + l.q, 0);
  const subtotal = () => lineas().reduce((s, l) => s + (l.it.precio || 0) * l.q, 0);
  function cargos() {
    const L = lineas(), out = [];
    if (!L.length) return out;
    const pizzas = L.filter(l => l.it.cat === "pizzas").reduce((s, l) => s + l.q, 0);
    if (CARGOS.empaque && L.some(l => l.it.cat !== "pizzas")) out.push({ nm: "Empaque", monto: CARGOS.empaque });
    if (CARGOS.cajaPizza && pizzas) out.push({ nm: `Caja de pizza × ${pizzas}`, monto: CARGOS.cajaPizza * pizzas });
    if (state.modo === "delivery") {
      if (state.zona === "peninsula") out.push({ nm: "Delivery en Península", monto: 0 });
      else if (state.zona === "otro") out.push({ nm: "Delivery resto de Iquique", monto: CARGOS.deliveryFuera });
      else out.push({ nm: "Delivery", monto: null });
    }
    return out;
  }
  const total = () => subtotal() + cargos().reduce((s, c) => s + (c.monto || 0), 0);
  const montoTxt = c => c.monto == null ? "Elige el sector" : c.monto === 0 ? "Gratis" : fmt(c.monto);

  function setQty(id, q) {
    if (q > 0) state.cart[id] = q; else delete state.cart[id];
    store.set("df-cart", state.cart);
    refreshControls(id);
    renderCart();
  }
  function add(id, n = 1) {
    const it = ITEM[id];
    if (!it) return;
    setQty(id, (state.cart[id] || 0) + n);
    toast(`Agregado: ${n > 1 ? n + " × " : ""}${nombreItem(it)}`);
    const b = $("#cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  }
  function setModo(m) {
    state.modo = m; store.set("df-modo", m);
    $$("#mnModo button").forEach(b => b.setAttribute("aria-pressed", b.dataset.modo === m));
    $("#mnModoHint").textContent = m === "delivery" ? LOCAL.notaDelivery : `Retiro en ${LOCAL.direccion}, ${LOCAL.zona}`;
    renderCart();
  }

  function renderCart() {
    if (!PEDIR) return;
    const n = cantidad(), sub = subtotal(), L = lineas(), C = cargos();
    $("#cartCount").textContent = n; $("#cartCount").classList.toggle("on", n > 0);
    $("#hdrTotal").textContent = fmt(sub);
    $("#fbarN").textContent = n; $("#fbarT").textContent = fmt(sub);
    $("#fbar").classList.toggle("on", n > 0);
    document.body.classList.toggle("has-cart", n > 0);
    $("#cartTotal").textContent = fmt(total());
    $("#cartItems").innerHTML = L.length ? L.map(({ it, q }) => `
      <div class="ci">
        <div class="ci-info"><div class="ci-name">${esc(nombreItem(it))}</div>
          <div class="ci-sub">${it.precio == null ? "Precio a confirmar" : fmt(it.precio * q)}${q > 1 && it.precio ? ` · ${fmt(it.precio)} c/u` : ""}</div></div>
        <span class="step" role="group" aria-label="Cantidad de ${esc(it.nm)}"><button data-dec="${it.id}" aria-label="Quitar uno">−</button><b>${q}</b><button data-inc="${it.id}" aria-label="Agregar uno">+</button></span>
      </div>`).join("")
      : `<div class="cart-empty"><div class="emo">🥟</div><p class="big">Tu pedido está vacío</p><p>Agrega tus favoritos desde la carta.</p><a href="#mnList" class="link-arrow" data-close-cart>Ir a la carta</a></div>`;
    $("#resumen").hidden = !L.length;
    $("#resumen").innerHTML = `<div><dt>Productos</dt><dd>${fmt(sub)}</dd></div>` +
      C.map(c => `<div class="${c.monto == null ? "pend" : ""}"><dt>${esc(c.nm)}</dt><dd>${montoTxt(c)}</dd></div>`).join("");
    const tieneBebida = L.some(l => CAT[l.it.cat].bebida);
    const sug = SUGERENCIAS.map(id => ITEM[id]).filter(i => i && !state.cart[i.id]);
    $("#upsell").hidden = !L.length || tieneBebida || !sug.length;
    $("#upsellRow").innerHTML = sug.map(i => `<button class="up-chip" data-add="${i.id}">+ ${esc(i.nm)} <b>${i.precio ? fmt(i.precio) : ""}</b></button>`).join("");
    const radio = (name, val, sel, txt) => `<label><input type="radio" name="${name}" value="${val}" ${sel ? "checked" : ""}><span>${txt}</span></label>`;
    $("#modoChoice").innerHTML = LOCAL.entrega.map(m => radio("modo", m, m === state.modo, m === "delivery" ? "🛵 Delivery" : "🛍️ Retiro en local")).join("");
    $("#modoHint").textContent = state.modo === "delivery" ? LOCAL.notaDelivery : `Retiras en ${LOCAL.direccion}, ${LOCAL.zona}`;
    $("#zonaField").hidden = $("#dirField").hidden = state.modo !== "delivery";
    $("#zonaChoice").innerHTML = radio("zona", "peninsula", state.zona === "peninsula", "Península · Gratis") +
      radio("zona", "otro", state.zona === "otro", `Resto de Iquique · ${fmt(CARGOS.deliveryFuera)}`);
    $("#checkout").hidden = !L.length;
    const pend = L.filter(l => l.it.precio == null).length, est = estado(LOCAL);
    $("#totalNote").textContent = !L.length ? "" :
      (pend ? `+ ${pend} producto${pend > 1 ? "s" : ""} con precio a confirmar. ` : "") +
      (est.open ? "El local confirma el total y el tiempo." : `${est.txt}: puedes enviarlo igual y te respondemos al abrir.`);
    $("#totalNote").classList.toggle("closed", L.length > 0 && !est.open);
    $("#sendWa").disabled = !L.length;
  }

  function openCart() {
    $("#drawer").classList.add("on"); $("#scrim").classList.add("on");
    $("#drawer").setAttribute("aria-hidden", "false");
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => $("#drawerClose").focus(), 60);
  }
  function closeCart() {
    $("#drawer").classList.remove("on"); $("#scrim").classList.remove("on");
    $("#drawer").setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
  }
  function marcarError(el, msg) {
    const f = el.closest(".field"); f.classList.add("err");
    (el.matches("input, textarea") ? el : $("input", f)).focus();
    toast(msg); setTimeout(() => f.classList.remove("err"), 1600);
  }
  function enviarWA() {
    const L = lineas();
    if (!L.length) { toast("Tu pedido está vacío"); return; }
    const nombre = $("#fNombre").value.trim(), dir = $("#fDir").value.trim(), nota = $("#fNota").value.trim(), tel = $("#fTel").value.trim();
    const pago = ($('input[name="pago"]:checked') || {}).value || "Efectivo";
    const delivery = state.modo === "delivery";
    if (delivery && !state.zona) return marcarError($("#zonaChoice"), "Elige el sector del despacho");
    if (!nombre) return marcarError($("#fNombre"), "Escribe tu nombre");
    if (!telOk(tel)) return marcarError($("#fTel"), "Escribe tu WhatsApp");
    if (delivery && !dir) return marcarError($("#fDir"), "Falta la dirección de despacho");
    store.set("df-cliente", { ...store.get("df-cliente", {}), nombre, dir, tel });

    const pend = L.filter(l => l.it.precio == null).length;
    let m = `¡Hola ${LOCAL.nombre}! 👋 Quiero hacer un pedido:\n\n`;
    L.forEach(({ it, q }) => { m += `• ${q} × ${nombreItem(it)} — ${it.precio == null ? "precio a confirmar" : fmt(it.precio * q)}\n`; });
    m += `\nProductos: ${fmt(subtotal())}\n`;
    cargos().forEach(c => { m += `${c.nm}: ${c.monto === 0 ? "gratis" : fmt(c.monto)}\n`; });
    m += `*Total estimado: ${fmt(total())}*${pend ? " (+ precios a confirmar)" : ""}\n\n`;
    m += `*Entrega:* ${delivery ? `Delivery 🛵 (${state.zona === "peninsula" ? "Península" : "resto de Iquique"})` : "Retiro en local 🛍️"}\n`;
    if (delivery) m += `*Dirección:* ${dir}\n`;
    m += `*Nombre:* ${nombre}\n*WhatsApp:* ${tel}\n*Pago:* ${pago}\n`;
    if (nota) m += `*Comentarios:* ${nota}\n`;
    m += `\n_Pedido armado en la web. Quedo atento/a a la confirmación._`;

    registrar({
      local: LOCAL.nombre, nombre, tel, dir, pago, nota, entrega: delivery ? "Delivery" : "Retiro",
      productos: L.map(({ it, q }) => `${q} x ${nombreItem(it)}`).join(", "),
      cantidad: L.reduce((a, l) => a + l.q, 0), total: total(), acepta: $("#fAcepta").checked
    });
    const url = waLink(LOCAL.whatsapp, m);
    abrirWA(url);
  }

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200);
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", e => {
    const t = e.target.closest("button, a, [data-open]");
    if (!t) return;
    const d = t.dataset;
    if (d.add) { e.preventDefault(); e.stopPropagation(); add(d.add); }
    else if (d.inc) { e.stopPropagation(); setQty(d.inc, (state.cart[d.inc] || 0) + 1); }
    else if (d.dec) { e.stopPropagation(); setQty(d.dec, (state.cart[d.dec] || 0) - 1); }
    else if (d.pmq) { pmQty = Math.max(1, pmQty + Number(d.pmq)); renderPMFoot(); }
    else if ("pmadd" in d) { add(pmId, pmQty); closePM(); }
    else if ("closePm" in d) { closePM(); }
    else if (d.open) { openPM(d.open); }
    else if (d.modo) { setModo(d.modo); }
    else if ("closeCart" in d) { closeCart(); }
    else if ("waAsk" in d) { e.preventDefault(); abrirWA(waLink(LOCAL.whatsapp, `Hola, ¿tienen "${state.q}"?`)); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closePM(); if (PEDIR) closeCart(); }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-open]")) { e.preventDefault(); openPM(e.target.dataset.open); }
  });
  $("#pm").addEventListener("click", e => { if (e.target.id === "pm") closePM(); });
  let qT;
  $("#q").addEventListener("input", e => {
    clearTimeout(qT);
    qT = setTimeout(() => { state.q = e.target.value; renderMenu(); if (state.q) window.scrollTo({ top: $("#mnList").offsetTop - 130, behavior: "auto" }); }, 140);
  });
  const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });

  if (PEDIR) {
    $("#cartBtn").addEventListener("click", openCart);
    $("#fbar").addEventListener("click", openCart);
    $("#drawerClose").addEventListener("click", closeCart);
    $("#scrim").addEventListener("click", closeCart);
    $("#sendWa").addEventListener("click", enviarWA);
    $("#checkout").addEventListener("submit", e => { e.preventDefault(); enviarWA(); });
    $("#modoChoice").addEventListener("change", e => setModo(e.target.value));
    $("#zonaChoice").addEventListener("change", e => { state.zona = e.target.value; renderCart(); });
    const cli = store.get("df-cliente", {});
    if (cli.nombre) $("#fNombre").value = cli.nombre;
    if (cli.tel) $("#fTel").value = cli.tel;
    if (cli.dir) $("#fDir").value = cli.dir;
  }

  /* ---------- inicio ---------- */
  avisoCierre();
  const e0 = estado(LOCAL);
  $("#mnStatus").innerHTML = `<span class="dot ${e0.open ? "open" : "closed"}"></span>${PEDIR ? e0.txt : "Península · " + e0.txt}`;
  const hhBox = $("#mnHH");
  if (hhBox) { const h = happyHour(); hhBox.classList.toggle("live", h.live); hhBox.innerHTML = `<b>🍹 ${h.title}</b><span>${esc(h.sub)}</span>`; }
  const wa = $("#waFloat"); if (wa) wa.href = waLink(LOCAL.whatsapp);
  const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
  renderMenu();
  if (PEDIR) setModo(LOCAL.entrega.includes(state.modo) ? state.modo : LOCAL.entrega[0]);
  onScroll();
  // abrir ficha o categoría desde la URL: carta.html#c-postres
  if (location.hash.startsWith("#c-")) setTimeout(() => { const s = $(location.hash); if (s) s.scrollIntoView(); }, 80);
  // desde el anuncio de empanadas de la portada: pedir.html#pedido abre el pedido listo para enviar
  if (PEDIR && location.hash === "#pedido" && cantidad() > 0) setTimeout(openCart, 120);
})();
