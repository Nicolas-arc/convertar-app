/* ConvertAR - Botón "Enviar comprobante por WhatsApp" en la página de éxito del checkout
   Reemplaza el script NubeSDK de "Códigos personalizados" (requiere plan superior).
   Aparece en todos los pedidos: con pago pendiente pide el comprobante, si no abre una consulta. */
(function(){
  var m = /\/checkout\/v3\/success\/(\d+)\/([a-f0-9]+)/.exec(location.pathname);
  if (!m) return;
  var ORDER_ID = m[1], TOKEN = m[2];

  var API = 'https://convertar-app-production.up.railway.app';
  var WA_NUMBER = '5492236026042';
  var BTN_ID = 'cva-checkout-wa';

  function numeroDesdePagina(){
    var el = document.querySelector('.order-id-number');
    var t = (el && el.textContent) || document.title || '';
    var r = /#\s?(\d+)/.exec(t);
    return r ? r[1] : '';
  }

  function armarBoton(d){
    if (document.getElementById(BTN_ID)) return true;
    var ancla = document.querySelector('.success-order-id');
    if (!ancla) return false;

    var numero = d.number || numeroDesdePagina();
    var orden = numero ? '#' + numero : '[COMPLETAR N° DE ORDEN]';
    var nombre = d.nombre || '[COMPLETAR NOMBRE]';
    /* Pago pendiente (transferencia) → enviar comprobante; si no → consulta general */
    var comprobante = d.pendiente !== false;
    var mensaje = comprobante
      ? 'Hola! Adjunto el comprobante de pago. Mi orden es ' + orden +
        '. Mi nombre y CUIT/DNI son: ' + nombre + ' - ' + (d.dni || '[COMPLETAR CUIT/DNI]') +
        '. Si estos datos no coinciden con quien hizo la transferencia, los corrijo antes de enviar.'
      : 'Hola! Soy ' + nombre + ', mi orden es ' + orden + '. Quería consultar sobre mi pedido.';

    var a = document.createElement('a');
    a.id = BTN_ID;
    a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(mensaje);
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = comprobante ? 'Enviar comprobante por WhatsApp' : 'Consultar por WhatsApp';
    a.style.cssText = 'display:block;text-align:center;background:#25D366;color:#fff;padding:14px 16px;border-radius:999px;font-weight:700;margin:12px 0;text-decoration:none;font-size:15px';
    ancla.insertAdjacentElement('afterend', a);
    return true;
  }

  fetch(API + '/api/tn/orden?id=' + ORDER_ID + '&token=' + TOKEN)
    .then(function(r){ return r.json(); })
    .catch(function(){ return {}; })
    .then(function(d){
      /* El checkout es una SPA: esperar a que aparezca el bloque de la orden */
      var intentos = 0;
      (function intentar(){
        if (armarBoton(d) || ++intentos > 40) return;
        setTimeout(intentar, 250);
      })();
    });
})();
