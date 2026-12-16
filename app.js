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
      config: { nombre: "", whatsapp: "" },
      catalogo: CATALOGO_INICIAL.map(function (c) { return Object.assign({ id: uid() }, c); }),
      tiendas: TIENDAS_INICIALES.map(function (t) { return Object.assign({}, t); }),
      destinos: DESTINOS_INICIALES.map(function (d) { return Object.assign({}, d); }),
      pedidos: [],
      compras: [],
      borrador: null,
    };
  }

  function cargar() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE));
      if (d && d.version) return d;
    } catch (e) { /* datos dañados: se empieza de cero */ }
    return inicial();
  }

  var db = cargar();

  function guardar() {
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
    return db.catalogo.find(function (c) { return Parser.normalizar(c.nombre) === k; });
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
    return db.borrador;
  }

  // ---------- Pestaña Pedir (la usa el responsable de cada paraje) ----------

  function textoPedido(b) {
    var lineas = ["*PEDIDO MISIÓN*", "Paraje: " + destino(b.paraje).nombre, "Para: " + fechaAR(b.fecha)];
    if (b.responsable) lineas.push("Responsable: " + b.responsable);
    if (b.personas) lineas.push("Personas: " + b.personas);
    lineas.push("---");
    lineasPedido(b).forEach(function (x) { lineas.push(cant(x.cantidad) + " | " + x.unidad + " | " + x.nombre); });
    lineas.push("---");
    if (b.nota) lineas.push("Nota: " + b.nota);
    return lineas.join("\n");
  }

  // Lo que va pidiendo, en el orden del mensaje: [{cantidad, unidad, nombre, id?, extra?}]
  function lineasPedido(b) {
    var l = [];
    db.catalogo.forEach(function (c) {
      var n = b.cant[c.id];
      if (n > 0) l.push({ cantidad: n, unidad: c.unidad, nombre: c.nombre, id: c.id });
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
      if (c.categoria === "Logística") return;
      if (filtro && Parser.normalizar(c.nombre).indexOf(filtro) < 0) return;
      (porCat[c.categoria || "Otros"] = porCat[c.categoria || "Otros"] || []).push(c);
    });

    var h = '<h2>Pedido del paraje</h2><p class="ayuda">Marca lo que necesitan y toca Enviar. Funciona sin señal: el mensaje sale por WhatsApp cuando haya.</p>';
    h += '<div class="tarjeta"><div class="fila">' +
      '<div><label>Paraje</label><select data-b="paraje">' + opciones(parajes(), b.paraje, "codigo", "nombre") + "</select></div>" +
      '<div><label>Para el día</label><input type="date" data-b="fecha" value="' + esc(b.fecha) + '"></div></div>' +
      '<div class="fila"><div><label>Responsable</label><input data-b="responsable" value="' + esc(b.responsable) + '" placeholder="Tu nombre"></div>' +
      '<div><label>Personas en el paraje</label><input type="number" inputmode="numeric" data-b="personas" value="' + esc(b.personas) + '"></div></div></div>';

    h += '<input class="buscar" type="search" placeholder="Buscar producto" data-accion-input="buscar" value="' + esc(est.buscar) + '">';
    h += '<div class="tarjeta">';
    Object.keys(porCat).forEach(function (cat) {
      h += "<h3>" + esc(cat) + "</h3>";
      porCat[cat].forEach(function (c) {
        var n = b.cant[c.id] || 0;
        h += '<div class="item' + (n > 0 ? " con-cantidad" : "") + '"><div class="nombre">' + esc(c.nombre) + "<small>" + esc(c.unidad) + "</small></div>" +
          '<div class="paso"><button data-acc="menos" data-id="' + c.id + '">−</button>' +
          '<input inputmode="decimal" data-cant="' + c.id + '" value="' + (n ? cant(n) : "") + '" placeholder="0">' +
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
        h += '<div class="item' + (it.revisar ? " revisar" : "") + '" style="flex-wrap:wrap">' +
          '<input style="width:70px" inputmode="decimal" data-ri="cantidad" data-i="' + i + '" value="' + esc(cant(it.cantidad)) + '">' +
          '<select style="width:70px" data-ri="unidad" data-i="' + i + '">' + opciones(UNIDADES, it.unidad) + "</select>" +
          '<select style="flex:1;min-width:160px" data-ri="itemId" data-i="' + i + '"><option value="">Nuevo: ' + esc(it.nombre) + "</option>" + opciones(db.catalogo, it.itemId, "id", "nombre") + "</select>" +
          '<button class="btn chico peligro" data-acc="quitar-ri" data-i="' + i + '">×</button>' +
          (it.texto ? '<small style="width:100%;color:#5f6b67">' + esc(it.texto) + "</small>" : "") + "</div>";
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
          h += '<div class="item' + (c.cantidad > 0 ? " hecho" : "") + '"><div class="nombre">' + esc(cant(it.cantidad) + " " + it.unidad + " " + it.nombre) +
            (c.cantidad > 0 ? "<small>comprado " + cant(c.cantidad) + " · " + plata(c.costo) + "</small>" : "") + "</div></div>";
        });
        if (p.nota) h += '<p class="ayuda">Nota: ' + esc(p.nota) + "</p>";
        h += '<button class="btn chico peligro" data-acc="borrar-pedido" data-id="' + p.id + '">Borrar pedido</button>';
      }
      h += "</div>";
    });
    return h;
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

  function ultimoPrecio(nombre) {
    var k = Parser.normalizar(nombre), ult = null;
    db.compras.forEach(function (c) { if (Parser.normalizar(c.item) === k && c.pUnit > 0 && (!ult || c.creado > ult.creado)) ult = c; });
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
    var ref = f.item ? ultimoPrecio(f.item) : 0;
    var tiendaConocida = db.tiendas.some(function (t) { return t.nombre === f.tienda; });
    return '<div class="tarjeta" id="formulario"><h3>' + (f.nueva ? "Cargar compra" : "Editar compra") + "</h3><div class=\"fila\">" +
      '<div><label>Fecha de compra</label><input type="date" data-f="fecha" value="' + esc(f.fecha) + '"></div>' +
      '<div><label>Destino</label><select data-f="destino">' + opciones(db.destinos, f.destino, "codigo", "nombre") + "</select></div></div>" +
      '<label>Producto</label><input data-f="item" list="lista-catalogo" value="' + esc(f.item) + '" placeholder="Escribe o elige">' +
      '<datalist id="lista-catalogo">' + db.catalogo.map(function (c) { return '<option value="' + esc(c.nombre) + '">'; }).join("") + "</datalist>" +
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
      h += '<div class="tarjeta"><b>' + esc(destino(p.paraje).nombre) + "</b> · para el " + fechaCorta(p.fecha) + (p.personas ? " · " + p.personas + " personas" : "");
      p.items.forEach(function (it) {
        var c = compradoDe(p.id, it.id);
        h += '<div class="item' + (c.cantidad > 0 ? " hecho" : "") + '"><div class="nombre">' + esc(cant(it.cantidad) + " " + it.unidad + " " + it.nombre) +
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
        h += '<div class="item"><div class="nombre">' + esc(cant(c.cantidad) + " " + c.unidad + " " + c.item) +
          "<small>" + esc(destino(c.destino).nombre + " · " + (c.tienda || "sin tienda") + (c.pagadoPor ? " · pagó " + c.pagadoPor : "")) + "</small></div>" +
          "<b>" + plata(c.costo) + '</b><button class="btn chico sec" data-acc="editar-compra" data-id="' + c.id + '">Editar</button></div>';
      });
      h += "</div>";
    }
    return h;
  }

  function recalcular(campo) {
    var f = est.form, q = num(f.cantidad);
    if (campo === "costo" && q > 0 && f.costo !== "") f.pUnit = String(redondear(num(f.costo) / q, 2));
    else if ((campo === "pUnit" || campo === "cantidad") && f.pUnit !== "") f.costo = String(redondear(num(f.pUnit) * q, 2));
  }

  function guardarCompra() {
    var f = est.form;
    var q = num(f.cantidad);
    if (!f.item.trim()) return avisar("Falta el producto");
    if (!(q > 0)) return avisar("Falta la cantidad");
    var c = {
      id: f.id, fecha: f.fecha, destino: f.destino, item: f.item.trim(), unidad: f.unidad,
      cantidad: q, pUnit: redondear(num(f.pUnit), 2), costo: redondear(f.costo !== "" ? num(f.costo) : num(f.pUnit) * q, 2),
      obs: f.obs.trim(), tienda: f.tienda.trim(), origen: f.origen.trim(), link: f.link || "",
      ticket: f.ticket.trim(), pagadoPor: f.pagadoPor.trim(), pedidoId: f.pedidoId, pedidoItemId: f.pedidoItemId,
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
      var k = c.item + "|" + c.unidad;
      items[k] = items[k] || { item: c.item, unidad: c.unidad, cantidad: 0, costo: 0 };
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
      '<p class="ayuda">Si lo dejas vacío, WhatsApp te deja elegir el contacto al enviar.</p></div>';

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
        '<button class="btn chico peligro" data-acc="borrar-cat" data-id="' + c.id + '">×</button></div>';
    });
    h += '<button class="btn sec" data-acc="agregar-cat">Agregar producto</button><p class="ayuda">"Litros" solo para el agua: así se suman los litros que consume cada paraje.</p></details>';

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
    h += '<p class="ayuda">Versión 1 · Los datos quedan solo en este celular hasta que los exportes.</p>';
    return h;
  }

  function filasCompras() {
    var orden = db.compras.slice().sort(function (a, b) { return a.fecha.localeCompare(b.fecha) || a.creado - b.creado; });
    return orden.map(function (c, i) {
      var p = c.pedidoId && db.pedidos.find(function (x) { return x.id === c.pedidoId; });
      return [i + 1, fechaAR(c.fecha), c.destino, c.item, c.unidad, decimalComa(c.pUnit), decimalComa(c.cantidad), decimalComa(c.costo),
        c.obs, c.tienda, c.origen, c.link, c.pagadoPor, c.ticket, p ? fechaAR(p.fecha) : ""];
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

  function render() {
    var v = document.getElementById("vista");
    var t = est.tab;
    v.innerHTML = t === "pedir" ? vistaPedir() : t === "recibir" ? vistaRecibir() : t === "resumen" ? vistaResumen() : t === "datos" ? vistaDatos() : vistaComprar();
    document.querySelectorAll("#pestanas button").forEach(function (b) { b.classList.toggle("activa", b.dataset.tab === t); });
    var red = document.getElementById("estado-red");
    red.textContent = navigator.onLine ? "Con señal" : "Sin señal · se guarda igual";
  }

  function irA(tab) {
    est.tab = tab;
    localStorage.setItem(CLAVE + ".tab", tab);
    render();
    window.scrollTo(0, 0);
  }

  // ---------- Acciones ----------

  var acciones = {
    "mas": function (el) { var b = borrador(), c = itemPorId(el.dataset.id); b.cant[c.id] = redondear((b.cant[c.id] || 0) + pasoDe(c), 3); guardar(); render(); },
    "menos": function (el) { var b = borrador(), c = itemPorId(el.dataset.id); b.cant[c.id] = Math.max(0, redondear((b.cant[c.id] || 0) - pasoDe(c), 3)); guardar(); render(); },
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
    "quitar-previa": function (el) { delete borrador().cant[el.dataset.id]; guardar(); render(); },
    "ver-previa": function () { var p = document.getElementById("previa"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); },
    "quitar-extra": function (el) { borrador().extras.splice(Number(el.dataset.i), 1); guardar(); render(); },
    "enviar-wpp": function () {
      var t = textoPedido(borrador());
      var tel = (db.config.whatsapp || "").replace(/\D/g, "");
      location.href = "whatsapp://send?" + (tel ? "phone=" + tel + "&" : "") + "text=" + encodeURIComponent(t);
    },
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
      var r = Parser.leerPedido(est.textoRecibir, db.catalogo, db.destinos);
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
        return { id: uid(), itemId: c.id, nombre: c.nombre, unidad: it.unidad || c.unidad, cantidad: num(it.cantidad) };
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
      est.form = nuevaCompra({ destino: p.paraje, item: it.nombre, unidad: it.unidad, cantidad: falta ? String(falta) : "", pedidoId: p.id, pedidoItemId: it.id });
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
    else if (d.cant) {
      var b = borrador(); b.cant[d.cant] = num(el.value); guardar();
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
      c[d.cat] = d.cat === "litros" ? (num(el.value) || undefined) : el.value;
      guardar();
    }
    else if (d.tienda) { db.tiendas[Number(d.i)][d.tienda] = el.value; guardar(); }
    else if (d.dest && d.dest !== "paraje") { db.destinos[Number(d.i)][d.dest] = el.value; guardar(); }
  });

  vista.addEventListener("change", function (e) {
    var el = e.target, d = el.dataset;
    if (d.b === "paraje" || d.b === "fecha") { borrador()[d.b] = el.value; guardar(); actualizarPrevia(); }
    else if (d.cant) { render(); }
    else if (d.ri === "itemId") {
      var it = est.recibir.items[Number(d.i)], c = itemPorId(el.value);
      it.itemId = el.value; if (c) { it.unidad = c.unidad; it.revisar = false; } render();
    }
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
    else if (d.f === "fecha") { render(); }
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

  window.addEventListener("online", render);
  window.addEventListener("offline", render);

  // Guarda la app en el celular para que abra sin señal
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  render();
})();
