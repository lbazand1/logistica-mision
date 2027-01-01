// Logística Misión: pedidos de los parajes y compras del equipo.
// Todo se guarda en el celular (localStorage), así que funciona sin señal.
// Para pasar los datos a otro celular o a la planilla se usan los botones de la pestaña "Datos".

(function () {
  "use strict";

  var CLAVE = "logistica-mision.v1";
  var UNIDADES = ["u.", "kg", "L"];

  // ---------- Datos ----------

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function inicial() {
    return {
      version: 1,
      dispositivo: uid(),
      config: { nombre: "", whatsapp: "", mail: "", sheetUrl: "" },
      catalogo: CATALOGO_INICIAL.map(function (c) { return Object.assign({ id: uid() }, c); }),
      tiendas: TIENDAS_INICIALES.map(function (t) { return Object.assign({}, t); }),
      destinos: DESTINOS_INICIALES.map(function (d) { return Object.assign({}, d); }),
      pedidos: [],
      compras: [],
      borrador: null,
    };
  }

  function copiaMenus() { return MENUS_INICIALES.map(function (m) { return { id: uid(), nombre: m.nombre, ingredientes: m.ingredientes.map(function (i) { return Object.assign({}, i); }) }; }); }

  // Pone al día los datos guardados en celulares que ya usaban una versión anterior.
  function migrar(d) {
    if ((d.migracion || 1) < 2) {
      var clave = function (n) { return Parser.normalizar(n); };
      CATALOGO_INICIAL.forEach(function (ci) {
        var c = d.catalogo.find(function (x) { return clave(x.nombre) === clave(ci.nombre); });
        if (c) {
          if (ci.pesoPieza && c.pesoPieza == null) c.pesoPieza = ci.pesoPieza;
          if (ci.gramos && c.gramos == null) c.gramos = ci.gramos;
        } else if (["Lentejas en lata 300g", "Mayonesa 475g", "Zapallito"].indexOf(ci.nombre) >= 0) {
          d.catalogo.push(Object.assign({ id: uid() }, ci));
        }
      });
      if (!d.menus) d.menus = copiaMenus();
      d.migracion = 2;
    }
    if (d.migracion < 3) {
      // Menú definitivo de la misión: suma los productos nuevos y los platos que falten.
      // No borra nada: los platos viejos se sacan desde Datos > Menús, o con «Volver a los menús de la planilla».
      var k = function (n) { return Parser.normalizar(n); };
      ["Milanesas", "Lentejas 500g", "Fruta"].forEach(function (n) {
        var ci = CATALOGO_INICIAL.find(function (x) { return x.nombre === n; });
        if (ci && !d.catalogo.some(function (x) { return k(x.nombre) === k(n); })) d.catalogo.push(Object.assign({ id: uid() }, ci));
      });
      d.menus = d.menus || [];
      MENUS_INICIALES.forEach(function (m) {
        if (d.menus.some(function (x) { return k(x.nombre) === k(m.nombre); })) return;
        d.menus.push({ id: uid(), nombre: m.nombre, ingredientes: m.ingredientes.map(function (i) { return Object.assign({}, i); }) });
      });
      d.migracion = 3;
    }
    if (d.migracion < 4) {
      // Suma el limón a los celulares que ya tenían la app.
      var lim = CATALOGO_INICIAL.find(function (x) { return x.nombre === "Limón"; });
      if (lim && !d.catalogo.some(function (x) { return Parser.normalizar(x.nombre) === Parser.normalizar("Limón"); })) d.catalogo.push(Object.assign({ id: uid() }, lim));
      // Repelentes: el paraje pide uno solo y la marca se elige al comprar
      var gen = CATALOGO_INICIAL.find(function (x) { return x.nombre === "Repelente de mosquitos"; });
      var genD = d.catalogo.find(function (x) { return Parser.normalizar(x.nombre) === Parser.normalizar(gen.nombre); });
      if (!genD) { genD = Object.assign({ id: uid() }, gen); d.catalogo.push(genD); }
      CATALOGO_INICIAL.filter(function (x) { return x.grupo; }).forEach(function (ci) {
        var c = d.catalogo.find(function (x) { return Parser.normalizar(x.nombre) === Parser.normalizar(ci.nombre); });
        if (!c) return;
        if (!c.grupo) { c.grupo = ci.grupo; c.marca = ci.marca; }
        var b = d.borrador;
        if (b && b.cant && b.cant[c.id] > 0) { b.cant[genD.id] = (b.cant[genD.id] || 0) + b.cant[c.id]; delete b.cant[c.id]; }
      });
      d.migracion = 4;
    }
    if (d.migracion < 5) {
      // Productos con tipo o marca: en Pedir va el general y en Comprar se elige la variante.
      var nk = function (n) { return Parser.normalizar(n); };
      CATALOGO_INICIAL.filter(function (x) { return x.etiquetaVariante; }).forEach(function (gi) {
        var gd = d.catalogo.find(function (x) { return nk(x.nombre) === nk(gi.nombre); });
        if (!gd) { gd = Object.assign({ id: uid() }, gi); d.catalogo.push(gd); }
        else if (!gd.etiquetaVariante) gd.etiquetaVariante = gi.etiquetaVariante;
        CATALOGO_INICIAL.filter(function (x) { return x.grupo === gi.nombre; }).forEach(function (ci) {
          var c = d.catalogo.find(function (x) { return nk(x.nombre) === nk(ci.nombre); });
          if (!c) return;
          if (!c.grupo) { c.grupo = ci.grupo; c.marca = ci.marca; }
          var b = d.borrador;
          if (b && b.cant && b.cant[c.id] > 0) { b.cant[gd.id] = redondear((b.cant[gd.id] || 0) + b.cant[c.id], 3); delete b.cant[c.id]; if (b.piezas) delete b.piezas[c.id]; if (b.kgPz) delete b.kgPz[c.id]; }
        });
      });
      // Nombres de la app que pasan a los del Catálogo de la planilla
      var nuevo = {};
      Object.keys(RENOMBRES).forEach(function (v) { nuevo[nk(v)] = RENOMBRES[v]; });
      var ren = function (n) { return nuevo[nk(n)] || n; };
      var porNombre = {};
      d.catalogo = d.catalogo.filter(function (c) {
        var n = ren(c.nombre);
        var ci = CATALOGO_INICIAL.find(function (x) { return x.nombre === n; });
        if (n !== c.nombre) { c.nombre = n; if (ci && ci.alias) c.alias = ci.alias.slice(); }
        var ya = porNombre[nk(c.nombre)];
        if (ya) { // el mismo producto estaba dos veces: queda uno y el borrador apunta a ese
          var b = d.borrador;
          if (b && b.cant && b.cant[c.id] > 0) { b.cant[ya.id] = redondear((b.cant[ya.id] || 0) + b.cant[c.id], 3); delete b.cant[c.id]; }
          return false;
        }
        porNombre[nk(c.nombre)] = c;
        return true;
      });
      (d.compras || []).forEach(function (c) { c.item = ren(c.item); });
      (d.pedidos || []).forEach(function (p) { (p.items || []).forEach(function (it) { it.nombre = ren(it.nombre); if (it.itemId && !d.catalogo.some(function (x) { return x.id === it.itemId; })) { var x = porNombre[nk(it.nombre)]; if (x) it.itemId = x.id; } }); });
      (d.menus || []).forEach(function (m) { (m.ingredientes || []).forEach(function (i) { i.item = ren(i.item); }); });
      d.migracion = 5;
    }
    if (d.migracion < 6) {
      // Pesos por pieza corregidos: solo cambia los que siguen con el valor viejo (no pisa lo editado a mano en Datos).
      var viejos = { "cebolla": 0.32, "morron": 0.32, "zanahoria": 0.32, "lechuga": 0.4, "zapallito": 0.25 };
      d.catalogo.forEach(function (c) {
        var k = Parser.normalizar(c.nombre);
        if (viejos[k] != null && c.pesoPieza === viejos[k]) {
          var ci = CATALOGO_INICIAL.find(function (x) { return Parser.normalizar(x.nombre) === k; });
          if (ci) c.pesoPieza = ci.pesoPieza;
        }
      });
      d.migracion = 6;
    }
    if (d.migracion < 7) {
      // Suma los productos que la app de la misión ya pide (sal, yerba, detergente, garrafa…). No toca los que ya estén.
      ["Sal 500g", "Azúcar 1kg", "Yerba 1kg", "Mate cocido (caja de saquitos)", "Dulce de leche 400g", "Mermelada 400g",
        "Fósforos", "Detergente", "Esponja", "Garrafa"].forEach(function (n) {
        var ci = CATALOGO_INICIAL.find(function (x) { return x.nombre === n; });
        if (ci && !d.catalogo.some(function (x) { return Parser.normalizar(x.nombre) === Parser.normalizar(n); })) d.catalogo.push(Object.assign({ id: uid() }, ci));
      });
      d.migracion = 7;
    }
    return d;
  }

  function cargar() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE));
      if (d && d.version) return migrar(d);
    } catch (e) { /* datos dañados: se empieza de cero */ }
    return migrar(inicial());
  }

  var db = cargar();
  try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch (e) { /* se reintenta al guardar */ }

  function guardar() {
    if (typeof programarEnvio === "function") programarEnvio();
    try {
      localStorage.setItem(CLAVE, JSON.stringify(db));
    } catch (e) {
      avisar("No se pudo guardar. Haz un respaldo desde Datos.");
    }
  }

  // ---------- Utilidades ----------

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Acepta "2,5", "2.5" y "1.500,50" (formato argentino)
  function num(v) {
    if (v === "" || v == null) return 0;
    var t = String(v).trim().replace(/\s|\$/g, "");
    if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    var n = Number(t);
    return isFinite(n) ? n : 0;
  }
  // Para plata: "1.500" o "12.345.000" (puntos de miles sin coma) son pesos enteros, no 1,5.
  function numPlata(v) {
    var t = String(v == null ? "" : v).trim().replace(/\s|\$/g, "");
    if (t.indexOf(",") < 0 && /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    return num(t);
  }
  function redondear(n, d) { var f = Math.pow(10, d || 2); return Math.round(n * f) / f; }
  function plata(n) { return "$ " + (n || 0).toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function cant(n) { return (n || 0).toLocaleString("es-AR", { maximumFractionDigits: 3 }); }
  function iso(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function hoy() { return iso(new Date()); }
  function manana() { var d = new Date(); d.setDate(d.getDate() + 1); return iso(d); }
  function fechaAR(f) { if (!f) return ""; var p = f.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function fechaCorta(f) { if (!f) return ""; var p = f.split("-"); return p[2] + "/" + p[1]; }
  function destino(cod) { return db.destinos.find(function (d) { return d.codigo === cod; }) || { codigo: cod, nombre: cod || "—" }; }
  function parajes() { return db.destinos.filter(function (d) { return d.paraje; }); }
  function itemPorId(id) { return db.catalogo.find(function (c) { return c.id === id; }); }
  function itemPorNombre(n) {
    var k = Parser.normalizar(n);
    return db.catalogo.find(function (c) { return Parser.normalizar(c.nombre) === k; }) ||
      db.catalogo.find(function (c) { return (c.alias || []).some(function (a) { return Parser.normalizar(a) === k; }); });
  }
  function decimalComa(n) { return String(redondear(n, 3)).replace(".", ","); }

  function avisar(texto) {
    var a = document.getElementById("aviso");
    a.textContent = texto;
    a.hidden = false;
    clearTimeout(avisar.t);
    avisar.t = setTimeout(function () { a.hidden = true; }, 2600);
  }

  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(function () { avisar("Copiado"); }, function () { copiarViejo(texto); });
    }
    copiarViejo(texto);
  }
  function copiarViejo(texto) {
    var t = document.createElement("textarea");
    t.value = texto; document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); avisar("Copiado"); } catch (e) { avisar("No se pudo copiar"); }
    t.remove();
  }

  function descargar(nombre, contenido, tipo) {
    var blob = new Blob([contenido], { type: tipo });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  function opciones(lista, elegido, valor, texto) {
    return lista.map(function (x) {
      var v = valor ? x[valor] : x, t = texto ? x[texto] : x;
      return '<option value="' + esc(v) + '"' + (String(v) === String(elegido) ? " selected" : "") + ">" + esc(t) + "</option>";
    }).join("");
  }

  // ---------- Estado de pantalla ----------

  var est = {
    tab: localStorage.getItem(CLAVE + ".tab") || "comprar",
    buscar: "",
    recibir: null,      // pedido leído, todavía sin guardar
    textoRecibir: "",
    form: null,         // compra que se está cargando
    abierto: {},        // pedidos desplegados
    filtroItem: "",
  };

  function borrador() {
    if (!db.borrador) {
      db.borrador = { paraje: (parajes()[0] || {}).codigo || "", fecha: manana(), responsable: db.config.nombre, personas: "", nota: "", cant: {}, extras: [] };
    }
    if (!db.borrador.piezas) db.borrador.piezas = {};
    if (!db.borrador.tamano) db.borrador.tamano = {};
    if (!db.borrador.kgPz) db.borrador.kgPz = {};
    return db.borrador;
  }

  // Kilos y piezas se guardan por separado y se suman: 3 kg del menú + 1 cebolla mediana = 3,28 kg.
  // b.cant es el total; b.kgPz, los kilos que vienen de las piezas. Lo demás ("base") son kilos sueltos.
  function kgPzDe(b, id) {
    if (!(b.piezas[id] > 0)) return 0;
    var k = b.kgPz[id];
    return k > 0 ? k : (b.cant[id] || 0); // borradores de antes: todo lo que había salía de las piezas
  }
  function baseDe(b, id) { return Math.max(0, exacto((b.cant[id] || 0) - kgPzDe(b, id))); }
  function fijarCant(b, id, base, kgPz) {
    var t = exacto(Math.max(0, base) + (kgPz || 0));
    if (t > 0) b.cant[id] = t; else delete b.cant[id];
  }
  function ponerPiezas(b, c, np) {
    var base = baseDe(b, c.id);
    if (np > 0) { b.piezas[c.id] = np; b.kgPz[c.id] = kgDePiezas(c, np, b.tamano[c.id]); }
    else { delete b.piezas[c.id]; delete b.kgPz[c.id]; }
    fijarCant(b, c.id, base, b.kgPz[c.id]);
  }
  function ponerBase(b, id, kg) {
    var kp = kgPzDe(b, id);
    if (kp) b.kgPz[id] = kp;
    fijarCant(b, id, kg, kp);
  }

  // ---------- Pestaña Pedir (la usa el responsable de cada paraje) ----------

  function textoPedido(b) {
    var lineas = ["*PEDIDO MISIÓN*", "Paraje: " + destino(b.paraje).nombre, "Para: " + fechaAR(b.fecha)];
    if (b.responsable) lineas.push("Responsable: " + b.responsable);
    if (b.personas) lineas.push("Personas: " + b.personas);
    lineas.push("---");
    lineasPedido(b).forEach(function (x) { lineas.push(cant(x.cantidad) + " | " + x.unidad + " | " + x.nombre + notaPiezas(x)); });
    lineas.push("---");
    if (b.nota) lineas.push("Nota: " + b.nota);
    return lineas.join("\n");
  }

  // Kilos exactos, sin redondear: solo se limpian los decimales de más (a 1 g). El redondeo lo hace quien compra.
  function exacto(x) { return Math.round(x * 1000) / 1000; }
  // Tamaño de las piezas: el peso promedio se multiplica por un factor que se puede cambiar en Datos.
  var TAMANOS = ["chica", "mediana", "grande"];
  function factorTam(t) {
    if (!t) return 1;
    var f = (db.config.tamanos || {})[t];
    return f > 0 ? f : Parser.FACTORES_TAMANO[t];
  }
  function textoPzTam(n, t) { return cant(n) + (n === 1 ? " pieza" : " piezas") + (t ? " " + t + (n === 1 ? "" : "s") : ""); }
  // "3 kg + 1 pieza mediana" o solo "2 piezas grandes"
  function detallePiezas(it) {
    if (!it.piezas) return "";
    return (it.base > 0 ? cant(it.base) + " " + (it.unidad || "kg") + " + " : "") + textoPzTam(it.piezas, it.tamano);
  }
  function notaPiezas(it) { return it.piezas ? " (" + detallePiezas(it) + ")" : ""; }
  function kgDePiezas(c, n, t) { return exacto(n * c.pesoPieza * factorTam(t)); }
  function textoPiezas(n) { return "≈ " + cant(n) + (n === 1 ? " pieza" : " piezas"); }

  // Cantidades sugeridas de un menú para n personas, en la unidad de venta.
  function sugerencia(menu, personas) {
    var l = [];
    (menu.ingredientes || []).forEach(function (ing) {
      var c = itemPorNombre(ing.item);
      // un tipo o marca (Atún desmenuzado) se pide como su producto general (Atún)
      var gen = c && c.grupo && itemPorNombre(c.grupo);
      if (gen) c = Object.assign({}, gen, { gramos: gen.gramos || c.gramos, id: gen.id });
      var g = num(ing.gramos) * personas;
      if (!c || !(g > 0)) { l.push({ nombre: ing.item, falta: !c ? "no está en el catálogo" : "sin gramos" }); return; }
      if (c.unidad === "kg" || c.unidad === "L") l.push({ c: c, cantidad: exacto(g / 1000) });
      else if (c.gramos > 0) l.push({ c: c, cantidad: Math.ceil(g / c.gramos - 1e-9) });
      else l.push({ nombre: c.nombre, falta: "falta el contenido en gramos (Datos > Catálogo)" });
    });
    // un mismo producto puede aparecer dos veces en un menú: se suman
    var unido = [];
    l.forEach(function (x) {
      var y = x.c && unido.find(function (z) { return z.c && z.c.id === x.c.id; });
      if (y) y.cantidad = redondear(y.cantidad + x.cantidad, 3); else unido.push(x);
    });
    return unido;
  }

  function menuElegido() {
    var m = db.menus || [];
    return m.find(function (x) { return x.id === est.menu; }) || m[0];
  }

  function vistaMenu(b) {
    var menus = db.menus || [];
    if (!menus.length) return "";
    var m = menuElegido();
    var personas = num(est.menuPersonas || b.personas) || 0;
    var h = '<details class="tarjeta"' + (est.menuAbierto ? " open" : "") + '><summary>Armar con un menú</summary>' +
      '<p class="ayuda">Elige el plato y cuántas personas comen. La app sugiere las cantidades con los gramos por persona de la planilla de menús.</p>' +
      '<div class="fila"><div style="flex:3 1 200px"><label>Plato</label><select data-menu-sel>' + opciones(menus, m.id, "id", "nombre") + "</select></div>" +
      '<div><label>Personas</label><input type="number" inputmode="numeric" data-menu-personas value="' + (personas || "") + '" placeholder="Ej: 30"></div></div>';
    if (personas > 0) {
      h += '<table class="previa-tabla"><tr><th class="num">Sugerido</th><th>Unidad</th><th>Producto</th></tr>';
      sugerencia(m, personas).forEach(function (x) {
        if (x.falta) { h += '<tr><td class="num">—</td><td></td><td>' + esc(x.nombre) + ' <small class="gris">(' + esc(x.falta) + ")</small></td></tr>"; return; }
        h += '<tr><td class="num"><b>' + cant(x.cantidad) + "</b></td><td>" + esc(x.c.unidad) + "</td><td>" + esc(x.c.nombre) +
          (x.c.pesoPieza ? ' <small class="gris">(' + textoPiezas(Math.round(x.cantidad / x.c.pesoPieza)) + ")</small>" : "") + "</td></tr>";
      });
      h += "</table>" + '<button class="btn" data-acc="sumar-menu">Sumar al pedido</button>' +
        '<p class="ayuda">Se suma a lo que ya marcaste. Después puedes cambiar cualquier cantidad.</p>';
    } else {
      h += '<p class="ayuda">Pon cuántas personas para ver las cantidades.</p>';
    }
    return h + "</details>";
  }

  // Lo que va pidiendo, en el orden del mensaje: [{cantidad, unidad, nombre, id?, extra?}]
  function lineasPedido(b) {
    var l = [];
    db.catalogo.forEach(function (c) {
      var n = b.cant[c.id];
      var pz = b.piezas[c.id] > 0;
      if (n > 0) l.push({ cantidad: n, unidad: c.unidad, nombre: c.nombre, id: c.id, piezas: pz ? b.piezas[c.id] : undefined, tamano: pz ? b.tamano[c.id] : "", base: pz ? baseDe(b, c.id) : 0 });
    });
    b.extras.forEach(function (x, i) { if (x.cantidad > 0 && x.nombre) l.push({ cantidad: x.cantidad, unidad: x.unidad, nombre: x.nombre, extra: i }); });
    return l;
  }

  function previaHTML(b) {
    var l = lineasPedido(b);
    if (!l.length) return '<p class="ayuda">Todavía no marcaste nada. Lo que elijas aparece aquí.</p>';
    var h = '<table class="previa-tabla"><tr><th class="num">Cant.</th><th>Unidad</th><th>Producto</th><th></th></tr>';
    l.forEach(function (x) {
      var quitar = x.id ? 'data-acc="quitar-previa" data-id="' + x.id + '"' : 'data-acc="quitar-extra" data-i="' + x.extra + '"';
      h += '<tr><td class="num"><b>' + esc(cant(x.cantidad)) + "</b></td><td>" + esc(x.unidad) + "</td><td>" + esc(x.nombre) +
        (x.piezas ? ' <small class="gris">' + esc(notaPiezas(x)) + "</small>" : "") +
        '</td><td class="num"><button class="btn chico peligro" ' + quitar + ' aria-label="Quitar">×</button></td></tr>';
    });
    h += "</table>";
    h += '<details class="previa-msj"><summary>Ver el mensaje tal como sale</summary><pre>' + esc(textoPedido(b)) + "</pre></details>";
    return h;
  }

  function textoBarra(n) { return n === 1 ? "1 producto en el pedido" : n + " productos en el pedido"; }

  // Actualiza la vista previa sin redibujar todo, para no cerrar el teclado.
  function actualizarPrevia() {
    var b = borrador(), n = lineasPedido(b).length;
    var cuerpo = document.getElementById("previa-cuerpo");
    if (cuerpo) {
      var abierto = cuerpo.querySelector("details.previa-msj");
      cuerpo.innerHTML = previaHTML(b);
      if (abierto && abierto.open) { var d = cuerpo.querySelector("details.previa-msj"); if (d) d.open = true; }
    }
    document.querySelectorAll("[data-total-pedido]").forEach(function (el) { el.textContent = textoBarra(n); });
  }

  function vistaPedir() {
    var b = borrador();
    var total = lineasPedido(b).length;
    var filtro = Parser.normalizar(est.buscar);
    var porCat = {};
    db.catalogo.forEach(function (c) {
      if (c.categoria === "Logística" || c.grupo) return;
      if (filtro && Parser.normalizar(c.nombre).indexOf(filtro) < 0) return;
      (porCat[c.categoria || "Otros"] = porCat[c.categoria || "Otros"] || []).push(c);
    });

    var h = '<h2>Pedido del paraje</h2><p class="ayuda">Marca lo que necesitan y toca Enviar. Funciona sin señal: el mensaje sale por WhatsApp cuando haya. Las verduras van en kilos: si las cuentas por pieza, escribe las piezas (y el tamaño, si hace falta) y la app las pasa a kilos y las suma a los kilos que ya haya.</p>';
    h += '<div class="tarjeta"><div class="fila">' +
      '<div><label>Paraje</label><select data-b="paraje">' + opciones(parajes(), b.paraje, "codigo", "nombre") + "</select></div>" +
      '<div><label>Para el día</label><input type="date" data-b="fecha" value="' + esc(b.fecha) + '"></div></div>' +
      '<div class="fila"><div><label>Responsable</label><input data-b="responsable" value="' + esc(b.responsable) + '" placeholder="Tu nombre"></div>' +
      '<div><label>Personas en el paraje</label><input type="number" inputmode="numeric" data-b="personas" value="' + esc(b.personas) + '"></div></div></div>';

    h += vistaMenu(b);
    h += '<input class="buscar" type="search" placeholder="Buscar producto" data-accion-input="buscar" value="' + esc(est.buscar) + '">';
    h += '<div class="tarjeta">';
    Object.keys(porCat).forEach(function (cat) {
      h += "<h3>" + esc(cat) + "</h3>";
      porCat[cat].forEach(function (c) {
        var n = b.cant[c.id] || 0;
        var pz = b.piezas[c.id], kgBase = baseDe(b, c.id);
        h += '<div class="item' + (n > 0 ? " con-cantidad" : "") + '"><div class="nombre">' + esc(c.nombre) + "<small>" + esc(c.unidad) + "</small>" +
          (c.pesoPieza ? '<span class="piezas">+ piezas: <input inputmode="numeric" data-pz="' + c.id + '" value="' + (pz ? cant(pz) : "") + '" placeholder="0">' +
            '<select data-tz="' + c.id + '" aria-label="Tamaño"><option value="">tamaño</option>' +
            TAMANOS.map(function (t) { return '<option value="' + t + '"' + (b.tamano[c.id] === t ? " selected" : "") + ">" + t + "s</option>"; }).join("") + "</select></span>" : "") +
          "</div>" +
          '<div class="paso"><button data-acc="menos" data-id="' + c.id + '">−</button>' +
          '<input inputmode="decimal" data-cant="' + c.id + '" value="' + (kgBase ? cant(kgBase) : "") + '" placeholder="0">' +
          '<button data-acc="mas" data-id="' + c.id + '">+</button></div></div>';
      });
    });
    h += "</div>";

    h += '<div class="tarjeta"><h3>Otros productos</h3>';
    b.extras.forEach(function (x, i) {
      h += '<div class="item con-cantidad"><div class="nombre">' + esc(cant(x.cantidad) + " " + x.unidad + " " + x.nombre) + '</div><button class="btn chico peligro" data-acc="quitar-extra" data-i="' + i + '">Quitar</button></div>';
    });
    h += '<div class="fila"><div><label>Producto</label><input id="extra-nombre" placeholder="Ej: yerba 1kg"></div>' +
      '<div><label>Cantidad</label><input id="extra-cant" inputmode="decimal"></div>' +
      '<div><label>Unidad</label><select id="extra-uni">' + opciones(UNIDADES, "u.") + "</select></div></div>" +
      '<button class="btn sec" data-acc="agregar-extra">Agregar</button></div>';

    h += '<div class="tarjeta"><label>Nota (opcional)</label><input data-b="nota" value="' + esc(b.nota) + '" placeholder="Ej: hay 3 chicos celíacos"></div>';

    h += '<div class="tarjeta" id="previa"><h3>Vista previa del pedido</h3><div id="previa-cuerpo">' + previaHTML(b) + "</div></div>";

    h += '<div class="tarjeta"><p><b data-total-pedido>' + textoBarra(total) + "</b></p>" +
      '<button class="btn ancho" data-acc="enviar-wpp">Enviar por WhatsApp</button>' +
      (navigator.share ? '<button class="btn sec" data-acc="compartir-pedido">Compartir</button>' : "") +
      '<button class="btn sec" data-acc="copiar-pedido">Copiar texto</button>' +
      '<button class="btn peligro" data-acc="vaciar-pedido">Vaciar</button></div>';
    // barra fija con el total, para ver el pedido desde cualquier parte de la lista
    h += '<div class="previa-barra"><span data-total-pedido>' + textoBarra(total) + '</span><button class="btn chico" data-acc="ver-previa">Ver pedido</button></div>';
    return h;
  }

  function pasoDe(c) { return c && c.unidad === "kg" ? 0.5 : 1; }

  // ---------- Pestaña Recibir (se pega el WhatsApp y queda ordenado) ----------

  function vistaRecibir() {
    var h = '<h2>Recibir pedido</h2><p class="ayuda">Copia el mensaje de WhatsApp (puede ser el de la app o uno escrito a mano) y pégalo aquí.</p>';
    h += '<div class="tarjeta"><textarea id="texto-recibir" placeholder="Pega aquí el pedido">' + esc(est.textoRecibir) + "</textarea>" +
      '<button class="btn" data-acc="leer">Leer pedido</button>' +
      (navigator.clipboard && navigator.clipboard.readText ? '<button class="btn sec" data-acc="pegar">Pegar</button>' : "") + "</div>";

    var r = est.recibir;
    if (r) {
      h += '<div class="tarjeta"><h3>Revisa antes de guardar</h3><p class="ayuda">Lo marcado en amarillo no se entendió del todo.</p><div class="fila">' +
        '<div><label>Paraje</label><select data-r="paraje"><option value="">Elegir…</option>' + opciones(parajes(), r.paraje, "codigo", "nombre") + "</select></div>" +
        '<div><label>Para el día</label><input type="date" data-r="fecha" value="' + esc(r.fecha) + '"></div></div><div class="fila">' +
        '<div><label>Responsable</label><input data-r="responsable" value="' + esc(r.responsable) + '"></div>' +
        '<div><label>Personas</label><input type="number" data-r="personas" value="' + esc(r.personas || "") + '"></div></div>';
      r.items.forEach(function (it, i) {
        h += '<div class="item' + (it.revisar || it.convertido ? " revisar" : "") + '" style="flex-wrap:wrap">' +
          '<input style="width:70px" inputmode="decimal" data-ri="cantidad" data-i="' + i + '" value="' + esc(cant(it.cantidad)) + '">' +
          '<select style="width:70px" data-ri="unidad" data-i="' + i + '">' + opciones(UNIDADES, it.unidad) + "</select>" +
          '<select style="flex:1;min-width:160px" data-ri="itemId" data-i="' + i + '"><option value="">Nuevo: ' + esc(it.nombre) + "</option>" + opciones(db.catalogo, it.itemId, "id", "nombre") + "</select>" +
          '<button class="btn chico peligro" data-acc="quitar-ri" data-i="' + i + '">×</button>' +
          (it.texto ? '<small style="width:100%;color:#5f6b67">' + esc(it.texto) + (it.piezas && it.convertido ? " → " + esc(textoPzTam(it.piezas, it.tamano)) + " pasadas a kilos con el peso promedio" : "") + (it.marca ? " → va como " + esc(it.nombreCatalogo) + ", pidieron " + esc(it.marca) : "") + "</small>" : "") + "</div>";
      });
      if (r.nota) h += '<p class="ayuda">Nota: ' + esc(r.nota) + "</p>";
      h += '<button class="btn" data-acc="guardar-pedido">Guardar pedido</button><button class="btn sec" data-acc="descartar">Descartar</button></div>';
    }

    h += "<h2>Pedidos guardados</h2>";
    if (!db.pedidos.length) h += '<p class="ayuda">Todavía no hay pedidos.</p>';
    db.pedidos.slice().sort(function (a, b) { return b.fecha.localeCompare(a.fecha) || b.creado - a.creado; }).forEach(function (p) {
      var e = estadoPedido(p);
      h += '<div class="tarjeta"><div class="item"><div class="nombre"><b>' + esc(destino(p.paraje).nombre) + "</b> · para el " + fechaCorta(p.fecha) +
        "<small>" + esc(p.responsable || "") + (p.personas ? " · " + p.personas + " personas" : "") + "</small></div>" +
        '<span class="etiqueta' + (e.pend ? " pend" : "") + '">' + e.listos + "/" + e.total + "</span>" +
        '<button class="btn chico sec" data-acc="abrir" data-id="' + p.id + '">' + (est.abierto[p.id] ? "Cerrar" : "Ver") + "</button></div>";
      if (est.abierto[p.id]) {
        p.items.forEach(function (it) {
          var c = compradoDe(p.id, it.id);
          h += '<div class="item' + (c.cantidad > 0 ? " hecho" : "") + '"><div class="nombre">' + esc(cant(it.cantidad) + " " + it.unidad + " " + it.nombre + notaPiezas(it) + (it.marca ? " (pidieron " + it.marca + ")" : "")) +
            (c.cantidad > 0 ? "<small>comprado " + cant(c.cantidad) + " · " + plata(c.costo) + "</small>" : "") + "</div></div>";
        });
        if (p.nota) h += '<p class="ayuda">Nota: ' + esc(p.nota) + "</p>";
        h += '<button class="btn chico" data-acc="checklist-wpp" data-id="' + p.id + '">Mandar check list de entrega</button>' +
          '<button class="btn chico sec" data-acc="checklist-copiar" data-id="' + p.id + '">Copiar check list</button>' +
          (e.listos ? "" : '<p class="ayuda">Todavía no hay compras cargadas para este pedido.</p>');
        h += '<button class="btn chico peligro" data-acc="borrar-pedido" data-id="' + p.id + '">Borrar pedido</button>';
      }
      h += "</div>";
    });
    return h;
  }

  // Check list de entrega para que el responsable del paraje revise lo que recibió.
  function diaAntes(f) { var d = new Date(f + "T12:00:00"); d.setDate(d.getDate() - 1); return iso(d); }
  function checklistEntrega(p) {
    var l = ["Entrega " + destino(p.paraje).nombre + " - para el " + fechaCorta(p.fecha), "Revisa y marca lo que llegó:"], faltan = [];
    p.items.forEach(function (it) {
      var c = compradoDe(p.id, it.id);
      if (!(c.cantidad > 0)) { faltan.push("- " + cant(it.cantidad) + " " + it.unidad + " " + it.nombre + notaPiezas(it)); return; }
      var nota = it.piezas ? " (pediste " + detallePiezas(it) + ")" : (Math.abs(c.cantidad - it.cantidad) > 0.001 ? " (pediste " + cant(it.cantidad) + ")" : "");
      var marcas = [];
      db.compras.forEach(function (x) { var m = marcaDe(x); if (x.pedidoId === p.id && x.pedidoItemId === it.id && m && marcas.indexOf(m) < 0) marcas.push(m); });
      if (marcas.length) nota = " (" + marcas.join(", ") + ")" + nota;
      l.push("[ ] " + cant(c.cantidad) + " " + it.unidad + " " + it.nombre + nota);
    });
    // compras sueltas para el mismo paraje, hechas el día anterior o el mismo día
    var sueltas = db.compras.filter(function (c) { return !c.pedidoId && c.destino === p.paraje && (c.fecha === p.fecha || c.fecha === diaAntes(p.fecha)); });
    if (sueltas.length) {
      l.push("También va:");
      sueltas.forEach(function (c) { l.push("[ ] " + cant(c.cantidad) + " " + c.unidad + " " + c.item); });
    }
    if (faltan.length) { l.push("No va en esta entrega:"); l = l.concat(faltan); }
    l.push("Si falta algo o llegó mal, responde con el producto y la cantidad.");
    return l.join("\n");
  }

  function compradoDe(pedidoId, itemPedidoId) {
    var r = { cantidad: 0, costo: 0 };
    db.compras.forEach(function (c) {
      if (c.pedidoId === pedidoId && c.pedidoItemId === itemPedidoId) { r.cantidad += c.cantidad; r.costo += c.costo; }
    });
    return r;
  }
  function estadoPedido(p) {
    var listos = p.items.filter(function (it) { return compradoDe(p.id, it.id).cantidad > 0; }).length;
    return { listos: listos, total: p.items.length, pend: listos < p.items.length };
  }

  // ---------- Pestaña Comprar ----------

  // Productos agrupados: el paraje pide "Repelente de mosquitos" y quien compra elige la marca.
  function grupoDe(nombre) { var c = itemPorNombre(nombre); return c && c.grupo ? c.grupo : nombre; }
  function marcasDe(nombre) {
    var k = Parser.normalizar(nombre);
    return db.catalogo.filter(function (c) { return c.grupo && Parser.normalizar(c.grupo) === k; });
  }
  // Marca de una compra: la elegida en el formulario o la del producto con marca (compras viejas como "Repelente OFF")
  function marcaDe(c) { if (c.marca) return c.marca; var it = itemPorNombre(c.item); return it && it.grupo ? (it.marca || "") : ""; }
  function etiquetaVariante(nombreGrupo) { var g = itemPorNombre(nombreGrupo); return (g && g.etiquetaVariante) || "Marca"; }
  // "Marca: OFF" o "Tipo: especial", para la observación de la planilla
  function textoVariante(c) { var m = marcaDe(c); return m ? etiquetaVariante(grupoDe(c.item)) + ": " + m : ""; }
  // Nombre del producto con marca, para buscar su último precio
  function nombreConMarca(c) {
    if (!c.marca) return c.item;
    var m = marcasDe(c.item).find(function (x) { return x.marca === c.marca; });
    return m ? m.nombre : c.item;
  }

  function ultimoPrecio(nombre) {
    var k = Parser.normalizar(nombre), ult = null;
    db.compras.forEach(function (c) { if (Parser.normalizar(nombreConMarca(c)) === k && c.pUnit > 0 && (!ult || c.creado > ult.creado)) ult = c; });
    if (ult) return ult.pUnit;
    var it = itemPorNombre(nombre);
    return it && it.precioRef ? it.precioRef : 0;
  }

  function nuevaCompra(extra) {
    var ultima = db.compras.slice().sort(function (a, b) { return b.creado - a.creado; })[0];
    return Object.assign({
      id: uid(), fecha: hoy(), destino: (parajes()[0] || {}).codigo || "", item: "", unidad: "u.",
      cantidad: "", pUnit: "", costo: "", tienda: ultima ? ultima.tienda : "", origen: ultima ? ultima.origen : "",
      ticket: "", pagadoPor: db.config.nombre, obs: "", link: "", pedidoId: "", pedidoItemId: "", nueva: true,
    }, extra || {});
  }

  function vistaFormulario() {
    var f = est.form;
    var marcas = f.item ? marcasDe(f.item) : [];
    var marcaElegida = marcas.find(function (m) { return m.marca === f.marca; });
    var ref = marcaElegida ? ultimoPrecio(marcaElegida.nombre) : f.item ? ultimoPrecio(f.item) : 0;
    var htmlMarca = !marcas.length ? "" :
      '<label>' + esc(etiquetaVariante(f.item)) + '</label><select data-f="marca"><option value="">Elegir…</option>' +
      marcas.map(function (m) { return '<option value="' + esc(m.marca) + '"' + (f.marca === m.marca ? " selected" : "") + ">" + esc(m.marca) + "</option>"; }).join("") + "</select>" +
      '<p class="ayuda gris">Último precio: ' + marcas.map(function (m) { var pr = ultimoPrecio(m.nombre); return esc(m.marca) + " " + (pr ? plata(pr) : "sin dato"); }).join(" · ") + "</p>";
    var tiendaConocida = db.tiendas.some(function (t) { return t.nombre === f.tienda; });
    return '<div class="tarjeta" id="formulario"><h3>' + (f.nueva ? "Cargar compra" : "Editar compra") + "</h3><div class=\"fila\">" +
      '<div><label>Fecha de compra</label><input type="date" data-f="fecha" value="' + esc(f.fecha) + '"></div>' +
      '<div><label>Destino</label><select data-f="destino">' + opciones(db.destinos, f.destino, "codigo", "nombre") + "</select></div></div>" +
      '<label>Producto</label><input data-f="item" list="lista-catalogo" value="' + esc(f.item) + '" placeholder="Escribe o elige">' +
      '<datalist id="lista-catalogo">' + db.catalogo.map(function (c) { return '<option value="' + esc(c.nombre) + '">'; }).join("") + "</datalist>" + htmlMarca +
      '<div class="fila"><div><label>Cantidad</label><input inputmode="decimal" data-f="cantidad" value="' + esc(f.cantidad) + '"></div>' +
      '<div><label>Unidad</label><select data-f="unidad">' + opciones(UNIDADES, f.unidad) + "</select></div></div>" +
      '<div class="fila"><div><label>Precio unitario</label><input inputmode="decimal" data-f="pUnit" value="' + esc(f.pUnit) + '" placeholder="' + (ref ? "antes " + cant(ref) : "") + '"></div>' +
      '<div><label>Total pagado</label><input inputmode="decimal" data-f="costo" value="' + esc(f.costo) + '"></div></div>' +
      '<p class="ayuda">Completa el precio unitario o el total: el otro se calcula solo.</p>' +
      '<div class="fila"><div><label>Tienda</label><select data-f="tiendaSel"><option value="">Elegir…</option>' + opciones(db.tiendas, tiendaConocida ? f.tienda : "", "nombre", "nombre") +
      '<option value="__otra"' + (!tiendaConocida && f.tienda ? " selected" : "") + ">Otra…</option></select></div>" +
      '<div><label>Lugar</label><input data-f="origen" value="' + esc(f.origen) + '" placeholder="Ej: Añatuya"></div></div>' +
      (!tiendaConocida && (f.tienda || f.tiendaOtra) ? '<label>Nombre de la tienda</label><input data-f="tienda" value="' + esc(f.tienda) + '">' : "") +
      '<div class="fila"><div><label>N° de ticket</label><input data-f="ticket" value="' + esc(f.ticket) + '"></div>' +
      '<div><label>Pagó</label><input data-f="pagadoPor" value="' + esc(f.pagadoPor) + '"></div></div>' +
      '<label>Observación</label><input data-f="obs" value="' + esc(f.obs) + '" placeholder="Ej: 6 cebollas, sin comprobante">' +
      '<div style="margin-top:10px"><button class="btn" data-acc="guardar-compra">Guardar</button>' +
      (f.nueva ? '<button class="btn sec" data-acc="guardar-otra">Guardar y cargar otra</button>' : "") +
      '<button class="btn sec" data-acc="cancelar-compra">Cancelar</button>' +
      (!f.nueva ? '<button class="btn peligro" data-acc="borrar-compra">Borrar</button>' : "") + "</div></div>";
  }

  // Texto del reporte de gastos de un día, para mandarlo por mail.
  function reporteDia(dia) {
    var delDia = db.compras.filter(function (c) { return c.fecha === dia; });
    var suma = delDia.reduce(function (s, c) { return s + c.costo; }, 0);
    var hasta = db.compras.filter(function (c) { return c.fecha <= dia; }).reduce(function (s, c) { return s + c.costo; }, 0);
    var l = ["Reporte de gastos del " + fechaAR(dia), "", "Total del día: " + plata(suma) + " (" + delDia.length + " compras)", "Acumulado de la misión hasta este día: " + plata(hasta), ""];
    var porDest = {};
    delDia.forEach(function (c) { porDest[c.destino] = (porDest[c.destino] || 0) + c.costo; });
    l.push("Por destino:");
    db.destinos.forEach(function (d) { if (porDest[d.codigo]) l.push("- " + d.nombre + ": " + plata(porDest[d.codigo])); });
    Object.keys(porDest).forEach(function (k) { if (!db.destinos.some(function (d) { return d.codigo === k; })) l.push("- " + destino(k).nombre + ": " + plata(porDest[k])); });
    var pago = {};
    delDia.forEach(function (c) { var k = c.pagadoPor || "Sin dato"; pago[k] = (pago[k] || 0) + c.costo; });
    l.push("", "Quién pagó:");
    Object.keys(pago).sort().forEach(function (k) { l.push("- " + k + ": " + plata(pago[k])); });
    l.push("", "Detalle:");
    delDia.slice().sort(function (a, b) { return (a.destino + a.item).localeCompare(b.destino + b.item); }).forEach(function (c) {
      l.push("- " + destino(c.destino).nombre + " | " + cant(c.cantidad) + " " + c.unidad + " " + c.item + " | " + plata(c.costo) + (c.tienda ? " | " + c.tienda : "") + (c.ticket ? " | ticket " + c.ticket : ""));
    });
    l.push("", "Hecho con la app Logística Misión (" + (db.config.nombre || "sin nombre") + ").");
    return l.join("\n");
  }

  function vistaComprar() {
    var h = "";
    if (!db.config.nombre) h += '<div class="tarjeta revisar"><p>Pon tu nombre en <b>Datos</b> para que cada compra quede a tu nombre.</p></div>';
    if (est.form) h += vistaFormulario();
    else h += '<button class="btn ancho" data-acc="compra-suelta">+ Cargar compra</button>';

    var pendientes = db.pedidos.filter(function (p) { return estadoPedido(p).pend; })
      .sort(function (a, b) { return a.fecha.localeCompare(b.fecha); });
    h += "<h2>Lista de compras</h2>";
    if (!pendientes.length) h += '<p class="ayuda">No hay pedidos pendientes. Los pedidos se guardan en Recibir.</p>';
    pendientes.forEach(function (p) {
      h += '<div class="tarjeta"><b>' + esc(destino(p.paraje).nombre) + "</b> · para el " + fechaCorta(p.fecha) + (p.personas ? " · " + p.personas + " personas" : "") +
        (estadoPedido(p).listos ? ' <button class="btn chico sec" data-acc="checklist-wpp" data-id="' + p.id + '">Check list de entrega</button>' : "");
      p.items.forEach(function (it) {
        var c = compradoDe(p.id, it.id);
        h += '<div class="item' + (c.cantidad > 0 ? " hecho" : "") + '"><div class="nombre">' + esc(cant(it.cantidad) + " " + it.unidad + " " + it.nombre + notaPiezas(it) + (it.marca ? " (pidieron " + it.marca + ")" : "")) +
          (c.cantidad > 0 ? "<small>" + cant(c.cantidad) + " · " + plata(c.costo) + "</small>" : "") + "</div>" +
          '<button class="btn chico' + (c.cantidad > 0 ? " sec" : "") + '" data-acc="cargar-item" data-p="' + p.id + '" data-it="' + it.id + '">' + (c.cantidad > 0 ? "Sumar" : "Cargar") + "</button></div>";
      });
      h += "</div>";
    });

    var dia = est.form ? est.form.fecha : hoy();
    var delDia = db.compras.filter(function (c) { return c.fecha === dia; }).sort(function (a, b) { return b.creado - a.creado; });
    var suma = delDia.reduce(function (s, c) { return s + c.costo; }, 0);
    h += "<h2>Compras del " + fechaCorta(dia) + " · " + plata(suma) + "</h2>";
    if (!delDia.length) h += '<p class="ayuda">Nada cargado ese día.</p>';
    else {
      h += '<div class="tarjeta">';
      delDia.forEach(function (c) {
        h += '<div class="item"><div class="nombre">' + esc(cant(c.cantidad) + " " + c.unidad + " " + c.item + (c.marca ? " " + c.marca : "")) +
          "<small>" + esc(destino(c.destino).nombre + " · " + (c.tienda || "sin tienda") + (c.pagadoPor ? " · pagó " + c.pagadoPor : "")) + "</small></div>" +
          "<b>" + plata(c.costo) + '</b><button class="btn chico sec" data-acc="editar-compra" data-id="' + c.id + '">Editar</button></div>';
      });
      h += "</div>";
      h += '<div class="tarjeta"><button class="btn" data-acc="mail-reporte" data-dia="' + dia + '">Mandar reporte del día por mail</button>' +
        '<button class="btn sec" data-acc="copiar-reporte" data-dia="' + dia + '">Copiar reporte</button>' +
        (db.config.mail ? '<p class="ayuda">Va a ' + esc(db.config.mail) + '. Se abre tu correo con el reporte listo y tú tocas Enviar.</p>'
          : '<p class="ayuda">Pon el mail del reporte en <b>Datos</b> para que salga ya con destinatario. Se abre tu correo con el reporte listo y tú tocas Enviar.</p>') + "</div>";
    }
    return h;
  }

  function recalcular(campo) {
    var f = est.form, q = num(f.cantidad);
    if (campo === "costo" && q > 0 && f.costo !== "") f.pUnit = String(redondear(numPlata(f.costo) / q, 2));
    else if ((campo === "pUnit" || campo === "cantidad") && f.pUnit !== "") f.costo = String(redondear(numPlata(f.pUnit) * q, 2));
  }

  function guardarCompra() {
    var f = est.form;
    var q = num(f.cantidad);
    if (!f.item.trim()) return avisar("Falta el producto");
    if (!(q > 0)) return avisar("Falta la cantidad");
    var c = {
      id: f.id, fecha: f.fecha, destino: f.destino, item: f.item.trim(), unidad: f.unidad,
      cantidad: q, pUnit: redondear(numPlata(f.pUnit), 2), costo: redondear(f.costo !== "" ? numPlata(f.costo) : numPlata(f.pUnit) * q, 2),
      obs: String(f.obs || "").trim(), tienda: String(f.tienda || "").trim(), origen: String(f.origen || "").trim(), link: f.link || "",
      ticket: String(f.ticket || "").trim(), pagadoPor: String(f.pagadoPor || "").trim(), pedidoId: f.pedidoId, pedidoItemId: f.pedidoItemId,
      marca: marcasDe(f.item).length ? (f.marca || "") : "",
      creado: f.creado || Date.now(), dispositivo: f.dispositivo || db.dispositivo,
    };
    if (!c.pUnit && c.costo) c.pUnit = redondear(c.costo / q, 2);
    var i = db.compras.findIndex(function (x) { return x.id === c.id; });
    if (i >= 0) db.compras[i] = c; else db.compras.push(c);
    // la tienda nueva queda guardada para la próxima
    if (c.tienda && !db.tiendas.some(function (t) { return t.nombre === c.tienda; })) db.tiendas.push({ nombre: c.tienda, origen: c.origen });
    // el producto nuevo entra al catálogo
    if (!itemPorNombre(c.item)) db.catalogo.push({ id: uid(), nombre: c.item, unidad: c.unidad, categoria: "Otros", precioRef: c.pUnit });
    guardar();
    avisar("Guardado: " + c.item + " " + plata(c.costo));
    return c;
  }

  // ---------- Pestaña Resumen ----------

  function fechaConsumo(c) {
    var p = c.pedidoId && db.pedidos.find(function (x) { return x.id === c.pedidoId; });
    return p ? p.fecha : c.fecha;
  }

  function vistaResumen() {
    var compras = db.compras;
    var total = compras.reduce(function (s, c) { return s + c.costo; }, 0);
    var dest = db.destinos;
    var h = '<h2>Resumen</h2><div class="tarjeta"><div class="fila"><div><label>Gasto total</label><b style="font-size:22px">' + plata(total) + "</b></div>" +
      "<div><label>Compras cargadas</label><b style=\"font-size:22px\">" + compras.length + "</b></div></div></div>";
    if (!compras.length) return h + '<p class="ayuda">Cuando cargues compras, aquí verás los totales por día, paraje y producto.</p>';

    // Gasto por día y destino
    var dias = {};
    compras.forEach(function (c) {
      dias[c.fecha] = dias[c.fecha] || {};
      dias[c.fecha][c.destino] = (dias[c.fecha][c.destino] || 0) + c.costo;
    });
    h += '<h3>Gasto por día</h3><div class="tarjeta scroll"><table><tr><th>Día</th>' + dest.map(function (d) { return '<th class="num">' + esc(d.nombre) + "</th>"; }).join("") + '<th class="num">Total</th></tr>';
    var col = {};
    Object.keys(dias).sort().forEach(function (f) {
      var fila = 0;
      h += "<tr><td>" + fechaCorta(f) + "</td>" + dest.map(function (d) {
        var v = dias[f][d.codigo] || 0; fila += v; col[d.codigo] = (col[d.codigo] || 0) + v;
        return '<td class="num">' + (v ? plata(v) : "—") + "</td>";
      }).join("") + '<td class="num"><b>' + plata(fila) + "</b></td></tr>";
    });
    h += '<tr class="total"><td>Total</td>' + dest.map(function (d) { return '<td class="num">' + plata(col[d.codigo] || 0) + "</td>"; }).join("") + '<td class="num">' + plata(total) + "</td></tr></table></div>";

    // Por producto
    var items = {};
    compras.forEach(function (c) {
      if (est.filtroItem && c.destino !== est.filtroItem) return;
      var nom = grupoDe(c.item), k = nom + "|" + c.unidad;
      items[k] = items[k] || { item: nom, unidad: c.unidad, cantidad: 0, costo: 0 };
      items[k].cantidad += c.cantidad; items[k].costo += c.costo;
    });
    h += '<h3>Por producto</h3><div class="tarjeta"><select data-accion-change="filtro-item"><option value="">Todos los destinos</option>' + opciones(dest, est.filtroItem, "codigo", "nombre") + '</select><div class="scroll"><table><tr><th>Producto</th><th class="num">Cantidad</th><th class="num">Gasto</th></tr>';
    Object.keys(items).map(function (k) { return items[k]; }).sort(function (a, b) { return b.costo - a.costo; }).forEach(function (x) {
      h += "<tr><td>" + esc(x.item) + '</td><td class="num">' + cant(x.cantidad) + " " + esc(x.unidad) + '</td><td class="num">' + plata(x.costo) + "</td></tr>";
    });
    h += "</table></div></div>";

    // Agua: litros por paraje y día de consumo
    var agua = {}, hayAgua = false;
    compras.forEach(function (c) {
      var it = itemPorNombre(c.item);
      if (!it || !it.litros) return;
      hayAgua = true;
      var f = fechaConsumo(c), k = f + "|" + c.destino;
      agua[k] = agua[k] || { fecha: f, destino: c.destino, litros: 0 };
      agua[k].litros += c.cantidad * it.litros;
    });
    if (hayAgua) {
      h += '<h3>Agua</h3><div class="tarjeta scroll"><table><tr><th>Día</th><th>Paraje</th><th class="num">Litros</th><th class="num">L por persona</th></tr>';
      Object.keys(agua).sort().forEach(function (k) {
        var a = agua[k];
        var p = db.pedidos.find(function (x) { return x.fecha === a.fecha && x.paraje === a.destino && x.personas; });
        h += "<tr><td>" + fechaCorta(a.fecha) + "</td><td>" + esc(destino(a.destino).nombre) + '</td><td class="num">' + cant(a.litros) +
          '</td><td class="num">' + (p ? cant(redondear(a.litros / p.personas, 1)) : "—") + "</td></tr>";
      });
      h += '</table><p class="ayuda">Para que salga el consumo por persona, el pedido tiene que traer cuántas personas hay.</p></div>';
    }

    // Quién pagó
    var pago = {};
    compras.forEach(function (c) { var k = c.pagadoPor || "Sin dato"; pago[k] = (pago[k] || 0) + c.costo; });
    h += '<h3>Quién pagó</h3><div class="tarjeta"><table>';
    Object.keys(pago).sort().forEach(function (k) { h += "<tr><td>" + esc(k) + '</td><td class="num">' + plata(pago[k]) + "</td></tr>"; });
    h += "</table></div>";
    return h;
  }

  // ---------- Pestaña Datos ----------

  function vistaDatos() {
    var h = '<h2>Mis datos</h2><div class="tarjeta"><label>Mi nombre</label><input data-config="nombre" value="' + esc(db.config.nombre) + '" placeholder="Tu nombre">' +
      '<label>WhatsApp al que se mandan los pedidos (con código de país, sin +)</label><input data-config="whatsapp" inputmode="tel" value="' + esc(db.config.whatsapp) + '" placeholder="Ej: 5491112345678">' +
      '<p class="ayuda">Si lo dejas vacío, WhatsApp te deja elegir el contacto al enviar.</p>' +
      '<label>Mail al que va el reporte de gastos del día</label><input data-config="mail" type="email" inputmode="email" autocomplete="off" value="' + esc(db.config.mail || "") + '" placeholder="nombre@correo.com">' +
      '<p class="ayuda">Puedes poner varios separados por coma. El botón para mandarlo está en Comprar, debajo de las compras del día.</p></div>';

    var tz = db.config.tamanos || {};
    h += '<h2>Tamaño de las piezas</h2><div class="tarjeta"><p class="ayuda">Cuando piden "3 papas chicas" o "2 cebollas grandes", el peso promedio de la pieza se multiplica por este porcentaje. Son valores supuestos: ajústalos con lo que pesen allá.</p><div class="fila">' +
      '<div><label>Chica (% del peso promedio)</label><input inputmode="numeric" data-tam="chica" value="' + Math.round(factorTam("chica") * 100) + '"></div>' +
      '<div><label>Grande (% del peso promedio)</label><input inputmode="numeric" data-tam="grande" value="' + Math.round(factorTam("grande") * 100) + '"></div></div></div>';

    var s = sincro(), np = cuantosPendientes();
    h += '<h2>Google Sheets</h2><div class="tarjeta"><p class="ayuda">Las compras se mandan solas a la hoja Compras de la planilla cuando hay señal. Sin señal quedan guardadas aquí y salen después.</p>' +
      '<label>Dirección del script (termina en /exec)</label><input data-config="sheetUrl" inputmode="url" autocomplete="off" value="' + esc(db.config.sheetUrl || "") + '" placeholder="https://script.google.com/macros/s/.../exec">' +
      (db.config.sheetUrl ? '<p class="ayuda">' + (np ? np + " sin enviar" : "Todo enviado") + (s.ultimo ? " · último envío " + new Date(s.ultimo).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "") +
        (s.error ? " · " + esc(s.error) : "") + "</p>" : '<p class="ayuda">Los pasos para crear el script están en la guía del repositorio (apps-script/Codigo.gs).</p>') +
      '<button class="btn" data-acc="enviar-sheet">Enviar ahora</button><button class="btn sec" data-acc="probar-sheet">Probar conexión</button></div>';

    h += '<h2>Pasar a la planilla</h2><div class="tarjeta"><p class="ayuda">Copia las compras con las mismas columnas que la hoja "Compras" (ID, Fecha, Destino, Ítem, Unidad, P_unit, Cantidad, Costo, Observación, Tienda, Origen, Link) más Pagó, Ticket y Paraje del pedido. En Google Sheets, toca la primera celda vacía y pega.</p>' +
      '<button class="btn" data-acc="copiar-sheets">Copiar compras para la planilla</button>' +
      '<button class="btn sec" data-acc="csv-compras">Descargar CSV de compras</button>' +
      '<button class="btn sec" data-acc="csv-pedidos">Descargar CSV de pedidos</button></div>';

    h += '<h2>Juntar datos con el otro celular</h2><div class="tarjeta"><p class="ayuda">Cada celular guarda lo suyo. Al final del día, uno manda su respaldo y el otro lo importa: se suman las compras sin duplicarse.</p>' +
      (navigator.share ? '<button class="btn" data-acc="compartir-respaldo">Mandar respaldo</button>' : "") +
      '<button class="btn sec" data-acc="bajar-respaldo">Descargar respaldo</button>' +
      '<label>Importar respaldo del otro celular</label><input type="file" accept=".json,application/json" id="archivo-respaldo"></div>';

    h += '<h2>Catálogo</h2><details class="tarjeta"><summary>Productos (' + db.catalogo.length + ")</summary>";
    db.catalogo.forEach(function (c) {
      h += '<div class="item" style="flex-wrap:wrap"><input style="flex:2;min-width:150px" data-cat="nombre" data-id="' + c.id + '" value="' + esc(c.nombre) + '">' +
        '<select style="width:70px" data-cat="unidad" data-id="' + c.id + '">' + opciones(UNIDADES, c.unidad) + "</select>" +
        '<input style="flex:1;min-width:110px" data-cat="categoria" data-id="' + c.id + '" value="' + esc(c.categoria || "") + '" placeholder="Categoría">' +
        '<input style="width:80px" inputmode="decimal" data-cat="litros" data-id="' + c.id + '" value="' + esc(c.litros || "") + '" placeholder="Litros">' +
        '<input style="width:96px" inputmode="decimal" data-cat="pesoPieza" data-id="' + c.id + '" value="' + esc(c.pesoPieza ? decimalComa(c.pesoPieza) : "") + '" placeholder="kg x pieza">' +
        '<input style="width:96px" inputmode="decimal" data-cat="gramos" data-id="' + c.id + '" value="' + esc(c.gramos || "") + '" placeholder="g x unidad">' +
        '<button class="btn chico peligro" data-acc="borrar-cat" data-id="' + c.id + '">×</button></div>';
    });
    h += '<button class="btn sec" data-acc="agregar-cat">Agregar producto</button><p class="ayuda">"Litros" solo para el agua: así se suman los litros que consume cada paraje. "kg x pieza" es el peso promedio de una pieza (una cebolla, un tomate) para pasar piezas a kilos. "g x unidad" es el contenido de una unidad de venta (un paquete de fideos de 500 g) para calcular los menús.</p></details>';

    var menus = db.menus || [];
    h += '<details class="tarjeta"><summary>Menús (' + menus.length + ")</summary>" +
      '<p class="ayuda">Gramos por persona de cada ingrediente. Con esto la pestaña Pedir sugiere cantidades.</p>';
    menus.forEach(function (m, i) {
      h += '<div class="menu-ed"><div class="item"><input data-menu-nombre data-m="' + i + '" value="' + esc(m.nombre) + '"><button class="btn chico peligro" data-acc="borrar-menu" data-m="' + i + '">Borrar</button></div>';
      m.ingredientes.forEach(function (ing, j) {
        var existe = itemPorNombre(ing.item);
        h += '<div class="item"><select style="flex:1" data-ing="item" data-m="' + i + '" data-j="' + j + '">' +
          (existe ? "" : '<option value="' + esc(ing.item) + '" selected>' + esc(ing.item) + " (no está en el catálogo)</option>") +
          db.catalogo.map(function (c) { return '<option value="' + esc(c.nombre) + '"' + (existe && c.id === existe.id ? " selected" : "") + ">" + esc(c.nombre) + "</option>"; }).join("") + "</select>" +
          '<input style="width:72px" inputmode="decimal" data-ing="gramos" data-m="' + i + '" data-j="' + j + '" value="' + esc(ing.gramos || "") + '"><small>g</small>' +
          '<button class="btn chico peligro" data-acc="quitar-ing" data-m="' + i + '" data-j="' + j + '">×</button></div>';
      });
      h += '<button class="btn chico sec" data-acc="agregar-ing" data-m="' + i + '">Agregar ingrediente</button></div>';
    });
    h += '<button class="btn sec" data-acc="agregar-menu">Agregar plato</button><button class="btn sec" data-acc="menus-originales">Volver a los menús de la planilla</button></details>';

    h += '<details class="tarjeta"><summary>Tiendas (' + db.tiendas.length + ")</summary>";
    db.tiendas.forEach(function (t, i) {
      h += '<div class="item"><input data-tienda="nombre" data-i="' + i + '" value="' + esc(t.nombre) + '"><input data-tienda="origen" data-i="' + i + '" value="' + esc(t.origen) + '" placeholder="Lugar">' +
        '<button class="btn chico peligro" data-acc="borrar-tienda" data-i="' + i + '">×</button></div>';
    });
    h += '<button class="btn sec" data-acc="agregar-tienda">Agregar tienda</button></details>';

    h += '<details class="tarjeta"><summary>Parajes y destinos</summary>';
    db.destinos.forEach(function (d, i) {
      h += '<div class="item"><input style="width:60px" data-dest="codigo" data-i="' + i + '" value="' + esc(d.codigo) + '"><input data-dest="nombre" data-i="' + i + '" value="' + esc(d.nombre) + '">' +
        '<label style="margin:0;white-space:nowrap"><input type="checkbox" style="width:auto" data-dest="paraje" data-i="' + i + '"' + (d.paraje ? " checked" : "") + "> paraje</label></div>";
    });
    h += '<button class="btn sec" data-acc="agregar-destino">Agregar destino</button><p class="ayuda">La letra es la que va en la columna Destino de la planilla.</p></details>';

    h += '<details class="tarjeta"><summary>Borrar todo</summary><p class="ayuda">Borra pedidos, compras y ajustes de este celular. Haz un respaldo antes.</p><button class="btn peligro" data-acc="borrar-todo">Borrar todos los datos</button></details>';
    h += '<p class="ayuda">Versión 14 · Los datos quedan solo en este celular hasta que los exportes.</p>';
    return h;
  }

  function filasCompras() {
    var orden = db.compras.slice().sort(function (a, b) { return a.fecha.localeCompare(b.fecha) || a.creado - b.creado; });
    return orden.map(function (c, i) {
      var p = c.pedidoId && db.pedidos.find(function (x) { return x.id === c.pedidoId; });
      var tv = textoVariante(c);
      return [i + 1, fechaAR(c.fecha), c.destino, grupoDe(c.item), c.unidad, decimalComa(c.pUnit), decimalComa(c.cantidad), decimalComa(c.costo),
        tv + (tv && c.obs ? " · " : "") + (c.obs || ""), c.tienda, c.origen, c.link, c.pagadoPor, c.ticket, p ? fechaAR(p.fecha) : ""];
    });
  }
  var CABECERA_COMPRAS = ["ID", "Fecha", "Destino", "Ítem", "Unidad", "P_unit", "Cantidad", "Costo", "Observación", "Tienda", "Origen", "Link", "Pagó", "Ticket", "Para el día"];

  function csv(filas) {
    return "﻿" + filas.map(function (f) {
      return f.map(function (v) {
        v = String(v == null ? "" : v);
        return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
      }).join(";");
    }).join("\r\n");
  }

  function respaldo() {
    return JSON.stringify({ app: "logistica-mision", exportado: new Date().toISOString(), datos: db }, null, 1);
  }

  function combinar(otro) {
    var d = otro && otro.datos;
    if (!d || !Array.isArray(d.compras)) throw new Error("formato");
    function unir(lista, destinoLista) {
      var sumados = 0;
      (lista || []).forEach(function (x) {
        if (!destinoLista.some(function (y) { return y.id === x.id; })) { destinoLista.push(x); sumados++; }
      });
      return sumados;
    }
    var nuevos = { compras: unir(d.compras, db.compras), pedidos: unir(d.pedidos, db.pedidos) };
    (d.catalogo || []).forEach(function (c) { if (!itemPorNombre(c.nombre)) db.catalogo.push(c); });
    (d.tiendas || []).forEach(function (t) { if (!db.tiendas.some(function (x) { return x.nombre === t.nombre; })) db.tiendas.push(t); });
    guardar();
    return nuevos;
  }

  // ---------- Dibujar ----------

  // ---------- Envío a Google Sheets ----------
  // Cada compra se manda al Apps Script de la planilla. Sin señal queda pendiente y se manda sola cuando vuelve.

  function sincro() {
    db.sincro = db.sincro || { enviadas: {}, borradas: [], ultimo: 0, error: "" };
    return db.sincro;
  }
  function paraSheet(c) {
    var tv = textoVariante(c), obs = tv + (tv && c.obs ? " · " : "") + (c.obs || "");
    return { id: c.id, fecha: c.fecha, destino: destino(c.destino).nombre, item: grupoDe(c.item), unidad: c.unidad, pUnit: c.pUnit, cantidad: c.cantidad,
      tienda: c.tienda || "", localidad: c.origen || "", ticket: c.ticket || "", pagadoPor: c.pagadoPor || "", obs: obs };
  }
  function pendientesSheet() {
    var s = sincro();
    return db.compras.filter(function (c) { return s.enviadas[c.id] !== JSON.stringify(paraSheet(c)); });
  }
  function cuantosPendientes() { return db.config.sheetUrl ? pendientesSheet().length + sincro().borradas.length : 0; }

  var enviando = false, temporizador = null;
  function programarEnvio() {
    clearTimeout(temporizador);
    temporizador = setTimeout(function () { enviarSheet(false); }, 2000);
  }

  function enviarSheet(aMano) {
    var url = (db.config.sheetUrl || "").trim();
    if (!url) { if (aMano) avisar("Primero pega la dirección del script en Datos"); return Promise.resolve(); }
    if (enviando) return Promise.resolve();
    var s = sincro();
    var lote = pendientesSheet().slice(0, 100).map(paraSheet), borradas = s.borradas.slice();
    if (!lote.length && !borradas.length) { if (aMano) avisar("No hay nada pendiente"); return Promise.resolve(); }
    if (!navigator.onLine && !aMano) return Promise.resolve();
    enviando = true;
    return fetch(url, { method: "POST", body: JSON.stringify({ compras: lote, borradas: borradas }), redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || "respuesta rara");
        lote.forEach(function (c) { if ((res.guardadas || []).indexOf(c.id) >= 0) s.enviadas[c.id] = JSON.stringify(c); });
        s.borradas = s.borradas.filter(function (id) { return borradas.indexOf(id) < 0; });
        s.ultimo = Date.now(); s.error = "";
        if (aMano) avisar("Enviado a la planilla: " + lote.length + " compras");
      })
      .catch(function (e) {
        s.error = navigator.onLine ? "No se pudo enviar: " + e.message : "Sin señal";
        if (aMano) avisar(s.error);
      })
      .then(function () {
        enviando = false;
        try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch (e) { /* nada */ }
        pintarRed();
        if (est.tab === "datos" && !document.activeElement.matches("input,textarea,select")) render();
        if (!s.error && pendientesSheet().length) programarEnvio();
      });
  }

  function probarSheet() {
    var url = (db.config.sheetUrl || "").trim();
    if (!url) return avisar("Primero pega la dirección del script");
    fetch(url, { redirect: "follow" }).then(function (r) { return r.json(); })
      .then(function (res) { avisar(res.ok ? "Conectado a " + res.planilla + ", hoja " + res.hoja : "El script no encuentra la hoja Compras"); })
      .catch(function () { avisar(navigator.onLine ? "No responde. Revisa la dirección y que el acceso sea Cualquier usuario." : "Sin señal"); });
  }

  function pintarRed() {
    var red = document.getElementById("estado-red");
    if (!red) return;
    var n = cuantosPendientes();
    red.textContent = (navigator.onLine ? "Con señal" : "Sin señal · se guarda igual") + (n ? " · " + n + " sin enviar a la planilla" : "");
  }

  function render() {
    var v = document.getElementById("vista");
    var t = est.tab;
    v.innerHTML = t === "pedir" ? vistaPedir() : t === "recibir" ? vistaRecibir() : t === "resumen" ? vistaResumen() : t === "datos" ? vistaDatos() : vistaComprar();
    document.querySelectorAll("#pestanas button").forEach(function (b) { b.classList.toggle("activa", b.dataset.tab === t); });
    pintarRed();
  }

  function irA(tab) {
    est.tab = tab;
    localStorage.setItem(CLAVE + ".tab", tab);
    render();
    window.scrollTo(0, 0);
  }

  // ---------- Acciones ----------

  var acciones = {
    "mas": function (el) { var b = borrador(), c = itemPorId(el.dataset.id); ponerBase(b, c.id, redondear(baseDe(b, c.id) + pasoDe(c), 3)); guardar(); render(); },
    "menos": function (el) { var b = borrador(), c = itemPorId(el.dataset.id); ponerBase(b, c.id, Math.max(0, redondear(baseDe(b, c.id) - pasoDe(c), 3))); guardar(); render(); },
    "agregar-extra": function () {
      var n = document.getElementById("extra-nombre").value.trim();
      if (!n) return avisar("Escribe el producto");
      var leido = Parser.leerLinea(n) || {};
      // si escribió "yerba 1kg" en el nombre y dejó la cantidad vacía, se usa lo que escribió
      var qEscrita = num(document.getElementById("extra-cant").value);
      var q = qEscrita || leido.cantidad || 1;
      var u = qEscrita || !leido.unidad ? document.getElementById("extra-uni").value : leido.unidad;
      borrador().extras.push({ nombre: leido.nombre || n, unidad: u, cantidad: q });
      guardar(); render();
    },
    "quitar-previa": function (el) { var b = borrador(); delete b.cant[el.dataset.id]; delete b.piezas[el.dataset.id]; delete b.tamano[el.dataset.id]; delete b.kgPz[el.dataset.id]; guardar(); render(); },
    "sumar-menu": function () {
      var b = borrador(), m = menuElegido(), personas = num(est.menuPersonas || b.personas);
      if (!m || !(personas > 0)) return avisar("Pon cuántas personas");
      var n = 0;
      sugerencia(m, personas).forEach(function (x) {
        if (!x.c) return;
        ponerBase(b, x.c.id, redondear(baseDe(b, x.c.id) + x.cantidad, 3)); n++;
      });
      if (!b.personas) b.personas = String(personas);
      b.nota = (b.nota ? b.nota + ". " : "") + "Menú: " + m.nombre + " (" + personas + " personas)";
      guardar(); est.menuAbierto = false; render();
      avisar(n + " productos sumados al pedido");
    },
    "agregar-menu": function () { db.menus = db.menus || []; db.menus.push({ id: uid(), nombre: "Nuevo plato", ingredientes: [] }); guardar(); render(); },
    "borrar-menu": function (el) { if (!confirm("¿Borrar este menú?")) return; db.menus.splice(Number(el.dataset.m), 1); guardar(); render(); },
    "agregar-ing": function (el) { db.menus[Number(el.dataset.m)].ingredientes.push({ item: (db.catalogo[0] || {}).nombre || "", gramos: 0 }); guardar(); render(); },
    "quitar-ing": function (el) { db.menus[Number(el.dataset.m)].ingredientes.splice(Number(el.dataset.j), 1); guardar(); render(); },
    "menus-originales": function () { if (!confirm("¿Volver a los menús de la planilla? Se pierden los cambios hechos aquí.")) return; db.menus = copiaMenus(); guardar(); render(); },
    "ver-previa": function () { var p = document.getElementById("previa"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); },
    "quitar-extra": function (el) { borrador().extras.splice(Number(el.dataset.i), 1); guardar(); render(); },
    "enviar-wpp": function () {
      var t = textoPedido(borrador());
      var tel = (db.config.whatsapp || "").replace(/\D/g, "");
      location.href = "whatsapp://send?" + (tel ? "phone=" + tel + "&" : "") + "text=" + encodeURIComponent(t);
    },
    "mail-reporte": function (el) {
      var dia = el.dataset.dia, para = (db.config.mail || "").replace(/\s+/g, "");
      location.href = "mailto:" + encodeURIComponent(para).replace(/%40/g, "@").replace(/%2C/g, ",") +
        "?subject=" + encodeURIComponent("Gastos misión " + fechaAR(dia)) + "&body=" + encodeURIComponent(reporteDia(dia));
    },
    "copiar-reporte": function (el) { copiar(reporteDia(el.dataset.dia)); },
    "checklist-wpp": function (el) {
      var p = db.pedidos.find(function (x) { return x.id === el.dataset.id; });
      if (p) location.href = "whatsapp://send?text=" + encodeURIComponent(checklistEntrega(p));
    },
    "checklist-copiar": function (el) {
      var p = db.pedidos.find(function (x) { return x.id === el.dataset.id; });
      if (p) copiar(checklistEntrega(p));
    },
    "enviar-sheet": function () { enviarSheet(true); },
    "probar-sheet": function () { probarSheet(); },
    "compartir-pedido": function () { navigator.share({ text: textoPedido(borrador()) }).catch(function () {}); },
    "copiar-pedido": function () { copiar(textoPedido(borrador())); },
    "vaciar-pedido": function () {
      if (!confirm("¿Vaciar el pedido?")) return;
      var b = borrador(); b.cant = {}; b.extras = []; b.nota = ""; b.fecha = manana(); guardar(); render();
    },

    "pegar": function () {
      navigator.clipboard.readText().then(function (t) { est.textoRecibir = t; acciones.leer(); }, function () { avisar("Pégalo a mano en el recuadro"); });
    },
    "leer": function () {
      var ta = document.getElementById("texto-recibir");
      if (ta) est.textoRecibir = ta.value;
      if (!est.textoRecibir.trim()) return avisar("Pega el pedido primero");
      var r = Parser.leerPedido(est.textoRecibir, db.catalogo, db.destinos, { tamanos: db.config.tamanos });
      // una marca de un producto agrupado (Repelente OFF) entra como el producto general (Repelente de mosquitos)
      r.items.forEach(function (it) {
        var ci = it.itemId && itemPorId(it.itemId);
        var g = ci && ci.grupo && itemPorNombre(ci.grupo);
        if (g) { it.itemId = g.id; it.nombreCatalogo = g.nombre; it.marca = ci.marca || ""; }
      });
      if (!r.fecha) r.fecha = manana();
      if (!r.items.length) return avisar("No encontré productos en el texto");
      est.recibir = r; render();
    },
    "quitar-ri": function (el) { est.recibir.items.splice(Number(el.dataset.i), 1); render(); },
    "descartar": function () { est.recibir = null; est.textoRecibir = ""; render(); },
    "guardar-pedido": function () {
      var r = est.recibir;
      if (!r.paraje) return avisar("Elige el paraje");
      var items = r.items.map(function (it) {
        var c = it.itemId && itemPorId(it.itemId);
        if (!c) {
          c = itemPorNombre(it.nombre);
          if (!c) { c = { id: uid(), nombre: it.nombre, unidad: it.unidad, categoria: "Otros", precioRef: 0 }; db.catalogo.push(c); }
        }
        var r2 = { id: uid(), itemId: c.id, nombre: c.nombre, unidad: it.unidad || c.unidad, cantidad: num(it.cantidad) };
        if (it.piezas) { r2.piezas = it.piezas; if (it.tamano) r2.tamano = it.tamano; if (it.base > 0) r2.base = it.base; }
        if (it.marca) r2.marca = it.marca;
        return r2;
      });
      db.pedidos.push({ id: uid(), paraje: r.paraje, fecha: r.fecha, responsable: r.responsable, personas: num(r.personas) || null, nota: r.nota, items: items, texto: est.textoRecibir, creado: Date.now() });
      guardar();
      est.recibir = null; est.textoRecibir = "";
      avisar("Pedido guardado. Ya aparece en Comprar.");
      render();
    },
    "abrir": function (el) { est.abierto[el.dataset.id] = !est.abierto[el.dataset.id]; render(); },
    "borrar-pedido": function (el) {
      if (!confirm("¿Borrar este pedido? Las compras ya cargadas quedan.")) return;
      db.pedidos = db.pedidos.filter(function (p) { return p.id !== el.dataset.id; }); guardar(); render();
    },

    "compra-suelta": function () { est.form = nuevaCompra(); render(); },
    "cargar-item": function (el) {
      var p = db.pedidos.find(function (x) { return x.id === el.dataset.p; });
      var it = p.items.find(function (x) { return x.id === el.dataset.it; });
      var ya = compradoDe(p.id, it.id).cantidad;
      var falta = Math.max(0, redondear(it.cantidad - ya, 3));
      est.form = nuevaCompra({ destino: p.paraje, item: it.nombre, unidad: it.unidad, cantidad: falta ? decimalComa(falta) : "", pedidoId: p.id, pedidoItemId: it.id });
      render(); window.scrollTo(0, 0);
    },
    "guardar-compra": function () { if (guardarCompra()) { est.form = null; render(); } },
    "guardar-otra": function () {
      var c = guardarCompra();
      if (!c) return;
      est.form = nuevaCompra({ fecha: c.fecha, destino: c.destino, tienda: c.tienda, origen: c.origen, ticket: c.ticket, pagadoPor: c.pagadoPor });
      render(); window.scrollTo(0, 0);
    },
    "cancelar-compra": function () { est.form = null; render(); },
    "editar-compra": function (el) {
      var c = db.compras.find(function (x) { return x.id === el.dataset.id; });
      est.form = Object.assign({}, c, { cantidad: String(c.cantidad), pUnit: String(c.pUnit), costo: String(c.costo), nueva: false });
      render(); window.scrollTo(0, 0);
    },
    "borrar-compra": function () {
      if (!confirm("¿Borrar esta compra?")) return;
      var s = sincro();
      if (s.enviadas[est.form.id]) { s.borradas.push(est.form.id); delete s.enviadas[est.form.id]; }
      db.compras = db.compras.filter(function (x) { return x.id !== est.form.id; }); est.form = null; guardar(); render();
    },

    "copiar-sheets": function () {
      if (!db.compras.length) return avisar("No hay compras cargadas");
      copiar(filasCompras().map(function (f) { return f.map(function (v) { return String(v == null ? "" : v).replace(/[\t\n]/g, " "); }).join("\t"); }).join("\n"));
    },
    "csv-compras": function () { descargar("compras-" + hoy() + ".csv", csv([CABECERA_COMPRAS].concat(filasCompras())), "text/csv;charset=utf-8"); },
    "csv-pedidos": function () {
      var filas = [["Para el día", "Paraje", "Responsable", "Personas", "Producto", "Unidad", "Cantidad pedida", "Cantidad comprada", "Gasto"]];
      db.pedidos.slice().sort(function (a, b) { return a.fecha.localeCompare(b.fecha); }).forEach(function (p) {
        p.items.forEach(function (it) {
          var c = compradoDe(p.id, it.id);
          filas.push([fechaAR(p.fecha), destino(p.paraje).nombre, p.responsable || "", p.personas || "", it.nombre, it.unidad, decimalComa(it.cantidad), decimalComa(c.cantidad), decimalComa(c.costo)]);
        });
      });
      descargar("pedidos-" + hoy() + ".csv", csv(filas), "text/csv;charset=utf-8");
    },
    "compartir-respaldo": function () {
      var nombre = "respaldo-" + (db.config.nombre || "celular") + "-" + hoy() + ".json";
      var archivo = new File([respaldo()], nombre, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [archivo] })) navigator.share({ files: [archivo], title: nombre }).catch(function () {});
      else acciones["bajar-respaldo"]();
    },
    "bajar-respaldo": function () { descargar("respaldo-" + (db.config.nombre || "celular") + "-" + hoy() + ".json", respaldo(), "application/json"); },

    "agregar-cat": function () { db.catalogo.push({ id: uid(), nombre: "Nuevo producto", unidad: "u.", categoria: "Otros", precioRef: 0 }); guardar(); render(); },
    "borrar-cat": function (el) { db.catalogo = db.catalogo.filter(function (c) { return c.id !== el.dataset.id; }); guardar(); render(); },
    "agregar-tienda": function () { db.tiendas.push({ nombre: "Nueva tienda", origen: "Añatuya" }); guardar(); render(); },
    "borrar-tienda": function (el) { db.tiendas.splice(Number(el.dataset.i), 1); guardar(); render(); },
    "agregar-destino": function () { db.destinos.push({ codigo: "X", nombre: "Nuevo paraje", paraje: true }); guardar(); render(); },
    "borrar-todo": function () {
      if (!confirm("¿Borrar TODOS los datos de este celular?")) return;
      if (!confirm("Última confirmación: no se puede deshacer.")) return;
      localStorage.removeItem(CLAVE); db = inicial(); guardar(); est.form = null; est.recibir = null; render();
    },
  };

  // ---------- Eventos ----------

  document.getElementById("pestanas").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-tab]");
    if (b) irA(b.dataset.tab);
  });

  var vista = document.getElementById("vista");

  vista.addEventListener("click", function (e) {
    var el = e.target.closest("[data-acc]");
    if (el && acciones[el.dataset.acc]) { e.preventDefault(); acciones[el.dataset.acc](el); }
  });

  // Mientras se escribe se guarda sin redibujar, para no perder el teclado.
  vista.addEventListener("input", function (e) {
    var el = e.target, d = el.dataset;
    if (d.b) { borrador()[d.b] = el.value; guardar(); actualizarPrevia(); }
    else if (d.pz) {
      var bz = borrador(), cz = itemPorId(d.pz), np = num(el.value);
      ponerPiezas(bz, cz, np);
      guardar();
      var kg = vista.querySelector('[data-cant="' + d.pz + '"]'); if (kg) { var kb = baseDe(bz, d.pz); kg.value = kb ? cant(kb) : ""; }
      var filaz = el.closest(".item"); if (filaz) filaz.classList.toggle("con-cantidad", bz.cant[d.pz] > 0);
      actualizarPrevia();
    }
    else if (d.menuPersonas !== undefined) { est.menuPersonas = el.value; }
    else if (d.menuNombre !== undefined) { db.menus[Number(d.m)].nombre = el.value; guardar(); }
    else if (d.ing === "gramos") { db.menus[Number(d.m)].ingredientes[Number(d.j)].gramos = num(el.value); guardar(); }
    else if (d.cant) {
      var b = borrador(); ponerBase(b, d.cant, num(el.value) || 0); guardar();
      var fila = el.closest(".item"); if (fila) fila.classList.toggle("con-cantidad", b.cant[d.cant] > 0);
      actualizarPrevia();
    }
    else if (d.accionInput === "buscar") { est.buscar = el.value; render(); var s = vista.querySelector("[data-accion-input=buscar]"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
    else if (d.r) { est.recibir[d.r] = el.value; }
    else if (d.ri) { est.recibir.items[Number(d.i)][d.ri] = el.value; }
    else if (d.f && est.form) {
      if (d.f === "tiendaSel") return;
      est.form[d.f] = el.value;
      if (d.f === "costo" || d.f === "pUnit" || d.f === "cantidad") {
        recalcular(d.f);
        var otro = vista.querySelector('[data-f="' + (d.f === "costo" ? "pUnit" : "costo") + '"]');
        if (otro) otro.value = est.form[d.f === "costo" ? "pUnit" : "costo"];
      }
    }
    else if (d.config) { db.config[d.config] = el.value.trim(); guardar(); }
    else if (d.cat) {
      var c = itemPorId(d.id);
      c[d.cat] = ["litros", "pesoPieza", "gramos"].indexOf(d.cat) >= 0 ? (num(el.value) || undefined) : el.value;
      guardar();
    }
    else if (d.tienda) { db.tiendas[Number(d.i)][d.tienda] = el.value; guardar(); }
    else if (d.dest && d.dest !== "paraje") { db.destinos[Number(d.i)][d.dest] = el.value; guardar(); }
  });

  vista.addEventListener("change", function (e) {
    var el = e.target, d = el.dataset;
    if (d.b === "paraje" || d.b === "fecha") { borrador()[d.b] = el.value; guardar(); actualizarPrevia(); }
    else if (d.cant || d.pz) { render(); }
    else if (d.menuSel !== undefined) { est.menu = el.value; est.menuAbierto = true; render(); }
    else if (d.menuPersonas !== undefined) { est.menuPersonas = el.value; est.menuAbierto = true; render(); }
    else if (d.ing === "item") { db.menus[Number(d.m)].ingredientes[Number(d.j)].item = el.value; guardar(); }
    else if (d.ri === "itemId") {
      var it = est.recibir.items[Number(d.i)], c = itemPorId(el.value);
      it.itemId = el.value; if (c) { it.unidad = c.unidad; it.revisar = false; } render();
    }
    else if (d.tz) {
      var bt = borrador(), ct = itemPorId(d.tz);
      if (el.value) bt.tamano[d.tz] = el.value; else delete bt.tamano[d.tz];
      if (bt.piezas[d.tz] > 0) ponerPiezas(bt, ct, bt.piezas[d.tz]);
      guardar(); render();
    }
    else if (d.tam) { db.config.tamanos = db.config.tamanos || {}; db.config.tamanos[d.tam] = num(el.value) / 100 || undefined; guardar(); }
    else if (d.f === "item") {
      var cat = itemPorNombre(el.value);
      if (cat) est.form.unidad = cat.unidad;
      render();
    }
    else if (d.f === "tiendaSel") {
      if (el.value === "__otra") { est.form.tienda = ""; est.form.tiendaOtra = true; est.form.origen = ""; }
      else {
        var t = db.tiendas.find(function (x) { return x.nombre === el.value; });
        est.form.tienda = el.value; est.form.tiendaOtra = false; est.form.origen = t ? t.origen : "";
      }
      render();
    }
    else if (d.f === "fecha" || d.f === "marca") { if (d.f === "marca") est.form.marca = el.value; render(); }
    else if (d.dest === "paraje") { db.destinos[Number(d.i)].paraje = el.checked; guardar(); }
    else if (d.accionChange === "filtro-item") { est.filtroItem = el.value; render(); }
    else if (el.id === "archivo-respaldo" && el.files[0]) {
      el.files[0].text().then(function (t) {
        try {
          var n = combinar(JSON.parse(t));
          avisar("Listo: " + (n.compras || 0) + " compras y " + (n.pedidos || 0) + " pedidos nuevos");
          render();
        } catch (err) { avisar("Ese archivo no es un respaldo de la app"); }
      });
    }
  });

  window.addEventListener("online", function () { render(); enviarSheet(false); });
  setInterval(function () { if (cuantosPendientes()) enviarSheet(false); }, 60000);
  window.addEventListener("offline", render);

  // Guarda la app en el celular para que abra sin señal
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  render();
  setTimeout(function () { enviarSheet(false); }, 1500);
})();
