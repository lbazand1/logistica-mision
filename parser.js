// Lee un pedido escrito en WhatsApp y lo convierte en una lista ordenada.
// Entiende el formato que arma la app ("3 | u. | Fideos 500g") y también
// listas escritas a mano: "3 kg de cebolla", "fideos x4", "- 2 paquetes de arroz", "media docena de huevos".

(function (raiz) {
  var NUMEROS = {
    un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7,
    ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20,
    medio: 0.5, media: 0.5, cuarto: 0.25,
  };

  // palabra escrita -> [unidad normalizada, factor]
  var UNIDADES = {
    kg: ["kg", 1], kgs: ["kg", 1], k: ["kg", 1], kilo: ["kg", 1], kilos: ["kg", 1],
    g: ["kg", 0.001], gr: ["kg", 0.001], grs: ["kg", 0.001], gramo: ["kg", 0.001], gramos: ["kg", 0.001],
    l: ["L", 1], lt: ["L", 1], lts: ["L", 1], litro: ["L", 1], litros: ["L", 1],
    u: ["u.", 1], un: ["u.", 1], und: ["u.", 1], unid: ["u.", 1], unidad: ["u.", 1], unidades: ["u.", 1],
    paq: ["u.", 1], paquete: ["u.", 1], paquetes: ["u.", 1], caja: ["u.", 1], cajas: ["u.", 1],
    lata: ["u.", 1], latas: ["u.", 1], bolsa: ["u.", 1], bolsas: ["u.", 1], botella: ["u.", 1], botellas: ["u.", 1],
    bidon: ["u.", 1], bidones: ["u.", 1], maple: ["u.", 1], maples: ["u.", 1], planta: ["u.", 1], plantas: ["u.", 1],
    tira: ["u.", 1], tiras: ["u.", 1], docena: ["u.", 12], docenas: ["u.", 12],
  };

  // Tamaño de una pieza: "3 papas pequeñas", "2 cebollas grandes". Factor sobre el peso promedio (se cambia en la app).
  var FACTORES_TAMANO = { chica: 0.6, mediana: 1, grande: 1.5 };
  function tamanoDe(palabra) {
    var p = normalizar(palabra);
    if (/^(pequen[oa]s?|chic[oa]s?|chiquit[oa]s?)$/.test(p)) return "chica";
    if (/^median[oa]s?$/.test(p)) return "mediana";
    if (/^(grandes?|grandot[oa]s?)$/.test(p)) return "grande";
    return "";
  }
  // Saca la palabra de tamaño del nombre: "papas pequeñas" -> { nombre: "papas", tamano: "chica" }
  function sacarTamano(nombre) {
    var tam = "", resto = String(nombre).split(/\s+/).filter(function (w) {
      var t = tamanoDe(w);
      if (t && !tam) { tam = t; return false; }
      return true;
    });
    return { nombre: resto.join(" ").trim() || nombre, tamano: tam };
  }

  var VACIAS = ["de", "del", "la", "el", "los", "las", "y", "con", "para", "por", "en", "a"];

  function sinTildes(t) {
    return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function normalizar(t) {
    return sinTildes(t).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  }

  // "fideos" y "fideo" cuentan como la misma palabra
  function raizPalabra(p) {
    if (p.length > 4 && /es$/.test(p)) return p.slice(0, -2);
    if (p.length > 3 && /s$/.test(p)) return p.slice(0, -1);
    return p;
  }

  function palabras(t) {
    return normalizar(t).split(" ").filter(function (p) { return p && VACIAS.indexOf(p) < 0; }).map(raizPalabra);
  }

  function aNumero(t) {
    if (t == null) return null;
    var s = String(t).trim().toLowerCase();
    if (NUMEROS[sinTildes(s)] != null) return NUMEROS[sinTildes(s)];
    var frac = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (frac) return Number(frac[1]) / Number(frac[2]);
    s = s.replace(",", ".");
    var n = Number(s);
    return isFinite(n) ? n : null;
  }

  var NUM = "(\\d+(?:[.,]\\d+)?|\\d+\\s*/\\s*\\d+|un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|medio|media|cuarto)";
  var UNI = "(kgs?|k|kilos?|grs?|g|gramos?|lts?|l|litros?|u|und|unid|unidad(?:es)?|paq|paquetes?|cajas?|latas?|bolsas?|botellas?|bid[oó]n(?:es)?|maples?|plantas?|tiras?|docenas?)";

  // Separa cantidad, unidad y nombre de una línea suelta.
  function leerLinea(linea) {
    var limpia = linea.replace(/^\s*(?:[-*•·>]+|\d+\s*[.)-](?=\s))\s*/, "").trim();
    if (!limpia) return null;

    // Formato de la app: "3 | u. | Fideos 500g"
    var partes = limpia.split("|").map(function (p) { return p.trim(); });
    if (partes.length >= 3 && aNumero(partes[0]) != null) {
      return { cantidad: aNumero(partes[0]), unidad: partes[1] || "u.", nombre: partes.slice(2).join(" | "), exacto: true };
    }

    var m;
    // cantidad al principio: "3 kg de cebolla", "3kg cebolla", "2 fideos", "media docena de huevos"
    m = limpia.match(new RegExp("^" + NUM + "\\s*(?:" + UNI + "\\b\\.?)?\\s*(?:de\\s+)?(.+)$", "i"));
    if (m && aNumero(m[1]) != null) {
      return armar(aNumero(m[1]), m[2], m[3]);
    }
    // cantidad al final: "cebolla 3kg", "fideos x4", "fideos x 4 paquetes", "arroz (2)"
    m = limpia.match(new RegExp("^(.+?)\\s*[:=-]?\\s*(?:x|por)?\\s*\\(?" + NUM + "\\s*(?:" + UNI + "\\b\\.?)?\\)?$", "i"));
    if (m && aNumero(m[2]) != null) {
      return armar(aNumero(m[2]), m[3], m[1]);
    }
    // sin cantidad: queda en 1 y se marca para revisar
    return { cantidad: 1, unidad: "", nombre: limpia, revisar: true };
  }

  function armar(cantidad, unidadTexto, nombre) {
    var unidad = "";
    if (unidadTexto) {
      var u = UNIDADES[sinTildes(unidadTexto).toLowerCase()];
      if (u) { unidad = u[0]; cantidad = cantidad * u[1]; }
    }
    nombre = String(nombre).replace(/^de\s+/i, "").replace(/[.;,]+$/, "").trim();
    var r = { cantidad: Math.round(cantidad * 1000) / 1000, unidad: unidad, nombre: nombre };
    // "media docena de huevos" queda en 6 u., pero conviene que alguien lo mire
    if (/docena/i.test(unidadTexto || "")) r.revisar = true;
    return r;
  }

  // Busca el ítem del catálogo que mejor se parece. Devuelve null si ninguno se parece lo suficiente.
  function buscarEnCatalogo(nombre, catalogo) {
    var buscadas = palabras(nombre);
    if (!buscadas.length) return null;
    var mejor = null, mejorPuntaje = 0;
    catalogo.forEach(function (item) {
      // también por los nombres viejos (alias), así un pedido escrito con el nombre anterior se reconoce
      [item.nombre].concat(item.alias || []).forEach(function (nom) { probar(item, nom); });
    });
    function probar(item, nom) {
      if (mejorPuntaje >= 99) return;
      if (normalizar(nom) === normalizar(nombre)) { mejor = item; mejorPuntaje = 99; return; }
      var delItem = palabras(nom);
      var coinciden = buscadas.filter(function (p) {
        return delItem.some(function (q) { return q === p || (p.length >= 4 && q.indexOf(p) === 0) || (q.length >= 4 && p.indexOf(q) === 0); });
      }).length;
      if (!coinciden) return;
      // premia que coincidan las palabras escritas y penaliza ítems con muchas palabras de más
      var puntaje = coinciden / buscadas.length + coinciden / (delItem.length + 1) * 0.5;
      if (puntaje > mejorPuntaje) { mejorPuntaje = puntaje; mejor = item; }
    }
    return mejorPuntaje >= 0.6 ? mejor : null;
  }

  function fechaISO(texto) {
    var s = String(texto || "").trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return s;
    m = s.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?$/);
    if (m) {
      var anio = m[3] ? (m[3].length === 2 ? "20" + m[3] : m[3]) : String(new Date().getFullYear());
      return anio + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
    }
    return "";
  }

  function leerPedido(texto, catalogo, destinos, opciones) {
    var factores = (opciones && opciones.tamanos) || {};
    function factor(t) { return t ? (factores[t] > 0 ? factores[t] : FACTORES_TAMANO[t]) : 1; }
    catalogo = catalogo || [];
    destinos = destinos || [];
    var res = { paraje: "", fecha: "", responsable: "", personas: null, nota: "", items: [] };
    String(texto || "").split(/\r?\n/).forEach(function (bruta) {
      // WhatsApp agrega "[16/12 17:30] Nombre: " al copiar varios mensajes
      var linea = bruta.replace(/^\[[^\]]*\]\s*[^:]{1,40}:\s*/, "").replace(/\*/g, "").trim();
      if (!linea || /^-{2,}$/.test(linea) || /^pedido\b/i.test(normalizar(linea)) || /^#/.test(linea)) return;
      var cab = linea.match(/^(paraje|para|fecha|responsable|personas|nota|comentario)\s*:\s*(.*)$/i);
      if (cab) {
        var clave = normalizar(cab[1]), valor = cab[2].trim();
        if (clave === "paraje") res.paraje = codigoDestino(valor, destinos);
        else if (clave === "para" || clave === "fecha") res.fecha = fechaISO(valor);
        else if (clave === "responsable") res.responsable = valor;
        else if (clave === "personas") res.personas = aNumero(valor);
        else res.nota = (res.nota ? res.nota + " " : "") + valor;
        return;
      }
      // Si un renglón nombra un paraje sin nada más ("Bracho:"), lo toma como paraje
      var corta = linea.replace(/:$/, "");
      var soloParaje = codigoDestino(corta, destinos, !(/^[^\d]+$/.test(corta) && corta.split(/\s+/).length <= 2));
      if (soloParaje && !res.paraje) { res.paraje = soloParaje; return; }

      var it = leerLinea(linea);
      if (!it) return;
      if (it.exacto) {
        // mensaje de la app: "1,3 | kg | Cebolla (4 piezas grandes)" conserva las piezas y el tamaño;
        // "3,28 | kg | Cebolla (3 kg + 1 pieza mediana)": kilos sueltos más piezas, la cantidad ya es el total
        var mp = it.nombre.match(/^(.*?)\s*\(\s*(?:(\d+(?:[.,]\d+)?)\s*(?:kg|kilos?)\s*\+\s*)?(\d+(?:[.,]\d+)?)\s+piezas?(?:\s+(\S+))?\s*\)\s*$/i);
        if (mp && (!mp[4] || tamanoDe(mp[4]))) {
          it.nombre = mp[1]; it.piezas = aNumero(mp[3]);
          if (mp[2]) it.base = aNumero(mp[2]);
          if (mp[4]) it.tamano = tamanoDe(mp[4]);
        }
      } else {
        var st = sacarTamano(it.nombre);
        if (st.tamano) { it.nombre = st.nombre; it.tamano = st.tamano; }
      }
      var enCat = buscarEnCatalogo(it.nombre, catalogo);
      if (enCat) {
        // "4 papas" o "3 papas pequeñas": algo que se compra por kilo pedido en piezas.
        // Se pasa a kilos con el peso promedio, ajustado por el tamaño, sin redondear.
        if (enCat.unidad === "kg" && (!it.unidad || it.unidad === "u.")) {
          if (enCat.pesoPieza > 0) {
            it.piezas = it.cantidad;
            it.cantidad = Math.round(it.cantidad * enCat.pesoPieza * factor(it.tamano) * 1000) / 1000; // exacto, sin redondear
            it.unidad = "kg";
            it.convertido = true;
          } else {
            it.revisar = true; // no se sabe si son kilos o piezas
          }
        }
        if (!it.unidad) it.unidad = enCat.unidad;
        // si pidieron en gramos algo que se compra por unidad, se deja para revisar
        if (it.unidad !== enCat.unidad) it.revisar = true;
        it.itemId = enCat.id;
        it.nombreCatalogo = enCat.nombre;
      } else {
        if (!it.unidad) it.unidad = "u.";
        it.revisar = true;
      }
      it.texto = bruta.trim();
      res.items.push(it);
    });
    return res;
  }

  function codigoDestino(valor, destinos, estricto) {
    var v = normalizar(valor);
    if (!v) return "";
    for (var i = 0; i < destinos.length; i++) {
      var d = destinos[i];
      if (normalizar(d.codigo) === v || normalizar(d.nombre) === v) return d.codigo;
      if (!estricto && normalizar(d.nombre).indexOf(v) === 0) return d.codigo;
    }
    return "";
  }

  var api = { leerPedido: leerPedido, leerLinea: leerLinea, buscarEnCatalogo: buscarEnCatalogo, normalizar: normalizar, aNumero: aNumero, fechaISO: fechaISO, sacarTamano: sacarTamano, FACTORES_TAMANO: FACTORES_TAMANO };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Parser = api;
})(this);
