/**
 * Logística Misión: recibe las compras que manda la app y las guarda
 * en la hoja "Compras" de esta planilla.
 *
 * Cómo se instala (una sola vez, desde una computadora):
 *  1. En la planilla: Extensiones > Apps Script.
 *  2. Borra lo que haya en el editor y pega todo este archivo. Guarda.
 *  3. Implementar > Nueva implementación > tipo "Aplicación web".
 *     Ejecutar como: Yo. Quién tiene acceso: Cualquier usuario.
 *  4. Autoriza el acceso con tu cuenta y copia la URL que termina en /exec.
 *  5. En la app, pestaña Datos, pega esa URL y toca "Probar conexión".
 *
 * El script solo escribe en las columnas que se llenan a mano
 * (Fecha, Destino, Ítem, Precio unitario, Cantidad, Tienda, Localidad,
 * N° de ticket, Quién pagó, Observación). ID, Unidad, Costo y Litros de agua
 * los siguen calculando las fórmulas de la fila 1.
 * En la columna O ("ID app", oculta) guarda el código de cada compra
 * para no duplicarla si la app la manda dos veces o si se edita.
 */

var HOJA = "Compras";
var COL_ID_APP = 15; // columna O

function doGet() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA);
  return respuesta({ ok: !!sh, planilla: SpreadsheetApp.getActiveSpreadsheet().getName(), hoja: HOJA });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var datos = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(HOJA);
    if (!sh) throw new Error('No existe la hoja "' + HOJA + '"');
    prepararColumnaId(sh);

    // 1) compras borradas en la app
    var fila = mapaIds(sh);
    var aBorrar = (datos.borradas || []).map(function (id) { return fila[id]; })
      .filter(function (r) { return r; }).sort(function (a, b) { return b - a; });
    aBorrar.forEach(function (r) { sh.deleteRow(r); });
    if (aBorrar.length) fila = mapaIds(sh);

    // 2) compras nuevas o editadas
    var catalogo = nombresCatalogo(ss);
    var siguiente = primeraFilaLibre(sh);
    var guardadas = [], errores = [];
    (datos.compras || []).forEach(function (c) {
      var r = fila[c.id];
      if (!r) {
        r = siguiente++;
        if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
        fila[c.id] = r;
      }
      try {
        escribir(sh, r, c, catalogo);
        SpreadsheetApp.flush(); // si una celda rechaza el dato, el error salta aquí y no al final
        guardadas.push(c.id);
      } catch (err) {
        errores.push({ id: c.id, error: String(err && err.message || err) });
      }
    });
    return respuesta({ ok: true, guardadas: guardadas, errores: errores, borradas: datos.borradas || [] });
  } catch (err) {
    return respuesta({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function escribir(sh, r, c, catalogo) {
  var obs = c.obs || "";
  // Si el producto no está en el Catálogo, la columna Unidad queda vacía: se anota la unidad en Observación.
  if (c.item && !catalogo[normalizar(c.item)] && c.unidad) obs = (obs ? obs + " · " : "") + "Unidad: " + c.unidad;
  var p = String(c.fecha || "").split("-");
  var fecha = p.length === 3 ? new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])) : "";
  // Destino, Tienda, Localidad y Quién pagó tienen listas desplegables. Si el dato no está
  // en la lista, la celda queda vacía y el dato va a Observación ("Pagó: Juan").
  var extra = [];
  var destino = valorDeLista(sh.getRange(r, 3), c.destino, "Destino", extra);
  var tienda = valorDeLista(sh.getRange(r, 9), c.tienda, "Tienda", extra);
  var localidad = valorDeLista(sh.getRange(r, 10), c.localidad, "Localidad", extra);
  var pago = valorDeLista(sh.getRange(r, 12), c.pagadoPor, "Pagó", extra);
  if (extra.length) obs = (obs ? obs + " · " : "") + extra.join(" · ");
  sh.getRange(r, 2, 1, 3).setValues([[fecha, destino, c.item || ""]]);
  sh.getRange(r, 6, 1, 2).setValues([[num(c.pUnit), num(c.cantidad)]]);
  sh.getRange(r, 9, 1, 5).setValues([[tienda, localidad, c.ticket || "", pago, obs]]);
  sh.getRange(r, COL_ID_APP).setValue(c.id);
}

// Devuelve el valor tal como está escrito en la lista de la celda (sin importar mayúsculas),
// o "" si la celda solo acepta valores de la lista y este no está.
function valorDeLista(celda, valor, etiqueta, extra) {
  valor = String(valor || "").trim();
  if (!valor) return "";
  var regla = celda.getDataValidation();
  if (!regla) return valor;
  var tipo = regla.getCriteriaType(), args = regla.getCriteriaValues(), lista = null;
  if (tipo === SpreadsheetApp.DataValidationCriteria.VALUE_IN_RANGE) {
    lista = [];
    args[0].getValues().forEach(function (f) { f.forEach(function (v) { if (v !== "") lista.push(String(v)); }); });
  } else if (tipo === SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) {
    lista = args[0].map(String);
  }
  if (!lista) return valor;
  for (var i = 0; i < lista.length; i++) if (normalizar(lista[i]) === normalizar(valor)) return lista[i];
  if (regla.getAllowInvalid()) return valor;
  extra.push(etiqueta + ": " + valor);
  return "";
}

function prepararColumnaId(sh) {
  if (sh.getMaxColumns() < COL_ID_APP) sh.insertColumnsAfter(sh.getMaxColumns(), COL_ID_APP - sh.getMaxColumns());
  var cab = sh.getRange(1, COL_ID_APP);
  if (cab.getValue() !== "ID app") {
    cab.setValue("ID app");
    sh.hideColumns(COL_ID_APP);
  }
}

function mapaIds(sh) {
  var n = sh.getMaxRows() - 1, mapa = {};
  if (n < 1) return mapa;
  sh.getRange(2, COL_ID_APP, n, 1).getValues().forEach(function (v, i) { if (v[0]) mapa[v[0]] = i + 2; });
  return mapa;
}

// Primera fila después de la última que tiene Fecha o Ítem cargados.
function primeraFilaLibre(sh) {
  var n = sh.getMaxRows() - 1;
  if (n < 1) return 2;
  var vals = sh.getRange(2, 2, n, 3).getValues();
  for (var i = vals.length - 1; i >= 0; i--) {
    if (vals[i][0] !== "" || vals[i][2] !== "") return i + 3;
  }
  return 2;
}

function nombresCatalogo(ss) {
  var sh = ss.getSheetByName("Catálogo"), mapa = {};
  if (!sh || sh.getLastRow() < 2) return mapa;
  sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(function (v) { if (v[0]) mapa[normalizar(v[0])] = true; });
  return mapa;
}

function normalizar(t) { return String(t).trim().toLowerCase(); }
function num(v) { var n = Number(v); return isNaN(n) ? "" : n; }

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
