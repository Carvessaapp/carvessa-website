// Spanish sign-up form (Dec 22, 2026, Loudjier: 'Translate the sign-up form to Spanish').
// Loaded on /business/join/. Turns on when the link has lang=es (the Spanish builder and Spanish sample sites add it)
// and stays on for that tab. It swaps whole English sentences for Spanish as biz.js draws them, the same way the app
// translates. The live preview of the business page is left alone (it shows the page as drivers will see it).
// The full Partner Terms, Privacy Policy and Review Rules stay in English (lawyer first); the words say so.
(function () {
  'use strict';
  var on = /[?&]lang=es\b/.test(location.search);
  try { if (on) sessionStorage.setItem('carvessa:bzlang', 'es'); else on = sessionStorage.getItem('carvessa:bzlang') === 'es'; } catch (e) {}
  if (!on) return;
  document.documentElement.lang = 'es';

  var T = {
    // "Other" kind helper + sell requests (Dec 26, 2026 2 AM run)
    'What kind of business is it?': '¿Qué tipo de negocio es?',
    'Type it in your words, like “Oil change”, “Locksmith” or “Car audio”. We pick an icon for you.': 'Escríbalo en sus palabras, como “Cambio de aceite”, “Cerrajero” o “Audio para carro”. Le escogemos un ícono.',
    'We’ll use this icon for': 'Usaremos este ícono para', 'Your icon for': 'Su ícono para',
    'Wants to sell this car · make an offer': 'Quiere vender este carro · haga una oferta', 'We’d like to make an offer on your car.': 'Nos gustaría hacerle una oferta por su carro.', 'Send an offer': 'Mandar una oferta',
    // top of the page and the rules
    "Preview: we're finishing our Partner Terms with a lawyer. Pages go live after that, and after we confirm each owner.": 'Vista previa: estamos terminando nuestros Términos para socios con un abogado. Las páginas se publican después, y después de confirmar a cada dueño.',
    '1 · Price and rules': '1 · Precio y reglas', '1 · What you get': '1 · Lo que recibe', 'Your site is saved on this phone.': 'Su sitio está guardado en este teléfono.', 'Change': 'Cambiar', 'Free': 'Gratis', 'Your own site and web address': 'Su propio sitio y dirección web', 'Your services, prices and photos': 'Sus servicios, precios y fotos', 'Booking, messages and price requests': 'Citas, mensajes y pedidos de precio', 'Reviews on Carvessa and Google': 'Reseñas en Carvessa y Google', 'No card. Pro is optional: $99 a year for shops, $199 for dealers and lenders (or $12 / $24 a month).': 'Sin tarjeta. Pro es opcional: $99 al año para talleres, $199 para concesionarios y prestamistas (o $12 / $24 al mes).', '1 · Your promises': '1 · Sus promesas', '2 · Our promises': '2 · Nuestras promesas', '3 · When we can remove a page': '3 · Cuándo podemos quitar una página', '2 · Your account': '2 · Su cuenta', '3 · Your page': '3 · Su página',
    'How Carvessa works with businesses': 'Cómo trabaja Carvessa con los negocios',
    "Please read this before you create your page. It's short. The full": 'Por favor lea esto antes de crear su página. Es corto. Los',
    'Partner Terms': 'Términos para socios (en inglés)', 'are one tap away.': 'completos están a un toque.',
    'Your business': 'Su negocio', 'Repair or tire shop': 'Taller o llantera', 'Car dealer': 'Concesionario', 'Credit union or lender': 'Cooperativa de crédito o prestamista', 'Insurance': 'Seguros',
    'Your price': 'Su precio', 'per new customer who walks in': 'por cada cliente nuevo que llega',
    'A new customer walks in and shows their Carvessa code at the counter': 'Un cliente nuevo llega y muestra su código de Carvessa en el mostrador',
    'The code proves they came from Carvessa, so you never pay for a guess': 'El código prueba que vino de Carvessa, así nunca paga por una suposición',
    'Pilot price, planned. We agree on the exact amount with you before you pay anything.': 'Precio piloto, planeado. Acordamos con usted la cantidad exacta antes de que pague algo.',
    'Pilot price, planned. We agree on the exact amount with you before you pay anything. We start charging lenders and insurance only after a lawyer checks the Georgia rules.': 'Precio piloto, planeado. Acordamos con usted la cantidad exacta antes de que pague algo. Empezamos a cobrar a prestamistas y seguros solo después de que un abogado revise las reglas de Georgia.',
    'Google or Yelp ads often cost $20–$50+ per new customer (estimate).': 'Los anuncios de Google o Yelp suelen costar $20–$50+ por cliente nuevo (estimado).',
    'per ready buyer': 'por cada comprador listo', 'A driver who knows their budget asks you about a car': 'Un conductor que sabe su presupuesto le pregunta por un carro',
    'Only ready buyers count, not people just looking': 'Solo cuentan los compradores listos, no los que solo están mirando',
    'Other car sites: about $38–$225 per lead (estimate).': 'Otros sitios de carros: cerca de $38–$225 por contacto (estimado).',
    'per funded loan': 'por cada préstamo aprobado y pagado', 'A driver applies on your own website and the loan is funded': 'Un conductor aplica en su propio sitio web y el préstamo se paga',
    'We never collect loan applications ourselves': 'Nosotros nunca recibimos solicitudes de préstamo',
    'Affiliate programs: about $150–$300 per funded loan (estimate).': 'Programas de afiliados: cerca de $150–$300 por préstamo pagado (estimado).',
    'per quote request': 'por cada pedido de cotización', 'A driver asks you for a quote': 'Un conductor le pide una cotización', 'Only real requests count': 'Solo cuentan los pedidos reales',
    'Quote sites: about $10–$15 per lead (estimate).': 'Sitios de cotizaciones: cerca de $10–$15 por contacto (estimado).',
    'Your monthly limit': 'Su límite mensual', 'No limit': 'Sin límite', 'Other amount': 'Otra cantidad', 'Your monthly limit ($10 to $10,000)': 'Su límite mensual (de $10 a $10,000)',
    'No limit: your Sponsored spot stays on all month. Pause any time in Business HQ.': 'Sin límite: su lugar Patrocinado se queda todo el mes. Pause cuando quiera en Business HQ.',
    'No limit: your Sponsored spot stays on all month.': 'Sin límite: su lugar Patrocinado se queda todo el mes.',
    'Type a whole amount from $10 to $10,000.': 'Escriba una cantidad entera de $10 a $10,000.',
    "1 · What's free": '1 · Lo que es gratis',
    'Your page, your services and prices, photos, reviews and messages are free during our launch. Your first month in the Carvessa app is free when it launches.': 'Su página, sus servicios y precios, fotos, reseñas y mensajes son gratis durante nuestro lanzamiento. Su primer mes en la app de Carvessa es gratis cuando salga.',
    '2 · Payment later, only if you choose': '2 · Pago después, solo si usted quiere',
    'The prices above are our planned pilot prices, always labeled "Sponsored" or "Partner" in the app, with no monthly fee. You only pay for results, never more than your monthly limit, and you can pause any time in Business HQ. We tell you the exact price in writing before you pay anything, and you can say no.': 'Los precios de arriba son nuestros precios piloto planeados, siempre marcados como "Patrocinado" o "Socio" en la app, sin cuota mensual. Solo paga por resultados, nunca más que su límite mensual, y puede pausar cuando quiera en Business HQ. Le decimos el precio exacto por escrito antes de que pague algo, y puede decir que no.',
    '3 · Your promises': '3 · Sus promesas',
    'A real business, true information and real prices (you set them). Answer customers who message you. No fake or paid reviews. Treat Carvessa shoppers fairly. Never use Carvessa to agree with other businesses on prices or to split up customers.': 'Un negocio real, información verdadera y precios reales (usted los pone). Conteste a los clientes que le escriben. Nada de reseñas falsas o pagadas. Trate bien a los clientes de Carvessa. Nunca use Carvessa para ponerse de acuerdo con otros negocios en precios ni para repartirse clientes.',
    '4 · Our promises': '4 · Nuestras promesas',
    'We never sell your information. Paying never changes your reviews or our fair-price numbers. You can leave any time.': 'Nunca vendemos su información. Pagar nunca cambia sus reseñas ni nuestros números de precio justo. Puede irse cuando quiera.',
    '5 · When we can remove a page': '5 · Cuándo podemos quitar una página',
    'For fake information, scams, abuse or breaking these rules, after a warning when we can.': 'Por información falsa, estafas, abuso o por romper estas reglas, con un aviso antes cuando se pueda.',
    'I read the': 'Leí los', ', the': ', la', 'Privacy Policy': 'Política de privacidad (en inglés)', 'and the': 'y las', 'Review Rules': 'Reglas de reseñas (en inglés)', ', and I agree.': ', y estoy de acuerdo.',
    "I'm the owner or a manager of this business.": 'Soy el dueño o un gerente de este negocio.', 'I agree · continue': 'Estoy de acuerdo · continuar',
    'Your account': 'Su cuenta', 'Your business page': 'La página de su negocio',
    'Start typing your business name: we look it up on the public map and fill in what we find. Pictures are optional. You can change everything later in Business HQ.': 'Empiece a escribir el nombre de su negocio: lo buscamos en el mapa público y llenamos lo que encontremos. Las fotos son opcionales. Puede cambiar todo después en Business HQ.',
    'Thank you! Your page is made.': '¡Gracias! Su página está hecha.',
    "We'll email you to confirm you're the owner. Then your page goes live. Only you can see it until then.": 'Le enviaremos un correo para confirmar que usted es el dueño. Después su página se publica. Hasta entonces solo usted la puede ver.',
    'See my page': 'Ver mi página', 'Open Business HQ': 'Abrir Business HQ',
    // account
    'Create account': 'Crear cuenta', 'Log in': 'Iniciar sesión', 'Your page belongs to this account. Use an email you check.': 'Su página es de esta cuenta. Use un correo que revise.',
    'Continue with Google': 'Continuar con Google', 'or use your email (Gmail, Yahoo, Outlook, any email)': 'o use su correo (Gmail, Yahoo, Outlook, cualquier correo)',
    'Email': 'Correo', 'Password (8 or more characters)': 'Contraseña (8 caracteres o más)', 'Password': 'Contraseña', 'Show password': 'Mostrar contraseña',
    'Use the email and password of your Carvessa account.': 'Use el correo y la contraseña de su cuenta de Carvessa.', 'Forgot password?': '¿Olvidó su contraseña?',
    'Please type a real email.': 'Por favor escriba un correo real.', 'Please type your email.': 'Por favor escriba su correo.',
    'Signed in as': 'Sesión iniciada como', 'Not you?': '¿No es usted?', 'Continue': 'Continuar',
    'Checking…': 'Revisando…', 'Creating your account…': 'Creando su cuenta…', 'Logging in…': 'Iniciando sesión…', 'Sending…': 'Enviando…',
    'Email or password is wrong.': 'El correo o la contraseña no son correctos.', 'That email already has an account. Tap Log in.': 'Ese correo ya tiene una cuenta. Toque Iniciar sesión.',
    'Your password needs 8 or more characters.': 'Su contraseña necesita 8 caracteres o más.', 'Your new password needs 8 or more characters.': 'Su nueva contraseña necesita 8 caracteres o más.',
    'Almost done: we sent you an email. Tap the link in it, then come back to this page and log in.': 'Casi listo: le mandamos un correo. Toque el enlace que trae, vuelva a esta página e inicie sesión.',
    'That didn’t work. Please try again.': 'Eso no funcionó. Por favor intente otra vez.', 'That didn’t save. Please try again.': 'Eso no se guardó. Por favor intente otra vez.',
    'Reset your password': 'Cambie su contraseña', 'We’ll email you a 6-digit code.': 'Le mandaremos por correo un código de 6 dígitos.', 'Send me a code': 'Mándeme un código',
    'Back to log in': 'Volver a iniciar sesión', 'Check your email': 'Revise su correo', 'If': 'Si',
    'has a Carvessa account, we sent a 6-digit code. It can take a minute. Check spam too.': 'tiene una cuenta de Carvessa, le mandamos un código de 6 dígitos. Puede tardar un minuto. Revise también el spam.',
    '6-digit code': 'Código de 6 dígitos', 'New password (8 or more characters)': 'Nueva contraseña (8 caracteres o más)', 'Save new password': 'Guardar nueva contraseña', 'Send a new code': 'Mandar un código nuevo',
    'Type the 6-digit code from the email.': 'Escriba el código de 6 dígitos del correo.', 'That code didn’t work or expired. Tap “Send a new code”.': 'Ese código no funcionó o ya venció. Toque “Mandar un código nuevo”.',
    'Please wait a minute before asking for another code.': 'Por favor espere un minuto antes de pedir otro código.', 'Pick a password you haven’t used before.': 'Elija una contraseña que no haya usado antes.',
    'Password changed. You’re logged in.': 'Contraseña cambiada. Ya inició sesión.',
    // the page form
    'Find you': 'Encontrarlo', 'Basics': 'Lo básico', 'Hours': 'Horario', 'About and links': 'Sobre usted y enlaces', 'Your look': 'Su estilo', 'Services and prices': 'Servicios y precios', 'Owner check': 'Confirmar al dueño',
    'Type your business name. We look it up on the map and fill in what we can.': 'Escriba el nombre de su negocio. Lo buscamos en el mapa y llenamos lo que podamos.',
    'Business name': 'Nombre del negocio', 'Check what drivers will see.': 'Revise lo que verán los conductores.', 'What kind of business?': '¿Qué tipo de negocio?',
    'Repair shop': 'Taller mecánico', 'Tire shop': 'Llantera', 'Credit union / lender': 'Cooperativa de crédito / prestamista', 'Body shop': 'Carrocería', 'Towing': 'Grúa', 'Detailing / car wash': 'Detallado / lavado', 'Other': 'Otro',
    'Street address': 'Dirección', 'City and state': 'Ciudad y estado', 'Phone': 'Teléfono',
    'Pick each day. Drivers see “Open now” or “Closed”.': 'Elija cada día. Los conductores ven “Abierto ahora” o “Cerrado”.',
    'Mon': 'Lun', 'Tue': 'Mar', 'Wed': 'Mié', 'Thu': 'Jue', 'Fri': 'Vie', 'Sat': 'Sáb', 'Sun': 'Dom', 'Not set': 'Sin poner', 'Open': 'Abierto', 'Closed': 'Cerrado',
    'Same hours every weekday? Copy Monday to Tue–Fri': '¿El mismo horario entre semana? Copiar el lunes de martes a viernes',
    'Holidays can change hours. Post a “Hours change” update in Business HQ when they do.': 'Los feriados pueden cambiar el horario. Cuando pase, publique un aviso de “Cambio de horario” en Business HQ.',
    'Tell drivers why they should pick you. Add the places they already follow you.': 'Dígales a los conductores por qué elegirlo. Agregue los lugares donde ya lo siguen.',
    'About your business': 'Sobre su negocio', 'Tip: what you do best, how long you’ve been open, languages you speak.': 'Consejo: lo que mejor hace, cuánto tiempo lleva abierto, los idiomas que habla.',
    'Website (optional)': 'Sitio web (opcional)', 'Social media (optional)': 'Redes sociales (opcional)',
    'They show as round buttons on your page. Make sure each one opens your page.': 'Se ven como botones redondos en su página. Revise que cada uno abra su página.',
    'One offer (optional)': 'Una oferta (opcional)', 'Shown at the top of your page.': 'Se ve arriba en su página.',
    'Header, logo and photos. All optional, you can change them later.': 'Encabezado, logo y fotos. Todo es opcional; puede cambiarlo después.',
    'Header (optional)': 'Encabezado (opcional)', 'Free photo': 'Foto gratis', 'My colors': 'Mis colores', 'My photo': 'Mi foto', 'No picture': 'Sin imagen',
    'A free photo that matches your kind of business. Change it any time.': 'Una foto gratis que va con su tipo de negocio. Cámbiela cuando quiera.',
    'Tap a color square to open the color picker, or tap a ready color.': 'Toque un cuadro de color para abrir el selector, o toque un color listo.',
    'Logo (optional)': 'Logo (opcional)', 'Upload a logo': 'Subir un logo', 'Square works best. No logo? We show your initials.': 'Cuadrado queda mejor. ¿No tiene logo? Mostramos sus iniciales.',
    'Photos (optional, up to 10)': 'Fotos (opcional, hasta 10)',
    'Your shop, your work, your team. They show as a gallery on your page. No customers’ license plates please.': 'Su negocio, su trabajo, su equipo. Se ven como galería en su página. Por favor sin placas de clientes.',
    'You set them. Prices show as “from $X”.': 'Usted los pone. Los precios se ven como “desde $X”.',
    'Services and prices (you set them)': 'Servicios y precios (usted los pone)', 'What they offer (you set them)': 'Lo que ofrecen (usted lo pone)',
    'Loans and services (you set them)': 'Préstamos y servicios (usted los pone)', 'What they cover (you set them)': 'Lo que cubren (usted lo pone)',
    'Tire services and prices (you set them)': 'Servicios de llantas y precios (usted los pone)', 'Packages (you set them)': 'Paquetes (usted los pone)', 'Prices (you set them)': 'Precios (usted los pone)',
    'How long?': '¿Cuánto tarda?', '15 min': '15 min', '30 min': '30 min', '45 min': '45 min', '1 hr': '1 h', '1½ hr': '1½ h', '2 hr': '2 h', '3 hr': '3 h', '4 hr': '4 h', 'All day': 'Todo el día',
    '+ Add a service or item': '+ Agregar un servicio o artículo',
    'Leave the price empty if it depends. “How long?” is used for appointments.': 'Deje el precio vacío si depende. “¿Cuánto tarda?” se usa para las citas.',
    'We confirm every business before its page goes live. Drivers never see this.': 'Confirmamos cada negocio antes de publicar su página. Los conductores nunca ven esto.',
    'These help us find your business record fast.': 'Esto nos ayuda a encontrar rápido el registro de su negocio.',
    'Legal name, as registered with your state': 'Nombre legal, como está registrado en su estado', 'State where it’s registered': 'Estado donde está registrado',
    'State control or file number (optional)': 'Número de control o de archivo del estado (opcional)', 'Your role': 'Su puesto', 'Owner': 'Dueño', 'Co-owner': 'Socio dueño', 'Manager': 'Gerente',
    'In business since (year)': 'En el negocio desde (año)', 'Back': 'Atrás', 'Next': 'Siguiente', 'Send my page for the check': 'Mandar mi página a revisión',
    'LIVE PREVIEW · YOUR PAGE': 'VISTA PREVIA EN VIVO · SU PÁGINA', 'See your page as you go': 'Vea su página mientras la hace',
    'Is this you? Tap to fill your details': '¿Es usted? Toque para llenar sus datos', 'Not listed? Keep typing and fill it in yourself. Map data ©': '¿No aparece? Siga escribiendo y llénelo usted. Datos del mapa ©',
    'OpenStreetMap contributors': 'colaboradores de OpenStreetMap',
    'Please type your business name.': 'Por favor escriba el nombre de su negocio.', 'Please type your city and state.': 'Por favor escriba su ciudad y estado.',
    'Please type a phone number we can call to confirm you’re the owner.': 'Por favor escriba un teléfono al que podamos llamar para confirmar que usted es el dueño.',
    'Please type the year you started, like 2014.': 'Por favor escriba el año en que empezó, como 2014.',
    'Found you on the map, but there were no extra details. Please fill in the rest.': 'Lo encontramos en el mapa, pero sin más detalles. Por favor llene el resto.',
    'One of your social links didn’t look right. Check step 4.': 'Uno de sus enlaces de redes no se ve bien. Revise el paso 4.',
    'Paste the link from Google Maps (Share › Copy link).': 'Pegue el enlace de Google Maps (Compartir › Copiar enlace).',
    'Choose a photo for your header, or pick another header option.': 'Elija una foto para su encabezado, o elija otra opción.',
    'That photo didn’t upload. Try a JPG or PNG photo.': 'Esa foto no se subió. Pruebe con una foto JPG o PNG.', 'That photo didn’t upload.': 'Esa foto no se subió.',
    'That’s the most photos for now.': 'Ese es el máximo de fotos por ahora.', 'Free pages hold 10 photos. Pro holds 200.': 'Las páginas gratis tienen 10 fotos. Pro tiene 200.',
    'You already own this page.': 'Esta página ya es suya.', 'You can have up to 3 business pages.': 'Puede tener hasta 3 páginas de negocio.',
    'That didn’t go through. Please try again.': 'Eso no pasó. Por favor intente otra vez.', 'Adding your photos…': 'Agregando sus fotos…',
    'Remove': 'Quitar', 'Add a photo': 'Agregar una foto',
  };
  var A = { // placeholders and screen-reader labels
    'Oil change, locksmith, car audio…': 'Cambio de aceite, cerrajero, audio para carro…',
    'Start typing, we’ll look you up': 'Empiece a escribir, lo buscamos', 'Atlanta, GA': 'Atlanta, GA', 'Your business': 'Su negocio', 'Your monthly limit': 'Su límite mensual',
    'Monday': 'Lunes', 'Tuesday': 'Martes', 'Wednesday': 'Miércoles', 'Thursday': 'Jueves', 'Friday': 'Viernes', 'Saturday': 'Sábado', 'Sunday': 'Domingo',
    'Family shop since 2009. Tires, brakes and oil changes, most same day. Hablamos español.': 'Taller familiar desde 2009. Llantas, frenos y cambios de aceite, casi todo el mismo día. Hablamos español.',
    'yourshop.com': 'sunegocio.com', '@yourshop': '@sunegocio', 'facebook.com/yourshop': 'facebook.com/sunegocio', 'Paste your Google Maps link': 'Pegue su enlace de Google Maps',
    'Free tire check': 'Revisión de llantas gratis', 'Add a photo': 'Agregar una foto', 'Oil change': 'Cambio de aceite', 'Service name': 'Nombre del servicio', 'From $': 'Desde $',
    'Price from': 'Precio desde', 'How long it takes': 'Cuánto tarda', 'Remove': 'Quitar', 'Tony’s Auto Shop LLC': 'Taller de Tony LLC', 'Georgia': 'Georgia', 'Helps us find you': 'Nos ayuda a encontrarlo',
    'Live preview': 'Vista previa en vivo', 'Show password': 'Mostrar contraseña', 'Businesses we found': 'Negocios que encontramos',
  };
  var STEP = { 'find you': 'encontrarlo', basics: 'lo básico', hours: 'horario', 'about and links': 'sobre usted y enlaces', 'your look': 'su estilo', 'services and prices': 'servicios y precios', 'owner check': 'confirmar al dueño' };
  var KES = { 'repair shop': 'taller', 'tire shop': 'llantera', 'car dealer': 'concesionario', 'body shop': 'taller de carrocería', 'towing': 'grúa', 'detailing': 'detallado de carros', 'car wash': 'lavado de carros', 'mobile car wash': 'lavado de carros a domicilio', 'mobile mechanic': 'mecánico a domicilio', 'auto glass': 'vidrios para carro', 'window tint': 'polarizado', 'credit union': 'cooperativa de crédito', 'insurance': 'seguros', 'credit union or lender': 'cooperativa de crédito o prestamista', 'repair or tire shop': 'taller o llantera' };
  var P = [
    [/^Sounds like a (.+)\. Pick that$/, function (m, k) { return 'Parece: ' + (KES[k] || k) + '. Elegir eso'; }],
    [/^Then drivers who ask Carvessa for a (.+) can reach you\.$/, function (m, k) { return 'Así los conductores que le pidan a Carvessa un servicio de ' + (KES[k] || k) + ' lo pueden encontrar.'; }],
    [/^You never pay more than \$([\d,]+) a month\. When you reach it, your card still shows, just without the Sponsored spot, until next month\. Pause any time in Business HQ\.$/, function (m, n) { return 'Nunca paga más de $' + n + ' al mes. Cuando llega al límite, su tarjeta se sigue viendo, solo sin el lugar Patrocinado, hasta el próximo mes. Pause cuando quiera en Business HQ.'; }],
    [/^We save the date, time and version of what you agreed to \((.+)\)\.$/, function (m, v) { return 'Guardamos la fecha, la hora y la versión de lo que aceptó (' + v + ').'; }],
    [/^Next: (.+)$/, function (m, s) { return STEP[s] ? 'Siguiente: ' + STEP[s] : m; }],
    [/^Photo: (.+)$/, function (m, s) { return 'Foto: ' + s; }],
  ];
  var skip = function (n) { var e = n.nodeType === 1 ? n : n.parentElement; return !e || !!e.closest('[aria-label="Live preview"],[aria-label="Vista previa en vivo"],.pf-prev,script,style,textarea'); };
  var tx = function (s) {
    var k = s.replace(/\s+/g, ' ').trim(); if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(T, k)) return s.replace(k, T[k]).replace(/^\s+|\s+$/g, function (w) { return w; });
    for (var i = 0; i < P.length; i++) { if (P[i][0].test(k)) { var r = k.replace(P[i][0], P[i][1]); if (r !== k) return s.replace(k, r); } }
    return null;
  };
  var fixText = function (n) { if (skip(n)) return; var raw = n.nodeValue, k = raw.replace(/\s+/g, ' ').trim(); var r = tx(k); if (r != null && r !== k) { var nv = raw.replace(raw.trim(), r); if (nv !== raw) n.nodeValue = nv; } };
  var fixEl = function (e) {
    if (e.parentElement && skip(e.parentElement) && !/^(TEXTAREA|INPUT)$/.test(e.tagName)) return;
    ['placeholder', 'aria-label', 'title'].forEach(function (a) { var v = e.getAttribute(a), w = null; if (!v) return; if (Object.prototype.hasOwnProperty.call(A, v)) w = A[v]; else if (Object.prototype.hasOwnProperty.call(T, v)) w = T[v]; if (w != null && w !== v) e.setAttribute(a, w); });
  };
  var walk = function (root) {
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    fixEl(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) fixText(n); else fixEl(n); }
  };
  var start = function () {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') fixText(m.target);
        else if (m.type === 'attributes') fixEl(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
    var tt = { 'Get your free business page · Carvessa': 'Haga gratis la página de su negocio · Carvessa' }; if (tt[document.title]) document.title = tt[document.title];
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
