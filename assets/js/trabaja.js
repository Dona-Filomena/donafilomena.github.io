/* =========================================================
   DOÑA FILOMENA · Trabaja con nosotros (trabaja.html)
   Puestos y contacto en data.js (EMPLEOS, RRHH)
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const waLink = (num, txt) => `https://wa.me/${num}${txt ? "?text=" + encodeURIComponent(txt) : ""}`;
  // Abre WhatsApp una sola vez. window.open con "noopener" siempre devuelve null, así que el
  // respaldo anterior (location.href) abría WhatsApp dos veces. En celular se abre en la misma pestaña.
  const abrirWA = url => {
    const tactil = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    if (tactil) { location.href = url; return; }
    const w = window.open(url, "_blank");
    if (w) { try { w.opener = null; } catch (e) { /* nada */ } } else location.href = url;
  };
  const jobs = EMPLEOS.filter(j => j.activo).sort((x, y) => (y.destacado ? 1 : 0) - (x.destacado ? 1 : 0));
  const SEDE = Object.fromEntries(SEDES.map(x => [x.id, x]));
  const corto = id => ({ peninsula: "Península", zofri: "Zofri", tangelo: "Tangelo" }[id] || id);

  // locales
  $("#tjSedes").innerHTML = SEDES.map(x => {
    const n = jobs.filter(j => j.sede === x.id).length;
    return `<article class="sede">
      <div class="sede-pic"><img src="${x.img}" alt="${esc(x.nombre)}" loading="lazy"><span>${n} puesto${n === 1 ? "" : "s"} abierto${n === 1 ? "" : "s"}</span></div>
      <div class="sede-body">
        <small>${esc(x.tipo)}</small>
        <h3>${esc(x.nombre)}</h3>
        <p>${esc(x.desc)}</p>
        <dl><dt>📍 Dirección</dt><dd>${esc(x.dir)}</dd><dt>🕒 Horario</dt><dd>${esc(x.horario)}</dd><dt>👟 Turnos</dt><dd>${esc(x.turnos)}</dd></dl>
        <a class="link-arrow" href="#puestos" data-filtro="${x.id}">Ver puestos en ${esc(corto(x.id))}</a>
      </div>
    </article>`;
  }).join("");

  // puestos
  let filtro = "todos";
  function renderJobs() {
    const L = jobs.filter(j => filtro === "todos" || j.sede === filtro);
    $("#tjFilter").innerHTML = [["todos", "Todos"], ...SEDES.map(x => [x.id, corto(x.id)])]
      .map(([id, t]) => `<button class="chip${filtro === id ? " on" : ""}" data-filtro="${id}" aria-pressed="${filtro === id}">${t} <small>${id === "todos" ? jobs.length : jobs.filter(j => j.sede === id).length}</small></button>`).join("");
    $("#tjJobs").innerHTML = L.map(j => `
      <article class="job${j.destacado ? " hot" : ""}">
        <div class="job-top">${j.destacado ? `<span class="job-hot">🔥 Buscamos ahora</span>` : ""}<span class="job-loc">📍 ${esc(SEDE[j.sede] ? SEDE[j.sede].nombre : j.sede)}</span><span class="job-jor">${esc(j.jornada)}</span></div>
        <h3>${esc(j.titulo)}</h3>
        <p>${esc(j.desc)}</p>
        ${j.funciones ? `<h4>Qué harás</h4><ul>${j.funciones.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
        <h4>Qué buscamos</h4><ul>${j.req.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
        <a class="btn btn-primary" href="#postula" data-job="${j.id}">Postular a este puesto</a>
      </article>`).join("");
    $("#tjNone").hidden = L.length > 0;
  }
  renderJobs();

  $("#tjPuesto").innerHTML = jobs.map(j => `<option value="${j.id}">${esc(j.titulo)} · ${esc(corto(j.sede))} · ${esc(j.jornada)}</option>`).join("") +
    `<option value="otro">Otro / me interesa cualquier puesto</option>`;
  const syncSede = () => {
    const j = jobs.find(x => x.id === $("#tjPuesto").value);
    if (j) { const r = $(`#tjSede input[value="${corto(j.sede)}"]`); if (r) r.checked = true; }
  };
  $("#tjPuesto").addEventListener("change", syncSede);

  const c = RRHH;
  $("#tjContact").innerHTML =
    (c.correo ? `<li><span>Correo</span><a href="mailto:${esc(c.correo)}">${esc(c.correo)}</a></li>` : "") +
    `<li><span>WhatsApp</span><a href="${waLink(c.whatsapp, "Hola, quiero postular a un trabajo en Doña Filomena")}" target="_blank" rel="noopener">${esc(c.telefono)}</a></li>` +
    (c.fijo ? `<li><span>Teléfono fijo</span><a href="tel:+56${c.fijo.replace(/\D/g, "")}">${esc(c.fijo)}</a></li>` : "") +
    `<li><span>Instagram</span><a href="https://www.instagram.com/donafilomenarestaurant/" target="_blank" rel="noopener">@donafilomenarestaurant</a></li>`;
  $("#tjMailBtn").hidden = !c.correo;

  document.addEventListener("click", e => {
    const a = e.target.closest("[data-job]");
    if (a) { $("#tjPuesto").value = a.dataset.job; syncSede(); }
    const f = e.target.closest("[data-filtro]");
    if (f) { filtro = f.dataset.filtro; renderJobs(); }
  });

  let tt;
  const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); };
  const err = (el, m) => { const f = el.closest(".field"); f.classList.add("err"); el.focus(); toast(m); setTimeout(() => f.classList.remove("err"), 1600); };

  function mensaje() {
    const sel = $("#tjPuesto"), puesto = sel.options[sel.selectedIndex].text;
    const nombre = $("#tjNombre").value.trim(), tel = $("#tjTel").value.trim();
    if (!nombre) { err($("#tjNombre"), "Escribe tu nombre"); return null; }
    if (tel.replace(/\D/g, "").length < 8) { err($("#tjTel"), "Escribe tu WhatsApp"); return null; }
    const disp = $$("#tjDisp input:checked").map(i => i.value).join(", ");
    const val = id => $(id).value.trim();
    const sede = ($('input[name="tjsede"]:checked') || {}).value || "Cualquiera";
    const L = [`Hola, quiero postular a *${puesto}* en Doña Filomena.`, "", `*Local preferido:* ${sede}`, `*Nombre:* ${nombre}`];
    if (val("#tjEdad")) L.push(`*Edad:* ${val("#tjEdad")}`);
    L.push(`*WhatsApp:* ${tel}`);
    if (val("#tjMail")) L.push(`*Correo:* ${val("#tjMail")}`);
    if (disp) L.push(`*Disponibilidad:* ${disp}`);
    if (val("#tjEstudio")) L.push(`*Estudios:* ${val("#tjEstudio")}`);
    if (val("#tjSobre")) L.push(`*Sobre mí:* ${val("#tjSobre")}`);
    return { puesto, nombre, txt: L.join("\n") };
  }

  $("#tjForm").addEventListener("submit", e => {
    e.preventDefault();
    const m = mensaje(); if (!m) return;
    const url = waLink(c.whatsapp, m.txt);
    abrirWA(url);
  });
  $("#tjMailBtn").addEventListener("click", () => {
    const m = mensaje(); if (!m || !c.correo) return;
    location.href = `mailto:${c.correo}?subject=${encodeURIComponent(`Postulación: ${m.puesto} · ${m.nombre}`)}&body=${encodeURIComponent(m.txt.replace(/\*/g, ""))}`;
  });

  // empresas (B2B)
  if (typeof EMPRESAS !== "undefined" && $("#empresas")) {
    const E = EMPRESAS, srv = E.servicios.filter(s => s.activo);
    $("#b2bServicios").innerHTML = srv.map(s => `
      <article class="b2b-card"><span aria-hidden="true">${s.icono}</span><h3>${esc(s.titulo)}</h3><p>${esc(s.desc)}</p>
        <a class="link-arrow" href="#b2bForm" data-b2b="${s.id}">Cotizar</a></article>`).join("");
    $("#b2bServicio").innerHTML = srv.map(s => `<option value="${s.id}">${esc(s.titulo)}</option>`).join("") +
      `<option value="otro">Otro / evento a medida</option>`;
    $("#b2bContact").innerHTML =
      `<li><span>WhatsApp empresas</span><a href="${waLink(E.whatsapp, "Hola, escribo de una empresa y quiero cotizar con Doña Filomena")}" target="_blank" rel="noopener">${esc(E.telefono)}</a></li>` +
      (E.correo ? `<li><span>Correo</span><a href="mailto:${esc(E.correo)}?subject=${encodeURIComponent("Cotización empresa")}">${esc(E.correo)}</a></li>` : "") +
      `<li><span>Locales</span><a href="index.html#locales">Península y Mall Zofri</a></li>`;
    $("#b2bMailBtn").hidden = !E.correo;

    document.addEventListener("click", e => {
      const a = e.target.closest("[data-b2b]");
      if (a) $("#b2bServicio").value = a.dataset.b2b;
    });

    const b2bMsg = () => {
      const v = id => $(id).value.trim();
      if (!v("#b2bEmpresa")) { err($("#b2bEmpresa"), "Escribe el nombre de la empresa"); return null; }
      if (!v("#b2bNombre")) { err($("#b2bNombre"), "Escribe tu nombre"); return null; }
      if (v("#b2bTel").replace(/\D/g, "").length < 8) { err($("#b2bTel"), "Escribe un teléfono de contacto"); return null; }
      const sel = $("#b2bServicio"), servicio = sel.options[sel.selectedIndex].text;
      const L = [`Hola, quiero cotizar *${servicio}* para mi empresa.`, "", `*Empresa:* ${v("#b2bEmpresa")}`, `*Contacto:* ${v("#b2bNombre")}`, `*Teléfono:* ${v("#b2bTel")}`];
      if (v("#b2bMail")) L.push(`*Correo:* ${v("#b2bMail")}`);
      if (v("#b2bPersonas")) L.push(`*Personas:* ${v("#b2bPersonas")}`);
      if (v("#b2bFecha")) L.push(`*Fecha:* ${v("#b2bFecha").split("-").reverse().join("-")}`);
      if (v("#b2bDetalle")) L.push(`*Detalles:* ${v("#b2bDetalle")}`);
      return { empresa: v("#b2bEmpresa"), servicio, txt: L.join("\n") };
    };
    $("#b2bForm").addEventListener("submit", e => {
      e.preventDefault();
      const m = b2bMsg(); if (!m) return;
      const url = waLink(E.whatsapp, m.txt);
      abrirWA(url);
    });
    $("#b2bMailBtn").addEventListener("click", () => {
      const m = b2bMsg(); if (!m || !E.correo) return;
      location.href = `mailto:${E.correo}?subject=${encodeURIComponent(`Cotización empresa: ${m.servicio} · ${m.empresa}`)}&body=${encodeURIComponent(m.txt.replace(/\*/g, ""))}`;
    });
  }

  const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
  const wa = $("#waFloat"); if (wa) wa.href = waLink(c.whatsapp);
  const st = $("#mnStatus"); if (st) st.textContent = "Península · Zofri · Tangelo";
  syncSede();
  addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 8), { passive: true });
})();
