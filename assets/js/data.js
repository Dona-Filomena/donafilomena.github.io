/* ============================================================
   DOÑA FILOMENA · DATOS DEL SITIO
   ------------------------------------------------------------
   Único archivo que necesitas tocar para cambiar precios,
   productos, horarios o números de WhatsApp.

   La carta de la web es la del local Península. Fuente de
   productos y precios: carta oficial en PDF
   (assets/carta-dona-filomena.pdf, versión del 6-11-2026).
   "pedido" = marcado como lo más pedido en la carta o en ventas.

   - precio: número sin puntos (4500). null = "Consultar".
   - tags: "pedido", "casa", "economica", "nuevo"
   - pre (en la categoría): texto que se antepone al nombre en el
     carrito y en el WhatsApp ("Empanada de horno" + "Pino")
   - img: foto (opcional) en assets/img/...
   ============================================================ */

const LOCALES = {
  peninsula: {
    id: "peninsula",
    corto: "Península",
    nombre: "Doña Filomena Península",
    tipo: "Pizzería · Restaurant · Bar",
    direccion: "Filomena Valenzuela 298",
    zona: "Península de Iquique",
    whatsapp: "56999780334",
    telefono: "+56 9 9978 0334",
    llamadas: ["+56 9 7871 8675", "+56 9 9978 0334"],   // teléfonos para pedidos por llamada
    fijo: "(57) 231 1235",
    instagram: "donafilomenarestaurant",
    maps: "https://maps.app.goo.gl/HCWu1sZ8AzGHnCcf6",
    mapsEmbed: "https://www.google.com/maps?q=Do%C3%B1a%20Filomena%2C%20Filomena%20Valenzuela%20298%2C%20Iquique&output=embed",
    foto: "assets/img/fachada.webp",
    // horario por día (0 = domingo). [abre, cierra] "HH:MM". Después de medianoche: "25:00" = 01:00
    horario: {
      0: ["12:00", "24:00"], 1: ["12:00", "24:00"], 2: ["12:00", "24:00"], 3: ["12:00", "24:00"],
      4: ["12:00", "24:00"], 5: ["12:00", "25:00"], 6: ["12:00", "25:00"]
    },
    horarioTexto: [["Dom – Jue", "12:00 – 00:00"], ["Vie – Sáb", "12:00 – 01:00"]],
    entrega: ["delivery", "retiro"],
    notaDelivery: "Delivery gratis en Península · resto de Iquique $3.500",
    destacados: ["Terraza con música en vivo", "Zona infantil (ticket $3.000)", "Bar y Happy Hour", "Delivery gratis en Península"] /* después del verano: volver a agregar "Menú del día Lun–Jue" */
  },
  zofri: {
    id: "zofri",
    corto: "Zofri",
    nombre: "Doña Filomena Zofri",
    tipo: "En Mall Zofri · Pedidos para retiro",
    direccion: "Mall Zofri, Etapa 7",
    zona: "Zona Franca, Iquique",
    whatsapp: "56953426548",
    telefono: "+56 9 5342 6548",
    instagram: "donafilomenazofri",
    maps: "https://maps.google.com/?q=Mall%20Zofri%20Etapa%207%20Iquique",
    mapsEmbed: "https://www.google.com/maps?q=Mall%20Zofri%20Etapa%207%2C%20Iquique&output=embed",
    foto: "assets/img/zofri.webp",
    fotoPos: "center 45%",              // encuadre de la foto
    horario: {
      0: null, 1: ["11:00", "19:00"], 2: ["11:00", "19:00"], 3: ["11:00", "19:00"],
      4: ["11:00", "19:00"], 5: ["11:00", "19:00"], 6: ["11:00", "19:00"]
    },
    horarioTexto: [["Lun – Sáb", "11:00 – 19:00"], ["Domingo", "Cerrado"]],
    destacados: ["¿Trabajas en Zofri? Pide por WhatsApp y retira sin esperar", "Ideal para tu colación o tu día de compras"]
  }
};

/* ============================================================
   CIERRES ESPECIALES (feriados)
   - fecha: AAAA-MM-DD, hora de Chile. Ese día el local sale "Cerrado por <motivo>".
   - locales: ids de LOCALES que cierran ese día.
   - avisoDesde: desde qué día aparece el aviso arriba de la web.
   - Pasada la fecha, el aviso y el cierre se quitan solos.
   ============================================================ */
const CIERRES = [
  { fecha: "2026-12-25", motivo: "Navidad", locales: ["peninsula", "zofri"], avisoDesde: "2026-12-22" },
  { fecha: "2027-01-01", motivo: "Año Nuevo", locales: ["peninsula", "zofri"], avisoDesde: "2026-12-28" }
];

/* Happy Hour (Península) */
const HAPPY_HOUR = {
  dias: [1, 2, 3], desde: "13:00", hasta: "19:00",
  texto: "Lun – Mié · 13:00 a 19:00",
  promo: "Promos en sour, mojitos y destilados"
};

/* Cargos que se suman al pedido para llevar o con delivery (Península).
   - empaque: 0 = no se cobra en la web (solo en el restorán, a quien se lleva lo que le sobró)
   - cajaPizza: por cada pizza
   - deliveryFuera: despacho al resto de Iquique (en Península es gratis) */
const CARGOS = { empaque: 0, cajaPizza: 500, deliveryFuera: 3500 };

const CATEGORIAS = [
  { id: "ejecutivo", nombre: "Menú del día",        sub: "Lunes a jueves · 12:00 a 16:00", oculto: true }, /* fuera por el verano: quita oculto para volver a mostrarlo */
  { id: "fritas",    nombre: "Empanadas fritas",    sub: "Un 21 de Mayo sin empanadas no es 21 de Mayo. Y un día cualquiera, tampoco.", pre: "Empanada frita" },
  { id: "horno",     nombre: "Empanadas de horno",  sub: "La de pino es la más pedida de la casa", pre: "Empanada de horno" },
  { id: "sinenvidia",nombre: "Las Sin Envidia",     sub: "Nuestras empanadas de horno en formato para compartir… o no" },
  { id: "pizzas",    nombre: "Pizzas familiares",   sub: "Con nombres de nuestra tierra: Azapa, Cavancha, Huayquique, Matilla, la Pampa…", pre: "Pizza" },
  { id: "sandwich",  nombre: "Sándwiches",          sub: "Contundentes, como debe ser. Van con una porción de papas fritas", pre: "Sándwich" },
  { id: "tablas",    nombre: "Para compartir",      sub: "Al centro de la mesa" },
  { id: "entradas",  nombre: "Para empezar",        sub: "Lo primero que llega a la mesa y lo primero que desaparece" },
  { id: "ceviches",  nombre: "Ceviches",            sub: "Frescos, como los pide el Pacífico iquiqueño. Todos con leche de tigre" },
  { id: "gredas",    nombre: "Gredas",              sub: "Servidas hirviendo, como en la casa de la abuela" },
  { id: "pescados",  nombre: "Del mar",             sub: "Iquique mira al mar, y nuestra cocina también" },
  { id: "pastas",    nombre: "Risottos y pastas",   sub: "Del wok a la mesa" },
  { id: "carnes",    nombre: "De la tierra",        sub: "Para los que llegan con hambre de verdad" },
  { id: "ensaladas", nombre: "Ensaladas y agregados", sub: "Frescas, y los acompañamientos de siempre" },
  { id: "ninos",     nombre: "Para los niños",      sub: "Solo para niños menores de 10 años", pre: "Menú niños" },
  { id: "postres",   nombre: "Postres",             sub: "Pastelería artesanal, hecha para terminar bien" },
  { id: "cafe",      nombre: "Café y té",           sub: "Para la hora del té", bebida: true },
  { id: "jugos",     nombre: "Jugos y bebidas",     sub: "Naturales, preparados al momento", bebida: true },
  { id: "jarras",    nombre: "Jarras 1,5 L",        sub: "Para toda la mesa", bebida: true },
  { id: "schop",     nombre: "Schop y cervezas",    sub: "Bien heladas", bebida: true },
  { id: "mojitos",   nombre: "Mojitos",             sub: "Con Havana Club y hierba buena", bebida: true },
  { id: "sours",     nombre: "Sour y catedrales",   sub: "El sour en tamaño Doña Filomena", bebida: true },
  { id: "cocteles",  nombre: "Coctelería",          sub: "Firma de la casa: Filomena Pasión", bebida: true },
  { id: "vinos",     nombre: "Vinos y destilados",  sub: "Por copa, botella o en las rocas", bebida: true }
];

const MENU = [
  /* ---------- MENÚ DEL DÍA ---------- */
  { id: "me1", cat: "ejecutivo", nm: "Menú del día", precio: 14900, desc: "Entrada: empanada Sin Envidia al horno o consomé de ave. Fondo: plateada al jugo, salteado de pollo, fetuccini al pesto o boloñesa, o corvinilla a la plancha o frita. Bebestible: limonada o Sprite zero. Postre del día." },

  /* ---------- EMPANADAS FRITAS ---------- */
  { id: "ef1",  cat: "fritas", nm: "Camarón Queso",        precio: 4500, tags: ["pedido"], desc: "La frita más pedida" },
  { id: "ef8",  cat: "fritas", nm: "Pino de Marisco",      precio: 3400, desc: "Surtido de mariscos" },
  { id: "ef18", cat: "fritas", nm: "Queso",                precio: 2600, },
  { id: "ef2",  cat: "fritas", nm: "Camarón al Pil Pil",   precio: 4700 },
  { id: "ef3",  cat: "fritas", nm: "Loco Queso",           precio: 4500 },
  { id: "ef4",  cat: "fritas", nm: "Pulpo Queso",          precio: 4500 },
  { id: "ef5",  cat: "fritas", nm: "Jaiba Queso",          precio: 4200 },
  { id: "ef9",  cat: "fritas", nm: "Ceviche Queso",        precio: 3700, desc: "Ceviche de la casa: cebolla, cilantro, rocoto y pescado" },
  { id: "ef11", cat: "fritas", nm: "Mechada Queso",        precio: 3500 },
  { id: "ef14", cat: "fritas", nm: "Pastel de Choclo",     precio: 3500 },
  { id: "ef13", cat: "fritas", nm: "Ají de Gallina",       precio: 3300 },
  { id: "ef12", cat: "fritas", nm: "Longaniza Queso",      precio: 3300, desc: "Trozos de longaniza con queso" },
  { id: "ef17", cat: "fritas", nm: "Crema Pastelera de Choclo con Queso", precio: 3300 },
  { id: "ef10", cat: "fritas", nm: "Pino",                 precio: 3100, desc: "Carne picada" },
  { id: "ef24", cat: "fritas", nm: "Tilama",               precio: 3100, desc: "Queso de cabra, tomate y albahaca" },
  { id: "ef25", cat: "fritas", nm: "Pollo Queso",          precio: 3100 },
  { id: "ef15", cat: "fritas", nm: "Pollo Queso Champiñón", precio: 3100 },
  { id: "ef16", cat: "fritas", nm: "Carne Champiñón Queso", precio: 3100 },
  { id: "ef23", cat: "fritas", nm: "Pizza",                precio: 2900, desc: "Jamón, queso, tomate y aceitunas de Azapa" },
  { id: "ef22", cat: "fritas", nm: "Queso con Aceituna",   precio: 2800 },
  { id: "ef21", cat: "fritas", nm: "Jamón Queso",          precio: 2700 },
  { id: "ef19", cat: "fritas", nm: "Champiñón Queso",      precio: 2600 },
  { id: "ef20", cat: "fritas", nm: "Choclo Crema Queso",   precio: 2600 },

  /* ---------- EMPANADAS DE HORNO ---------- */
  { id: "eh1",  cat: "horno", nm: "Pino",                       precio: 3800, tags: ["pedido"], img: "assets/img/platos/empanadas-horno.webp", desc: "La más pedida de la casa" },
  { id: "eh2",  cat: "horno", nm: "Mechada Queso",              precio: 3800, },
  { id: "eh6",  cat: "horno", nm: "Ají de Gallina",             precio: 3800, },
  { id: "eh3",  cat: "horno", nm: "Pollo Queso",                precio: 3800 },
  { id: "eh5",  cat: "horno", nm: "Pastel de Choclo",           precio: 3800 },
  { id: "eh4",  cat: "horno", nm: "Pollo Queso Champiñón",      precio: 3800 },
  { id: "eh7",  cat: "horno", nm: "Crema Pastelera y Queso de Cabra", precio: 3800 },
  { id: "eh8",  cat: "horno", nm: "Queso",                      precio: 3300 },
  { id: "eh11", cat: "horno", nm: "Ostión al Pil Pil con Queso", precio: 5300 },
  { id: "eh9",  cat: "horno", nm: "Camarón al Pil Pil",         precio: 4900 },
  { id: "eh10", cat: "horno", nm: "Loco Queso",                 precio: 4900 },

  /* ---------- LAS SIN ENVIDIA ---------- */
  { id: "se0", cat: "sinenvidia", nm: "Promo 6 unidades",  precio: 11000, tags: ["economica"], img: "assets/img/platos/sin-envidia.webp", desc: "Mechada queso, ají de gallina, pastel de choclo, pollo queso, pino y queso" },
  { id: "se7", cat: "sinenvidia", nm: "Promo 12 unidades", precio: 22500, tags: ["economica"], desc: "Doce empanadas de horno para compartir" },
  { id: "se1", cat: "sinenvidia", nm: "Sin Envidia Pino",             precio: 2000, desc: "Carne picada en su versión al horno, más suave e intensa" },
  { id: "se2", cat: "sinenvidia", nm: "Sin Envidia Mechada Queso",    precio: 2000, desc: "Al horno, rellena de carne mechada con queso" },
  { id: "se3", cat: "sinenvidia", nm: "Sin Envidia Ají de Gallina",   precio: 2000, desc: "Ají de gallina horneado, reconfortante y con mucho sabor" },
  { id: "se4", cat: "sinenvidia", nm: "Sin Envidia Pastel de Choclo", precio: 2000, desc: "Pastel de choclo en su versión horneada" },
  { id: "se5", cat: "sinenvidia", nm: "Sin Envidia Pollo Queso",      precio: 2000, desc: "Horneada, con pollo y queso: un bocado sabroso" },
  { id: "se6", cat: "sinenvidia", nm: "Sin Envidia Queso",            precio: 2000, desc: "La clásica al horno, con queso derretido y masa suave" },

  /* ---------- PIZZAS FAMILIARES ---------- */
  { id: "pz2",  cat: "pizzas", nm: "Azapa",           precio: 19900, tags: ["pedido"], desc: "Tomate, aceitunas de Azapa, queso de cabra, albahaca y orégano" },
  { id: "pz6",  cat: "pizzas", nm: "Del Norte",       precio: 19900, desc: "Chorizo español, tocino, carne, aceitunas de Azapa y orégano" },
  { id: "pz15", cat: "pizzas", nm: "Napolitana",      precio: 18900, desc: "Tomate, queso, jamón cocido y aceituna" },
  { id: "pz1",  cat: "pizzas", nm: "Cavanchina",      precio: 19900, desc: "Tomate, camarón, parmesano, rúcula y orégano" },
  { id: "pz7",  cat: "pizzas", nm: "Paibizabay",      precio: 19900, desc: "Champiñones, morrón rojo, salame ahumado, palta y orégano" },
  { id: "pz5",  cat: "pizzas", nm: "Caleta de Queso", precio: 20900, desc: "Mantecoso, queso de cabra, mozzarella, parmesano y orégano" },
  { id: "pz4",  cat: "pizzas", nm: "La Ola",          precio: 20900, desc: "Camarón, pulpo, cebolla salteada y orégano" },
  { id: "pz3",  cat: "pizzas", nm: "Doña Filomena",   precio: 18900, desc: "Carne, mozzarella, pepinillo, choclo y orégano" },
  { id: "pz8",  cat: "pizzas", nm: "Huayquique",      precio: 18900, desc: "Tomate, pollo grillé, jamón cocido, piña y orégano" },
  { id: "pz11", cat: "pizzas", nm: "Matilla",         precio: 18900, desc: "Queso mantecoso, pepperoni, aceitunas de Azapa y orégano" },
  { id: "pz13", cat: "pizzas", nm: "Pampina",         precio: 18900, desc: "Carne, cebollín, morrón rojo, ají verde y orégano" },
  { id: "pz12", cat: "pizzas", nm: "De la Península", precio: 18900, desc: "Rúcula, tomate deshidratado, jamón serrano y orégano" },
  { id: "pz10", cat: "pizzas", nm: "Americana",       precio: 18900, desc: "Carne, jamón cocido, cuatro huevos fritos y orégano" },
  { id: "pz9",  cat: "pizzas", nm: "Mediterránea",    precio: 18900, desc: "Alcachofa, tomate, aceituna negra y jamón serrano" },
  { id: "pz14", cat: "pizzas", nm: "Verona",          precio: 18900, desc: "Queso de cabra, cebolla caramelizada, rúcula y tomate deshidratado" },
  { id: "pz16", cat: "pizzas", nm: "Vegetariana",     precio: 18000, desc: "Tomate deshidratado, champiñón, palta, quinoa y orégano" },
  { id: "pz17", cat: "pizzas", nm: "Arma tu pizza",   precio: 11000, desc: "Masa a la piedra familiar con salsa de tomate, queso mantecoso y orégano + los ingredientes que elijas (se suman al confirmar)" },

  /* ---------- SÁNDWICHES Y HAMBURGUESAS ---------- */
  { id: "sw10", cat: "sandwich", nm: "Italiano",                  precio: 9000, desc: "Carne de res, tomate, palta y mayonesa" },
  { id: "sw2",  cat: "sandwich", nm: "Hamburguesa Esmeralda",     precio: 9900, desc: "Casera rellena de queso, tomate, aros de cebolla crispy, lechuga y palta" },
  { id: "sw13", cat: "sandwich", nm: "Barros Luco",               precio: 8800, desc: "Carne de res y queso fundido" },
  { id: "sw1",  cat: "sandwich", nm: "Hamburguesa Doña Filomena", precio: 9900, desc: "Casera, rellena de queso, lechuga, tomate, palta y pepinillo" },
  { id: "sw3",  cat: "sandwich", nm: "Hamburguesa Vegetariana",   precio: 9900, desc: "De legumbres o quinoa, lechuga, tomate, palta y pepinillo" },
  { id: "sw4",  cat: "sandwich", nm: "Salmón de la Península",    precio: 9900, desc: "Salmón a la plancha, pepinillo dill, cebolla morada y mayonesa con ajo" },
  { id: "sw5",  cat: "sandwich", nm: "Reina Albacora",            precio: 9900, desc: "Albacora a la plancha, cebolla morada, aceitunas de Azapa y albahaca" },
  { id: "sw6",  cat: "sandwich", nm: "Kikirikí",                  precio: 9500, desc: "Pollo grillé, lechuga, tomate, albahaca y mayonesa" },
  { id: "sw7",  cat: "sandwich", nm: "Crispy",                    precio: 9500, desc: "Pollo apanado, queso fundido, cebolla morada, tomate y lechuga" },
  { id: "sw16", cat: "sandwich", nm: "Pacífico de reineta",       precio: 9500, desc: "Reineta apanada, lechuga, palta y mostaza" },
  { id: "sw18", cat: "sandwich", nm: "Dragón del Mar de reineta", precio: 9500, desc: "Reineta a la plancha, cebolla salteada, tomate y ají verde" },
  { id: "sw19", cat: "sandwich", nm: "Sándwich al plato",         precio: 9500 },
  { id: "sw8",  cat: "sandwich", nm: "Choapa",                    precio: 9200, desc: "Queso de cabra fundido, tomate, albahaca y aceitunas de Azapa" },
  { id: "sw9",  cat: "sandwich", nm: "Americano",                 precio: 9200, desc: "Carne de res, jamón, queso fundido y huevo frito" },
  { id: "sw11", cat: "sandwich", nm: "Chacarero",                 precio: 9000, desc: "Carne de res, tomate, porotos verdes y ají verde" },
  { id: "sw12", cat: "sandwich", nm: "Mechada Queso",             precio: 8900, desc: "Carne mechada con queso" },
  { id: "sw15", cat: "sandwich", nm: "Pacífico de corvinilla",    precio: 8700, desc: "Corvinilla apanada, lechuga, palta y mostaza" },
  { id: "sw17", cat: "sandwich", nm: "Dragón del Mar de corvinilla", precio: 8700, desc: "Corvinilla a la plancha, cebolla salteada, tomate y ají verde" },
  { id: "sw14", cat: "sandwich", nm: "Cavanchino",                precio: 8200, desc: "Lechuga, tomate, atún, cebolla morada y mayonesa" },

  /* ---------- PARA COMPARTIR ---------- */
  { id: "tb2",  cat: "tablas", nm: "Tabla Tres Carnes",       precio: 34000, tags: ["pedido"], img: "assets/img/platos/tabla-tres-carnes.webp", desc: "Carne salteada, pollo apanado y pescado frito, con papas doradas y salsa de la casa" },
  { id: "tb6",  cat: "tablas", nm: "Chorrillana para 2",      precio: 25200, desc: "Papas fritas, carne, pollo, chorizo, cebolla, pimentón y huevos fritos" },
  { id: "tb1",  cat: "tablas", nm: "Jardín del Mar",          precio: 42000, img: "assets/img/platos/jardin-del-mar.webp", desc: "Tabla caliente: calamar a la romana, perlán de pescado, ceviche a la parrilla, pulpo al pil pil, camarones al ajillo, papas doradas y pan de ajo" },
  { id: "tb3",  cat: "tablas", nm: "Chicharrón de Mariscos",  precio: 34000, desc: "Calamar, camarones, pulpo, pescado, perlán y salmón rebozados y fritos, con papas doradas y ensalada criolla. Para 3." },
  { id: "tb5",  cat: "tablas", nm: "Chorrillana para 4",      precio: 34000, desc: "Papas fritas, carne, pollo, chorizo, cebolla, pimentón y huevos fritos" },
  { id: "tb8",  cat: "tablas", nm: "Cheese Fries Mixto",      precio: 16000, desc: "Papas fritas con queso fundido, carne y pollo" },
  { id: "tb9",  cat: "tablas", nm: "Cheese Fries",            precio: 12000, desc: "Papas fritas, queso fundido, tocino ahumado crocante y cilantro. Para 2." },
  { id: "tb14", cat: "tablas", nm: "Cheese Fries Vegetariano", precio: 11000, desc: "Papas fritas con champiñones salteados y cebollín" },
  { id: "tb10", cat: "tablas", nm: "Tabla Perlán de Pescado", precio: 11000, desc: "Pescado apanado y salsa de la casa" },
  { id: "tb11", cat: "tablas", nm: "Tabla de Nuggets",        precio: 11000, desc: "Cortes de pollo apanado y salsa de la casa" },
  { id: "tb12", cat: "tablas", nm: "Rabas",                   precio: 9990, desc: "Perlán de calamar" },

  /* ---------- PARA EMPEZAR ---------- */
  { id: "pa2",  cat: "entradas", nm: "Pulpo a la Parrilla",   precio: 18500, tags: ["pedido"], img: "assets/img/platos/pulpo-parrilla.webp", desc: "En chimichurri de finas hierbas, con papas doradas" },
  { id: "cv12", cat: "entradas", nm: "Camarones al Ajillo o al Pil Pil", precio: 16900 },
  { id: "cv11", cat: "entradas", nm: "Camarones Apanados",    precio: 17900 },
  { id: "cv15", cat: "entradas", nm: "Camarones Parmesano",   precio: 15500 },
  { id: "cv13", cat: "entradas", nm: "Pulpo al Olivo",        precio: 16900 },
  { id: "cv16", cat: "entradas", nm: "Pulpo al Pil Pil",      precio: 17500 },
  { id: "cv18", cat: "entradas", nm: "Locos con Papas Mayo",  precio: 26000 },
  { id: "cv17", cat: "entradas", nm: "Locos con Mayo",        precio: 23000 },
  { id: "cv19", cat: "entradas", nm: "Locos en Salsa Verde",  precio: 23000 },
  { id: "cv9",  cat: "entradas", nm: "Carpaccio de Salmón",   precio: 17000, desc: "Delgados cortes en limoneta, con alcaparras, parmesano y pan de ajo" },
  { id: "cv10", cat: "entradas", nm: "Carpaccio de Pulpo",    precio: 17000, desc: "Delgados cortes en limoneta, con alcaparras, parmesano y pan de ajo" },
  { id: "cv20", cat: "entradas", nm: "Copa de Leche de Tigre", precio: 6900 },

  /* ---------- CEVICHES ---------- */
  { id: "cv2",  cat: "ceviches", nm: "Ceviche Peruano",                 precio: 17900, desc: "Dorado fresco marinado en limón sutil y leche de tigre, con cebolla morada y chicharrón de pescado" },
  { id: "cv8r", cat: "ceviches", nm: "Ceviche a lo Rico · reineta",     precio: 17900, tags: ["pedido"], img: "assets/img/platos/ceviche-a-lo-rico.webp", desc: "Pescado, pulpo, camarones, cilantro, apio, queso de cabra y cebolla morada" },
  { id: "cv8",  cat: "ceviches", nm: "Ceviche a lo Rico · corvinilla",  precio: 16900, img: "assets/img/platos/ceviche-a-lo-rico.webp", desc: "Pescado, pulpo, camarones, cilantro, apio, queso de cabra y cebolla morada" },
  { id: "cv3r", cat: "ceviches", nm: "Ceviche Puerto Perú · reineta",   precio: 17900, desc: "Pescado, choclo, camote, cebolla morada, rocoto, maíz serrano y cilantro" },
  { id: "cv3",  cat: "ceviches", nm: "Ceviche Puerto Perú · corvinilla", precio: 16900, desc: "Pescado, choclo, camote, cebolla morada, rocoto, maíz serrano y cilantro" },
  { id: "cv1r", cat: "ceviches", nm: "Ceviche Doña Filo · reineta",     precio: 16900, desc: "Pescado, papa cocida, tomate, ají verde, cebolla morada y palta" },
  { id: "cv1",  cat: "ceviches", nm: "Ceviche Doña Filo · corvinilla",  precio: 15900, desc: "Pescado, papa cocida, tomate, ají verde, cebolla morada y palta" },
  { id: "cv4r", cat: "ceviches", nm: "Ceviche de Pica · reineta",       precio: 17900, desc: "Pescado, maracuyá y cebolla morada, con tomate, mango, cilantro, papa cocida y ají verde" },
  { id: "cv4",  cat: "ceviches", nm: "Ceviche de Pica · corvinilla",    precio: 15900, desc: "Pescado, maracuyá y cebolla morada, con tomate, mango, cilantro, papa cocida y ají verde" },
  { id: "cv7r", cat: "ceviches", nm: "Ceviche a la Parrilla · reineta", precio: 17900, desc: "Aderezado con ají amarillo y asado en hojas de choclo; con papa, camote, choclo, cebolla morada, maíz serrano y cilantro" },
  { id: "cv7",  cat: "ceviches", nm: "Ceviche a la Parrilla · corvinilla", precio: 16900, desc: "Aderezado con ají amarillo y asado en hojas de choclo; con papa, camote, choclo, cebolla morada, maíz serrano y cilantro" },
  { id: "cv6",  cat: "ceviches", nm: "Ceviche Pichidangui",             precio: 16900, desc: "Salmón, apio, palta, cebolla morada y cilantro, con pan de ajo" },
  { id: "cv5",  cat: "ceviches", nm: "Ceviche Costanera",               precio: 16900, desc: "Pulpo, camarón, apio, queso de cabra, cebolla morada y cilantro" },
  { id: "tb4",  cat: "ceviches", nm: "Trilogía de Ceviches",            precio: 33000, desc: "Elige tus tres ceviches preferidos, con pan de ajo y salsa de la casa" },

  /* ---------- GREDAS ---------- */
  { id: "gr5",  cat: "gredas", nm: "Paila Marina",       precio: 14000, },
  { id: "gr1",  cat: "gredas", nm: "Pastel de Choclo",   precio: 13000, },
  { id: "gr2",  cat: "gredas", nm: "Pastel de Jaiba",    precio: 15000, },
  { id: "gr3",  cat: "gredas", nm: "Pastel de Papas",    precio: 15500, img: "assets/img/platos/pastel-de-papas.webp" },
  { id: "gr8",  cat: "gredas", nm: "Chupe de Marisco o Camarón",   precio: 15000 },
  { id: "gr6",  cat: "gredas", nm: "Chupe de Pulpo",     precio: 16000 },
  { id: "gr4",  cat: "gredas", nm: "Caldillo de Congrio", precio: 15000 },
  { id: "gr9",  cat: "gredas", nm: "Picante de Marisco o Camarón", precio: 15500 },
  { id: "gr7",  cat: "gredas", nm: "Picante de Pulpo",   precio: 16000 },
  { id: "gr10", cat: "gredas", nm: "Consomé de Ave",     precio: 6600 },

  /* ---------- DEL MAR ---------- */
  { id: "p3",  cat: "pescados", nm: "Salmón a la Plancha",          precio: 19000, desc: "Con una guarnición a elección" },
  { id: "p10", cat: "pescados", nm: "Dorado a la Plancha",          precio: 20000, desc: "Con una guarnición a elección" },
  { id: "p1",  cat: "pescados", nm: "Reineta Frita o a la Plancha", precio: 18500, desc: "Con una guarnición a elección" },
  { id: "p2",  cat: "pescados", nm: "Reineta de la Casa",           precio: 19000, desc: "A la plancha, cubierta con papa rosti y tocino, con ensalada verde" },
  { id: "p9",  cat: "pescados", nm: "Albacora Frita o a la Plancha", precio: 19500, desc: "Con una guarnición a elección" },
  { id: "p5",  cat: "pescados", nm: "Corvina de la Casa",           precio: 20000, desc: "A la plancha, cubierta con papa rosti y tocino, con ensalada verde" },
  { id: "p6",  cat: "pescados", nm: "Corvinilla Frita o a la Plancha", precio: 16000, desc: "Con una guarnición a elección" },
  { id: "p7",  cat: "pescados", nm: "Corvinilla de la Casa",        precio: 16900, desc: "A la plancha, cubierta con papa rosti y tocino, con ensalada verde" },
  { id: "p8",  cat: "pescados", nm: "Congrio Medallón Frito",       precio: 19500, img: "assets/img/platos/congrio-frito.webp" },
  { id: "p15", cat: "pescados", nm: "Dorado Mandíbula",             precio: 19000, desc: "Apanado, relleno de jamón y queso, con salsa de cilantro, ajo y mantequilla" },
  { id: "p14", cat: "pescados", nm: "Papillote al Vapor",           precio: 20000, desc: "Salmón, reineta, albacora o dorado con camarones, tomate y cebolla en crema, vino blanco y cilantro. Con una guarnición a elección" },
  { id: "p12", cat: "pescados", nm: "Pescado a lo Pobre",           precio: 22000 },
  { id: "p16", cat: "pescados", nm: "Pescado con Fetuccini",        precio: 25000 },
  { id: "p17", cat: "pescados", nm: "Bajo en Calorías de Corvinilla", precio: 18000, desc: "Corvinilla a la plancha con lechuga, tomate, huevo duro, choclo, palta y arroz" },
  { id: "p13", cat: "pescados", nm: "Perlán de Reineta",            precio: 14500 },

  /* ---------- RISOTTOS Y PASTAS ---------- */
  { id: "pa11", cat: "pastas", nm: "Fetuccini a Elección",     precio: 15500, desc: "Boloñesa, pesto, alfredo, verduras o huancaína" },
  { id: "pa8",  cat: "pastas", nm: "Fetuccini Margarita",      precio: 16000, desc: "Salsa blanca y surtido de mariscos" },
  { id: "pa1",  cat: "pastas", nm: "Pulpo Teriyaki con Risotto Picante", precio: 22500, img: "assets/img/platos/pulpo-teriyaki.webp", desc: "Risotto picante coronado con pulpo a la parrilla bañado en salsa teriyaki" },
  { id: "pa3",  cat: "pastas", nm: "Lasaña",                   precio: 17500, img: "assets/img/platos/lasana.webp", desc: "Vegetariana o boloñesa" },
  { id: "pa4",  cat: "pastas", nm: "Fetuccini Especial",       precio: 20000, desc: "Camarón, salmón y calamar" },
  { id: "pa5",  cat: "pastas", nm: "Risotto Especial",         precio: 20000, desc: "Camarón, salmón y calamar" },
  { id: "pa6",  cat: "pastas", nm: "Risotto Mixto",            precio: 18000, desc: "Dos ingredientes a elección: pollo, carne salteada, champiñón, queso, camarón o salmón" },
  { id: "pa9",  cat: "pastas", nm: "Risotto Clásico o Margarita", precio: 16000, desc: "Clásico de champiñón y queso, o margarita con surtido de mariscos" },

  /* ---------- DE LA TIERRA + PARRILLADAS ---------- */
  { id: "cr8",  cat: "carnes", nm: "Lomo Vetado",               precio: 16900, desc: "Con una guarnición a elección" },
  { id: "cr13", cat: "carnes", nm: "Pollo Grillé",              precio: 16000, desc: "Pechuga a la plancha con una guarnición a elección" },
  { id: "cr5",  cat: "carnes", nm: "Lomo Salteado",             precio: 20000, tags: ["pedido"], img: "assets/img/platos/lomo-salteado.webp", desc: "Cortes de carne de res, cebolla, tomate y pimentón salteados, con papas fritas y arroz" },
  { id: "cr3",  cat: "carnes", nm: "Lomo Vetado a lo Pobre",    precio: 22000, desc: "A la plancha, con arroz, cebolla salteada, huevo frito y papas fritas" },
  { id: "cr7",  cat: "carnes", nm: "Lomo Vetado a lo Rico",     precio: 18000, desc: "Con tocino ahumado, ensalada de hojas verdes y palta" },
  { id: "cr21", cat: "carnes", nm: "Lomo Vetado Doña Filomena", precio: 19900 },
  { id: "cr4",  cat: "carnes", nm: "Lomo Vetado con Fetuccini", precio: 25000, img: "assets/img/platos/lomo-fetuccini.webp", desc: "Con salsa a elección: alfredo, pesto o boloñesa" },
  { id: "cr22", cat: "carnes", nm: "Lomo Salteado con Fetuccini", precio: 25000, desc: "Con salsa alfredo, pesto o huancaína" },
  { id: "cr23", cat: "carnes", nm: "Risotto con Lomo",          precio: 26000 },
  { id: "cr2",  cat: "carnes", nm: "Lomo Tilama",               precio: 19000, desc: "Con queso de cabra fundido, champiñones al ajillo y papas rústicas con albahaca" },
  { id: "cr6",  cat: "carnes", nm: "Lomo con Papas Boulangère", precio: 19000, desc: "Lomo vetado a la plancha con papas chips salteadas con cebolla, morrón, tocino, orégano y crema" },
  { id: "cr1",  cat: "carnes", nm: "Filete Doña Filomena",      precio: 19900, desc: "Filete de res sobre reducción de vino tinto, con papas a la crema y crispy de tocino" },
  { id: "cr24", cat: "carnes", nm: "Filete con Agregado",       precio: 18000 },
  { id: "cr10", cat: "carnes", nm: "Plateada al Jugo",          precio: 16000, desc: "Clásico chileno a la olla, con puré al merkén o puré tradicional" },
  { id: "cr9",  cat: "carnes", nm: "Pollo a lo Pobre",          precio: 20000, desc: "Pechuga a la plancha con arroz, cebolla salteada, huevo frito y papas fritas" },
  { id: "cr11", cat: "carnes", nm: "Salteado de Carne",         precio: 16900, desc: "Carne de res (asiento), cebolla, tomate y pimentón salteados, con papas fritas y arroz" },
  { id: "cr12", cat: "carnes", nm: "Salteado de Pollo",         precio: 15900, desc: "Pollo, cebolla, tomate y pimentón salteados, con papas fritas y arroz" },
  { id: "cr16", cat: "carnes", nm: "Chuleta de Cerdo con Salsa de Champiñón", precio: 16900, desc: "Chuleta centro en salsa de champiñones, con una guarnición a elección" },
  { id: "cr15", cat: "carnes", nm: "Milanesa de Carne o de Pollo", precio: 17000, desc: "Con una guarnición a elección: ensalada chilena, papas fritas, arroz o puré" },
  { id: "cr14", cat: "carnes", nm: "Escalopa Kayser de Carne o de Pollo", precio: 18000, desc: "Rellena de queso mantecoso y jamón, con una guarnición a elección" },
  { id: "cr25", cat: "carnes", nm: "Bajo en Calorías de Pollo", precio: 18000, desc: "Pollo a la plancha con lechuga, tomate, huevo duro, choclo, palta y arroz" },
  { id: "cr17", cat: "carnes", nm: "Parrillada para 2",         precio: 54900, desc: "2 cortes de lomo vetado, 2 de pechuga de pollo, 2 prietas, 2 longanizas de Chillán y chunchules. Incluye 2 agregados" },
  { id: "cr18", cat: "carnes", nm: "Parrillada para 3",         precio: 65900, desc: "3 cortes de lomo vetado, 3 de pechuga de pollo, 3 prietas, 3 longanizas de Chillán y chunchules. Incluye 2 agregados" },
  { id: "cr19", cat: "carnes", nm: "Parrillada para 4",         precio: 82500, desc: "4 cortes de lomo vetado, 4 de pechuga de pollo, 4 prietas, 4 longanizas de Chillán y chunchules. Incluye 2 agregados" },
  { id: "cr20", cat: "carnes", nm: "Parrillada Premium",        precio: 88000, img: "assets/img/platos/parrillada.webp", desc: "Para 4: lomo vetado, chuletas de cerdo, pollo, longanizas, prietas y chunchules. Incluye 2 agregados y papas cocidas" },

  /* ---------- ENSALADAS Y AGREGADOS ---------- */
  { id: "en5",  cat: "ensaladas", nm: "César Valenzuela",     precio: 10000, desc: "Salsa césar, pollo grillé, crutones y parmesano" },
  { id: "en1",  cat: "ensaladas", nm: "Marinera",             precio: 13000, img: "assets/img/platos/ensalada-marinera.webp", desc: "Salmón marinado, camarones, espinaca, palta y aceitunas" },
  { id: "en9",  cat: "ensaladas", nm: "César con Camarones",  precio: 15000 },
  { id: "en2",  cat: "ensaladas", nm: "Alianza",              precio: 12000, img: "assets/img/platos/ensalada-alianza.webp", desc: "Timbal de quinoa con palta y camarones salteados" },
  { id: "en3",  cat: "ensaladas", nm: "Del Huerto",           precio: 11000, img: "assets/img/platos/ensalada-del-huerto.webp", desc: "Lechuga, palta, tomate, palmito, queso de cabra, champiñón y albahaca" },
  { id: "en4",  cat: "ensaladas", nm: "Roquefort",            precio: 11000, desc: "Palta, roquefort, pollo grillé, tomate y aceitunas" },
  { id: "en7",  cat: "ensaladas", nm: "Corazón Los Vilos",    precio: 10000, desc: "Tomate, queso de cabra, albahaca y aceitunas de Azapa" },
  { id: "en6",  cat: "ensaladas", nm: "Palo Buque",           precio: 10000, desc: "Atún, rúcula, palta, nueces y champiñón" },
  { id: "en8",  cat: "ensaladas", nm: "Surtida",              precio: 8000, desc: "Lechuga, palmito, espárragos, tomate, apio y palta" },
  { id: "en11", cat: "ensaladas", nm: "Apio, Tomate y Palta", precio: 6200 },
  { id: "en10", cat: "ensaladas", nm: "Palta",                precio: 6000 },
  { id: "en12", cat: "ensaladas", nm: "Chilena, Apio Palta, Tomate o Verde", precio: 5800 },
  { id: "tb13", cat: "ensaladas", nm: "Papas Fritas",         precio: 5200 },
  { id: "ag1",  cat: "ensaladas", nm: "Papas Doradas o Papa Rústica", precio: 4900 },
  { id: "ag2",  cat: "ensaladas", nm: "Papas Mayo",           precio: 4500 },
  { id: "ag3",  cat: "ensaladas", nm: "Puré",                 precio: 3800 },
  { id: "ag4",  cat: "ensaladas", nm: "Arroz",                precio: 2900 },
  { id: "ag5",  cat: "ensaladas", nm: "Pan de Ajo o Camote",  precio: 2000 },

  /* ---------- PARA LOS NIÑOS ---------- */
  { id: "ni1", cat: "ninos", nm: "Nuggets",       precio: 6900, desc: "Seis nuggets con arroz o papas fritas" },
  { id: "ni2", cat: "ninos", nm: "Brochetas",     precio: 6900, desc: "Pollo y vienesa con arroz o papas fritas" },
  { id: "ni3", cat: "ninos", nm: "Fetuccini",     precio: 6900, desc: "Alfredo, boloñesa o pesto" },
  { id: "ni4", cat: "ninos", nm: "Hamburguesa",   precio: 6900, desc: "Hamburguesa casera con tomate, lechuga, queso mantecoso y papas fritas" },

  /* ---------- POSTRES ---------- */
  { id: "po3",  cat: "postres", nm: "Porción de Torta",        precio: 4900, tags: ["pedido"], img: "assets/img/postres.webp", desc: "Amor, chocolate especial, moka, italiana, alpina, 7 sabores, zanahoria nuez, tres leches o tiramisú" },
  { id: "po10", cat: "postres", nm: "Pie de Limón",            precio: 4500, },
  { id: "po9",  cat: "postres", nm: "Cheesecake",              precio: 4500, desc: "Frutos rojos o maracuyá" },
  { id: "po1",  cat: "postres", nm: "Copa de Postre Tres Leches", precio: 4900, img: "assets/img/platos/tres-leches.webp" },
  { id: "po2",  cat: "postres", nm: "Copa de Postre Tiramisú", precio: 4900, img: "assets/img/platos/tiramisu.webp" },
  { id: "po5",  cat: "postres", nm: "Brownie con Helado",      precio: 4900 },
  { id: "po4",  cat: "postres", nm: "Panqueque Celestino",     precio: 4900, desc: "Relleno de manjar, con una bola de helado" },
  { id: "po8",  cat: "postres", nm: "Copa de Helado",          precio: 4700, desc: "Tres copos de helado (frutilla, vainilla y chocolate) con salsa de chocolate" },
  { id: "po11", cat: "postres", nm: "Pote de Tres Leches",     precio: 3900, desc: "Para llevar" },
  { id: "po12", cat: "postres", nm: "Pote de Tiramisú",        precio: 3900, desc: "Para llevar" },
  { id: "po13", cat: "postres", nm: "Kuchen de Manzana o Durazno", precio: 3500 },
  { id: "po14", cat: "postres", nm: "Postre de la Casa",       precio: 2500 },
  { id: "po15", cat: "postres", nm: "Mini Mil Hojas",          precio: 2000, img: "assets/img/platos/mini-mil-hojas.webp" },
  { id: "po16", cat: "postres", nm: "Chilenitos",              precio: 1600 },
  { id: "po18", cat: "postres", nm: "Profiterol",              precio: 1000 },
  { id: "po17", cat: "postres", nm: "Alfajor de Chocolate",    precio: 1000 },

  /* ---------- CAFÉ Y TÉ ---------- */
  { id: "cf8",  cat: "cafe", nm: "Té de Hoja",       precio: 2900, img: "assets/img/bebidas/te-2.webp" },
  { id: "cf2",  cat: "cafe", nm: "Café Americano",   precio: 3300, img: "assets/img/bebidas/americano-1.webp", desc: "Café de grano" },
  { id: "cf3",  cat: "cafe", nm: "Café Espresso",    precio: 3000, img: "assets/img/bebidas/espresso-2.webp", desc: "Café de grano" },
  { id: "cf1",  cat: "cafe", nm: "Espresso Doble",   precio: 3600, img: "assets/img/bebidas/espresso-2.webp" },
  { id: "cf4",  cat: "cafe", nm: "Cappuccino",       precio: 3000, img: "assets/img/bebidas/cappuccino-2.webp" },
  { id: "cf5",  cat: "cafe", nm: "Latte",            precio: 3000, img: "assets/img/bebidas/latte.webp" },
  { id: "cf6",  cat: "cafe", nm: "Mokaccino",        precio: 3000, img: "assets/img/bebidas/mocaccino.webp" },
  { id: "po6",  cat: "cafe", nm: "Café Helado",      precio: 4900, img: "assets/img/platos/cafe-helado.webp" },
  { id: "cf9",  cat: "cafe", nm: "Té de Hierbas",    precio: 2900, img: "assets/img/bebidas/te-2.webp" },
  { id: "cf10", cat: "cafe", nm: "Nescafé grande",   precio: 3000 },
  { id: "cf11", cat: "cafe", nm: "Nescafé chico",    precio: 2200 },

  /* ---------- JUGOS Y BEBIDAS ---------- */
  { id: "b1",  cat: "jugos", nm: "Jugo de Mango",              precio: 4200, img: "assets/img/platos/jugo-mango.webp" },
  { id: "b5",  cat: "jugos", nm: "Limonada Menta Jengibre",    precio: 4200, img: "assets/img/bebidas/limonada-menta-2.webp" },
  { id: "b17", cat: "jugos", nm: "Jugo de Maracuyá",           precio: 4200, img: "assets/img/bebidas/maracuya-1.webp" },
  { id: "b19", cat: "jugos", nm: "Chicha Morada", precio: 4000, img: "assets/img/platos/chicha-morada.webp", desc: "Maíz morado, clavo de olor, manzana verde, piña y anís estrellado" },
  { id: "b20", cat: "jugos", nm: "Blue Frozen", precio: 4200, img: "assets/img/platos/blue-frozen.webp", desc: "Hielo frappé, zumo de limón, una gota de curaçao, menta y hierba buena" },
  { id: "b13", cat: "jugos", nm: "Tres Marías",                precio: 4200, desc: "Manzana, mango y maracuyá" },
  { id: "b14", cat: "jugos", nm: "San Luis",                   precio: 4200, img: "assets/img/bebidas/pepino-3.webp", desc: "Pepino, limón y menta" },
  { id: "b18", cat: "jugos", nm: "Abrazote",                   precio: 4200, img: "assets/img/bebidas/arandano-2.webp", desc: "Arándanos, manzana y leche condensada" },
  { id: "b2",  cat: "jugos", nm: "Jugo de Piña, Frutilla o Sandía", precio: 4000 },
  { id: "b3",  cat: "jugos", nm: "Jugo con Leche, Mixto o Mango Mixto", precio: 4400, img: "assets/img/bebidas/batido-1.webp" },
  { id: "b4",  cat: "jugos", nm: "Limonada Tradicional",       precio: 4000, img: "assets/img/bebidas/limonada-menta-3.webp" },
  { id: "b8",  cat: "jugos", nm: "Bebida lata 350 cc",         precio: 2900, img: "assets/img/platos/bebidas-lata.webp", desc: "Coca-Cola, Fanta, Sprite, Ginger Ale, Bilz, Pap, Pepsi (normal o zero) o agua tónica" },
  { id: "b9",  cat: "jugos", nm: "Agua con o sin gas",         precio: 2900 },
  { id: "b11", cat: "jugos", nm: "Red Bull",                   precio: 2800, img: "assets/img/platos/red-bull.webp", desc: "Normal, sandía o yellow" },

  /* ---------- JARRAS 1,5 L ---------- */
  { id: "j3",  cat: "jarras", nm: "Jarra Limonada Menta Jengibre", precio: 16000, },
  { id: "j13", cat: "jarras", nm: "Jarra Limonada",            precio: 15500, img: "assets/img/bebidas/jarra-limonada-3.webp" },
  { id: "j1",  cat: "jarras", nm: "Jarra de Jugo Natural",     precio: 16500, img: "assets/img/platos/jarra-jugo.webp", desc: "Piña, maracuyá, Tres Marías, sandía o frutilla" },
  { id: "j2",  cat: "jarras", nm: "Jarra de Mango",            precio: 17000, desc: "Jugo natural de mango de Pica" },
  { id: "j7",  cat: "jarras", nm: "Jarra de Sangría",          precio: 18000, img: "assets/img/platos/sangria.webp", desc: "Vino tinto, coñac, naranja, limón, durazno, manzana y canela" },
  { id: "j11", cat: "jarras", nm: "Jarra de Pisco Sour",       precio: 30000, img: "assets/img/platos/jarra-pisco-sour.webp", desc: "Pisco Tabernero, limón y azúcar flor" },

  /* ---------- SCHOP Y CERVEZAS ---------- */
  { id: "c17", cat: "schop", nm: "Schop Estela 500 cc",        precio: 5500, img: "assets/img/bebidas/schop.webp" },
  { id: "c16", cat: "schop", nm: "Schop Calafate 500 cc",      precio: 6500, img: "assets/img/bebidas/cerveza-ambar-3.webp" },
  { id: "c15", cat: "schop", nm: "Schop Torobayo 500 cc",      precio: 6500, img: "assets/img/platos/schop-torobayo.webp" },
  { id: "c18", cat: "schop", nm: "Schop Royal o Budweiser 500 cc", precio: 5500, img: "assets/img/bebidas/schop.webp" },
  { id: "c19", cat: "schop", nm: "Schop Corona 500 cc",        precio: 6500, img: "assets/img/bebidas/schop-3.webp" },
  { id: "c20", cat: "schop", nm: "Schop XL 1000 cc Estela",    precio: 10500, img: "assets/img/bebidas/schop.webp" },
  { id: "c21", cat: "schop", nm: "Schop XL 1000 cc Royal",     precio: 12000, img: "assets/img/bebidas/schop.webp" },
  { id: "c12", cat: "schop", nm: "Schop XL 1000 cc Calafate, Torobayo o Corona", precio: 13000, img: "assets/img/bebidas/cerveza-ambar-3.webp" },
  { id: "c3",  cat: "schop", nm: "Kunstmann Torobayo 330 cc",  precio: 4000, img: "assets/img/bebidas/cerveza-ambar-3.webp" },
  { id: "c1",  cat: "schop", nm: "Austral Calafate, Corona o Sol 330 cc", precio: 3800 },
  { id: "c7",  cat: "schop", nm: "Sin alcohol: Kunstmann o Corona", precio: 3800 },
  { id: "c8",  cat: "schop", nm: "Heineken 0.0",               precio: 3500 },
  { id: "c10", cat: "schop", nm: "Vaso michelado",             precio: 1500, img: "assets/img/platos/michelada.webp", desc: "Zumo de limón, merkén, sal, tabasco y salsa inglesa" },
  { id: "c9",  cat: "schop", nm: "Vaso chelado",               precio: 1300, desc: "Zumo de limón y sal en el borde del vaso" },

  /* ---------- MOJITOS ---------- */
  { id: "mj2", cat: "mojitos", nm: "Mojito de Sabores", precio: 8000, tags: ["pedido"], img: "assets/img/platos/mojito-frutilla.webp", desc: "Mango, maracuyá, frutos rojos o manzana jengibre" },
  { id: "mj3", cat: "mojitos", nm: "Mojito Cubano",     precio: 8000, img: "assets/img/bebidas/mojito.webp", desc: "Havana Club, limón macerado, hierba buena y azúcar flor" },
  { id: "mj7", cat: "mojitos", nm: "Mojito Honey",      precio: 9000, img: "assets/img/bebidas/mojito-2.webp", desc: "Jack Daniel's Honey, limón macerado, maracuyá, hierba buena y azúcar flor" },
  { id: "mj6", cat: "mojitos", nm: "Mojito Jäger",      precio: 9000, img: "assets/img/bebidas/mojito-2.webp", desc: "Jägermeister, limón macerado, hierba buena y azúcar flor" },
  { id: "mj8", cat: "mojitos", nm: "Mojito Irlandés",   precio: 9000 },
  { id: "mj4", cat: "mojitos", nm: "Mojito de Cerveza", precio: 11000, desc: "Havana Club, limón macerado, cerveza Coronita, hierba buena y azúcar flor" },
  { id: "mj5", cat: "mojitos", nm: "Mojito Espumante",  precio: 11000 },

  /* ---------- SOUR Y CATEDRALES ---------- */
  { id: "so7",  cat: "sours", nm: "Pisco Sour Peruano (Barsol)", precio: 6500, tags: ["pedido"], img: "assets/img/platos/pisco-sour.webp" },
  { id: "so12", cat: "sours", nm: "Catedral Peruano (Barsol)",  precio: 11000, },
  { id: "so1",  cat: "sours", nm: "Sour de la Casa Doña Filomena", precio: 7000, tags: ["casa"], desc: "Pisco macerado en granadina, toque de maracuyá y hierba buena" },
  { id: "so8",  cat: "sours", nm: "Pisco Sour Nacional",        precio: 5500, img: "assets/img/bebidas/pisco-sour.webp" },
  { id: "so4",  cat: "sours", nm: "Sour Macerado",              precio: 6000, img: "assets/img/bebidas/pisco-sour.webp", desc: "Pisco quebranta macerado; consulta los sabores" },
  { id: "so5",  cat: "sours", nm: "Mango Sour",                 precio: 6500, img: "assets/img/bebidas/mango-sour-2.webp" },
  { id: "so6",  cat: "sours", nm: "Maracuyá Sour",              precio: 6500 },
  { id: "so10", cat: "sours", nm: "Amaretto Sour",              precio: 5500, img: "assets/img/bebidas/amaretto-sour-3.webp", desc: "Amaretto, jugo de limón y azúcar flor" },
  { id: "so13", cat: "sours", nm: "Chardonnay Sour",            precio: 5500, desc: "Chardonnay, jugo de limón y goma" },
  { id: "so9",  cat: "sours", nm: "Whisky Sour Jack Daniel's",  precio: 7500, img: "assets/img/bebidas/whisky-sour.webp" },
  { id: "so14", cat: "sours", nm: "Pisco Sour Ocucaje",         precio: 8000, img: "assets/img/bebidas/pisco-sour.webp" },
  { id: "ct5",  cat: "sours", nm: "Macerado de Maíz Morado",    precio: 8500, img: "assets/img/platos/macerado-maiz-morado.webp" },
  { id: "so11", cat: "sours", nm: "Catedral Nacional",          precio: 10000 },
  { id: "so3",  cat: "sours", nm: "Catedral Macerado, Mango u Horcón Quemado", precio: 12500 },
  { id: "so15", cat: "sours", nm: "Catedral Ocucaje",           precio: 14500 },
  { id: "so16", cat: "sours", nm: "Catedral Pisco Waqar",       precio: 16000 },
  { id: "so17", cat: "sours", nm: "Catedral Aldabas de Portón o Tololo", precio: 17000 },

  /* ---------- COCTELERÍA ---------- */
  { id: "ct1",  cat: "cocteles", nm: "Filomena Pasión",   precio: 10000, tags: ["casa"], img: "assets/img/platos/filomena-pasion.webp", desc: "El cóctel de la casa: Mal Paso, Malibú, licor de melón, maracuyá y limón" },
  { id: "ct3",  cat: "cocteles", nm: "Tinto Cavancha",    precio: 7500,  img: "assets/img/platos/tinto-cavancha.webp", desc: "Vino tinto, vodka, Sprite, limón y frutos dulces" },
  { id: "ct8",  cat: "cocteles", nm: "Ramazzotti",        precio: 7500,  img: "assets/img/platos/ramazzotti.webp", desc: "Ramazzotti, naranja y espumante brut" },
  { id: "ct6",  cat: "cocteles", nm: "Marilyn Monroe",    precio: 9500,  img: "assets/img/platos/marilyn-monroe.webp", desc: "Vodka, piña o frutilla, leche condensada y crema de coco" },
  { id: "ct4",  cat: "cocteles", nm: "El Santo",          precio: 8500,  desc: "Absolut Pears, pepino, maracuyá y St. Germain", img: "assets/img/bebidas/el-santo.webp" },
  { id: "ct7",  cat: "cocteles", nm: "Piña Colada",       precio: 8000,  img: "assets/img/platos/pina-colada.webp", desc: "Ron blanco, fruta a elección, crema de coco y leche condensada" },
  { id: "ct19", cat: "cocteles", nm: "Aperol Mara",       precio: 7500,  desc: "Aperol, espumante brut y maracuyá", img: "assets/img/platos/aperol-mara.webp" },
  { id: "ct14", cat: "cocteles", nm: "Caipiriña",         precio: 7500, img: "assets/img/bebidas/caipirinha.webp" },
  { id: "ct15", cat: "cocteles", nm: "Negroni",           precio: 7500, desc: "Ginebra, Campari y vermouth rojo dulce" },
  { id: "ct20", cat: "cocteles", nm: "Ruso Blanco",       precio: 7500, img: "assets/img/platos/ruso-blanco.webp", desc: "Vodka, licor de café y crema fresca" },
  { id: "ct2",  cat: "cocteles", nm: "Romeo",             precio: 7000,  img: "assets/img/platos/romeo.webp", desc: "Blue rasp, curaçao, licor de saúco, limón y el secreto de la casa" },
  { id: "ct11", cat: "cocteles", nm: "Margarita Frozen",  precio: 7000,  img: "assets/img/platos/margarita-frozen-local.webp" },
  { id: "ct21", cat: "cocteles", nm: "Daiquiri Frozen de Frutilla", precio: 7000, img: "assets/img/platos/daiquiri-frutilla.webp" },
  { id: "ct16", cat: "cocteles", nm: "Mai Tai",           precio: 7000, img: "assets/img/bebidas/mai-tai.webp", desc: "Ron blanco y oscuro, jugos de naranja, piña y limón, y granadina" },
  { id: "ct9",  cat: "cocteles", nm: "Pantera Rosa",      precio: 7000,  img: "assets/img/platos/pantera-rosa-local.webp", desc: "Crema, vodka, piña y granadina" },
  { id: "ct10", cat: "cocteles", nm: "Bloody Mary",       precio: 7000,  img: "assets/img/platos/bloody-mary.webp", desc: "Vodka, jugo de tomate, limón, salsa inglesa, tabasco, apio y pimienta" },
  { id: "ct13", cat: "cocteles", nm: "Aperol Spritz",     precio: 6500, img: "assets/img/platos/aperol-spritz.webp", desc: "Aperol, rodajas de naranja y espumante brut" },
  { id: "ct17", cat: "cocteles", nm: "Tequila Margarita", precio: 6500, img: "assets/img/platos/tequila-margarita.webp", desc: "Tequila, triple sec, jugo de limón y goma" },
  { id: "ct22", cat: "cocteles", nm: "Cosmopolitan",      precio: 6500, img: "assets/img/bebidas/cosmopolitan.webp", desc: "Vodka, Cointreau, jugo de limón y jugo de arándano" },
  { id: "ct23", cat: "cocteles", nm: "Tom Collins",       precio: 6500, img: "assets/img/bebidas/tom-collins-1.webp", desc: "Gin, goma, limón y soda" },
  { id: "ct24", cat: "cocteles", nm: "Tequila Sunrise",   precio: 6500, img: "assets/img/bebidas/tequila-sunrise-3.webp", desc: "Tequila, jugo de naranja y granadina" },
  { id: "ct25", cat: "cocteles", nm: "Clavo Oxidado",     precio: 6500, img: "assets/img/bebidas/rusty-nail-2.webp", desc: "Whisky, Drambuie y clavo de olor" },
  { id: "ct18", cat: "cocteles", nm: "Daiquiri de Sabores", precio: 6000, img: "assets/img/platos/daiquiri-maracuya.webp", desc: "Frutilla, limón, maracuyá o mango, con ron blanco y goma" },
  { id: "ct26", cat: "cocteles", nm: "Mimosa",            precio: 6000, img: "assets/img/bebidas/mimosa-3.webp", desc: "Espumante y jugo de naranja" },
  { id: "ct27", cat: "cocteles", nm: "Bellini",           precio: 6000, img: "assets/img/bebidas/bellini-3.webp", desc: "Durazno macerado y espumante" },
  { id: "ct28", cat: "cocteles", nm: "Ruso Negro",        precio: 6000, img: "assets/img/bebidas/black-russian.webp", desc: "Vodka y licor de café" },
  { id: "ct12", cat: "cocteles", nm: "Espresso Martini",  precio: 5500,  img: "assets/img/platos/espresso-martini.webp", desc: "Vodka, Kahlúa, goma y café espresso" },
  { id: "ct29", cat: "cocteles", nm: "Dry Martini",       precio: 5500, img: "assets/img/bebidas/dry-martini-1.webp", desc: "Ginebra, vermouth seco y aceituna" },
  { id: "ct30", cat: "cocteles", nm: "Champán Berry",     precio: 5500, img: "assets/img/bebidas/espumante-frutos.webp", desc: "Espumante y frutos rojos" },

  /* ---------- VINOS Y DESTILADOS ---------- */
  { id: "vn1",  cat: "vinos", nm: "Copa de Vino",                   precio: 4900, img: "assets/img/platos/copa-de-vino.webp", desc: "Cabernet, Carmenere, Chardonnay o Sauvignon Blanc" },
  { id: "vn2",  cat: "vinos", nm: "Copa Reserva",                   precio: 5500, img: "assets/img/bebidas/vino-tinto-2.webp", desc: "Misiones de Rengo, Castillo de Molina o Sierra Batuco" },
  { id: "vn3",  cat: "vinos", nm: "Copa de Espumante Valdivieso",   precio: 5500, img: "assets/img/bebidas/espumante-2.webp" },
  { id: "vn4",  cat: "vinos", nm: "Carmen Rosé",                    precio: 9900 },
  { id: "vn5",  cat: "vinos", nm: "Misiones de Rengo Cabernet o Varietal", precio: 14000, img: "assets/img/platos/vino-misiones-de-rengo.webp", desc: "Botella 750 cc" },
  { id: "vn6",  cat: "vinos", nm: "Misiones de Rengo Sauvignon Blanc", precio: 15000, img: "assets/img/platos/vino-misiones-sauvignon-blanc.webp", desc: "Botella 750 cc" },
  { id: "vn7",  cat: "vinos", nm: "Espumante BLX",                  precio: 15900, img: "assets/img/bebidas/espumante-2.webp" },
  { id: "vn8",  cat: "vinos", nm: "Misiones de Rengo Reserva Carmenere", precio: 18000, img: "assets/img/bebidas/vino-tinto-2.webp", desc: "Botella 750 cc" },
  { id: "vn9",  cat: "vinos", nm: "Castillo de Molina Gran Reserva Carmenere", precio: 21000, img: "assets/img/platos/vino-castillo-de-molina.webp", desc: "Botella 750 cc" },
  { id: "vn10", cat: "vinos", nm: "Casillero del Diablo Chardonnay", precio: 21000, img: "assets/img/bebidas/vino-blanco-2.webp" },
  { id: "vn11", cat: "vinos", nm: "Terranoble Civis",               precio: 22000, img: "assets/img/platos/vino-terranoble-civis.webp" },
  { id: "vn12", cat: "vinos", nm: "Don Matías Gran Reserva Cabernet", precio: 27000, img: "assets/img/platos/vino-don-matias.webp" },
  { id: "vn13", cat: "vinos", nm: "Toro de Piedra Gran Reserva",    precio: 29990, img: "assets/img/platos/vino-toro-de-piedra.webp", desc: "Botella 750 cc · Carmenere o Sauvignon Blanc" },
  { id: "ds1",  cat: "vinos", nm: "Pisco Mistral 35° o Alto del Carmen 35°", precio: 5500, img: "assets/img/bebidas/pisco.webp" },
  { id: "ds2",  cat: "vinos", nm: "Pisco Mistral 40° u Horcón Quemado 35°", precio: 6200, img: "assets/img/bebidas/pisco.webp" },
  { id: "ds3",  cat: "vinos", nm: "Pisco Mistral Nobel 40°",        precio: 6500, img: "assets/img/bebidas/pisco.webp" },
  { id: "ds4",  cat: "vinos", nm: "Pisco Horcón Quemado",           precio: 7900, img: "assets/img/bebidas/pisco.webp" },
  { id: "ds5",  cat: "vinos", nm: "Ron Havana Club Especial",       precio: 6900, img: "assets/img/bebidas/ron-2.webp", desc: "Incluye bebida de 220 cc" },
  { id: "ds6",  cat: "vinos", nm: "Ron Havana Club 7 años",         precio: 8000, img: "assets/img/bebidas/ron-2.webp", desc: "Incluye bebida de 200 cc" },
  { id: "ds7",  cat: "vinos", nm: "Ron Selección de Maestros",      precio: 7500, img: "assets/img/bebidas/ron-2.webp" },
  { id: "ds8",  cat: "vinos", nm: "Johnnie Walker Red",             precio: 7000, img: "assets/img/bebidas/whisky-1.webp" },
  { id: "ds9",  cat: "vinos", nm: "Johnnie Walker Black",           precio: 8500, img: "assets/img/bebidas/whisky-1.webp" },
  { id: "ds10", cat: "vinos", nm: "Jack Daniel's",                  precio: 8000, img: "assets/img/bebidas/whisky-1.webp" },
  { id: "ds11", cat: "vinos", nm: "Jack Daniel's Honey o Fire",     precio: 8500, img: "assets/img/bebidas/whisky-1.webp" },
  { id: "ds12", cat: "vinos", nm: "Gin Beefeater",                  precio: 7000, img: "assets/img/bebidas/gin-2.webp" },
  { id: "ds13", cat: "vinos", nm: "Gin Bombay",                     precio: 7500, img: "assets/img/bebidas/gin-2.webp" },
  { id: "ds14", cat: "vinos", nm: "Gin Hendrick's",                 precio: 10500, img: "assets/img/bebidas/gin-2.webp" },
  { id: "ds15", cat: "vinos", nm: "Vodka Absolut",                  precio: 6500 },
  { id: "ds16", cat: "vinos", nm: "Fernet Branca",                  precio: 7000, desc: "Amargo de hierbas, de color oscuro y aroma intenso" },
  { id: "ds17", cat: "vinos", nm: "Amaretto Disaronno",             precio: 6000 },
  { id: "ds18", cat: "vinos", nm: "Bajativo",                       precio: 4500, desc: "Araucano, menta, manzanilla, amaretto, Jägermeister o crema de tequila" },
  { id: "ds19", cat: "vinos", nm: "Mini Bajativo",                  precio: 1800 }
];

/* Categorías con oculto: true no se muestran, ni sus platos (se ocultan sin borrarlos). */
for (let i = CATEGORIAS.length - 1; i >= 0; i--) {
  if (!CATEGORIAS[i].oculto) continue;
  const id = CATEGORIAS[i].id;
  CATEGORIAS.splice(i, 1);
  for (let j = MENU.length - 1; j >= 0; j--) if (MENU[j].cat === id) MENU.splice(j, 1);
}

/* Sugerencias del carrito cuando no hay bebida */
const SUGERENCIAS = ["b1", "b5", "b8"];

/* Opiniones en Google (local Península). Datos de la ficha de Google al 11-11-2026.
   Actualiza estos números cuando cambien. */
const GOOGLE = {
  nota: 4.2,
  total: 2358,
  cincoEstrellas: 1307,
  cuatroEstrellas: 542,
  placeId: "ChIJM-gN6PQTUpER0H4YFbjtBeo"
};

/* Reseñas destacadas de Google (texto real, recortado donde hay "…").
   Para sumar más: { txt: "Texto", autor: "Nombre A.", estrellas: 5, cuando: "hace 2 meses" } */
const RESENAS = [
  { txt: "Si bien la comida es excelente y el ambiente es muy agradable, el verdadero valor de este restaurante está en su gente. Los empleados son súper amables, rápidos y conocen el menú a la perfección… ¡Un 10 absoluto para todo el equipo!", autor: "Lisbeth M.", estrellas: 5 },
  { txt: "Me gustó el risotto de camarones y pailas; mi esposo e hija pidieron pastas con camarones y pulpo, todo muy rico, hasta la hamburguesa. La comida es abundante y sabrosa. Los jugos naturales son deliciosos. La atención muy buena, no hay pretexto para no volver.", autor: "Vanesa A.", estrellas: 5 }
];

/* Publicaciones de Instagram (imagen + enlace).
   Para enlazar un post específico, reemplaza url por el link del post. */
const IG = "https://www.instagram.com/donafilomenarestaurant/";
const INSTAGRAM_POSTS = [
  { img: "assets/img/ig-1.webp", alt: "Delivery gratis en Península", url: IG },
  { img: "assets/img/platos/barra-mojito-michelada.webp", alt: "Mojito de sabores y michelada, de la barra", url: IG },
  { img: "assets/img/ig-3.webp", alt: "Pide tu empanada favorita y recibe en casa", url: IG },
  { img: "assets/img/platos/jardin-del-mar.webp", alt: "Tabla Jardín del Mar", url: IG },
  { img: "assets/img/platos/postre-y-jugo.webp", alt: "Postre de la casa con jugo natural", url: IG },
  { img: "assets/img/platos/filomena-pasion.webp", alt: "Cóctel de la casa Filomena Pasión", url: IG },
  { img: "assets/img/platos/sangria.webp", alt: "Sangría de la casa", url: IG },
  { img: "assets/img/platos/orgasmo.webp", alt: "Cóctel Orgasmo, de la barra", url: IG }
];

/* Tangelo · pastelería del grupo (sección #tangelo) */
const TANGELO = {
  whatsapp: "56934120495",
  sabores: ["Amor", "Alpina", "7 sabores", "Mango", "Moka", "Chocolate especial", "Tres leches", "Mil hojas frambuesa", "Zanahoria nuez", "Sin azúcar (consultar sabores)"]
};

/* Registro automático de pedidos y clientes en la planilla de Google
   (Formulario de Google "Pedidos web Doña Filomena / Tangelo", vinculado a la
   planilla Tangelo – Base de datos; las respuestas caen en su pestaña de respuestas).
   url vacía = no se registra nada (el pedido igual se envía por WhatsApp). */
const REGISTRO = {
  url: "https://docs.google.com/forms/d/e/1FAIpQLScxDnWE8JKzNSrIFWm0k0CC6c03_tfC2D5Vfbq3Xd_rU689bQ/formResponse",
  campos: { local: "1264625566", nombre: "563694474", tel: "851306229", productos: "1160968275", total: "534351084", entrega: "1773619010", detalle: "645989076" }
};

/* ============================================================
   PROMOS Y EVENTOS (sección "Promos y eventos" del inicio)
   - Se muestran solo entre "desde" y "hasta" (AAAA-MM-DD, hora de Chile).
     Pasada la fecha "hasta", desaparecen solos.
   - Sin elementos vigentes, la sección no aparece.
   - tipo: "promo" o "evento". local: "peninsula", "zofri", "tangelo" o "todos".
   - img (opcional): foto en assets/img/... · cta (opcional): { texto, url }
   Ejemplo:
   { tipo: "evento", titulo: "Música en vivo", desde: "2026-12-18", hasta: "2026-12-19",
     cuando: "Viernes 19 · 21:00", local: "peninsula", desc: "Banda en la terraza.",
     img: "assets/img/terraza.webp" },
   ============================================================ */
const EVENTOS = [
];

/* ============================================================
   EMPRESAS (B2B) · sección "¿Eres empresa?" en trabaja.html
   - activo: false = el servicio se oculta sin borrarlo
   ============================================================ */
const EMPRESAS = {
  whatsapp: "56978718675",              // WhatsApp que recibe cotizaciones de empresas
  telefono: "+56 9 7871 8675",
  correo: "pizzeriafilomena@gmail.com",
  servicios: [
    { id: "convenio", icono: "🍽️", titulo: "Convenio de almuerzo en Zofri", activo: true,
      desc: "Menú del día para tu equipo con precio especial por convenio. Pides por WhatsApp y retiras en Mall Zofri, Etapa 7, sin esperar." },
    { id: "reunion", icono: "🥟", titulo: "Pack reunión", activo: true,
      desc: "Empanadas de horno y bebidas para reuniones, capacitaciones y visitas de clientes, desde 24 unidades." },
    { id: "coffee", icono: "☕", titulo: "Coffee break", activo: true,
      desc: "Café de grano, porciones de torta Tangelo y dulces para tu evento, taller o directorio." },
    { id: "tortas", icono: "🎂", titulo: "Tortas para el equipo", activo: true,
      desc: "Cumpleaños y celebraciones con tortas Tangelo para 15, 20 o 30 personas, con delivery o retiro." }
  ]
};

/* ============================================================
   TRABAJA CON NOSOTROS (trabaja.html)
   - activo: false = el puesto se oculta sin borrarlo
   - Para agregar un puesto, copia un bloque y cambia los textos.
   ============================================================ */
const RRHH = {
  correo: "pizzeriafilomena@gmail.com",   // correo que recibe postulaciones
  whatsapp: "56999780334",                // WhatsApp que recibe postulaciones
  telefono: "+56 9 9978 0334",
  fijo: "(57) 231 1235"
};

/* Locales donde se puede trabajar (sección "Dónde puedes trabajar") */
const SEDES = [
  { id: "peninsula", nombre: "Doña Filomena Península", img: "assets/img/fachada.webp",
    dir: "Filomena Valenzuela 298, Península de Cavancha",
    tipo: "Restaurante · pizzería · bar con terraza",
    horario: "Dom–Jue 12:00–00:00 · Vie–Sáb 12:00–01:00",
    turnos: "Turnos de almuerzo, tarde y noche. Fines de semana con más movimiento (y más propinas).",
    desc: "Nuestra casa grande, a pasos de Cavancha: salón, terraza con música en vivo, zona infantil, barra y delivery. Ideal si te gusta el ritmo, el trabajo en equipo y la atención de público." },
  { id: "zofri", nombre: "Doña Filomena Zofri", img: "assets/img/zofri.webp",
    dir: "Mall Zofri, Etapa 7",
    tipo: "Local en el patio de comidas del mall",
    horario: "Lun–Sáb 11:00–19:00",
    turnos: "Horario diurno, sin noches. Ideal si estudias en vespertino o quieres tus noches libres.",
    desc: "Atendemos a trabajadores de Zofri, compradores y familias. Pedidos rápidos para comer en el local o retirar, con un equipo chico y cercano." },
  { id: "tangelo", nombre: "Tangelo · Pastelería & Cafetería", img: "assets/img/tangelo/mil-hojas.webp",
    dir: "Península de Cavancha, junto a Doña Filomena",
    tipo: "Pastelería y cafetería",
    horario: "Abre de 13:30 a 21:00",
    turnos: "Ambiente tranquilo, perfecto para tu primer trabajo. Part-time de tarde y fines de semana.",
    desc: "Tortas, porciones, café de grano y encargos para eventos. Aprendes atención de vitrina, caja, café y manejo de pedidos por WhatsApp." }
];

/* Puestos. sede = id de SEDES. activo: false = se oculta sin borrarlo. */
const EMPLEOS = [
  { id: "garzon", sede: "peninsula", destacado: true, titulo: "Garzón / Garzona part-time", jornada: "Part-time · fines de semana",
    desc: "Eres la cara de Filomena en el salón y la terraza: recibes a los clientes, recomiendas la carta y te aseguras de que se vayan felices.",
    funciones: ["Tomar pedidos y llevarlos a la mesa", "Recomendar platos, tragos y postres", "Cobrar y mantener tu sector ordenado"],
    req: ["Buena onda y ganas de atender bien", "Disponibilidad viernes, sábado y/o domingo", "Sin experiencia: te capacitamos"], activo: true },
  { id: "garzon-semana", sede: "peninsula", destacado: true, titulo: "Garzón / Garzona part-time", jornada: "Part-time · tarde y noche en semana",
    desc: "Turnos de tarde y noche de domingo a jueves, compatibles con clases de mañana. Atiendes salón y terraza en el horario de Happy Hour y cena.",
    funciones: ["Atención de mesas en salón y terraza", "Tomar pedidos de comida y tragos", "Apoyar en cierre y orden del salón"],
    req: ["Disponibilidad 2 a 4 tardes/noches por semana", "Buena actitud y trabajo en equipo", "Sin experiencia: te capacitamos"], activo: true },
  { id: "cocina-pen", sede: "peninsula", titulo: "Ayudante de cocina", jornada: "Part-time o full-time · turnos",
    desc: "Apoyas en la preparación de nuestras empanadas premiadas, pizzas a la piedra y platos del día.",
    funciones: ["Mise en place y preparación de ingredientes", "Armado de empanadas y pizzas", "Orden y limpieza de la cocina"],
    req: ["Responsable y puntual", "Manipulación de alimentos (deseable, no excluyente)"], activo: true },
  { id: "barra", sede: "peninsula", titulo: "Ayudante de barra", jornada: "Part-time · tarde y noche",
    desc: "Te sumas a la barra de mojitos, sours y cócteles de autor, sobre todo en Happy Hour y fines de semana.",
    funciones: ["Preparar jugos, limonadas y apoyar en tragos", "Reponer insumos y hielo", "Mantener la barra impecable"],
    req: ["Mayor de 18 años", "Ganas de aprender coctelería"], activo: true },
  { id: "caja-zofri", sede: "zofri", titulo: "Atención y caja", jornada: "Part-time o full-time · diurno",
    desc: "Atiendes el mesón del local en Mall Zofri: tomas pedidos, cobras y entregas los pedidos para retiro.",
    funciones: ["Atención en mesón y caja", "Pedidos para retiro por WhatsApp", "Orden del local"],
    req: ["Trato amable y rapidez", "Disponibilidad de lunes a sábado (turnos)"], activo: true },
  { id: "cocina-zofri", sede: "zofri", titulo: "Ayudante de cocina", jornada: "Part-time · diurno",
    desc: "Preparas empanadas, sándwiches y platos del día para el ritmo del mediodía en Zofri.",
    funciones: ["Preparación y despacho rápido", "Apoyo en el menú del día", "Limpieza de la cocina"],
    req: ["Responsable y ordenado/a", "Sin experiencia: te enseñamos"], activo: true },
  { id: "caja-tangelo", sede: "tangelo", titulo: "Cajero/a y atención", jornada: "Part-time · tarde",
    desc: "Atiendes a los clientes de la pastelería, cobras en caja y respondes los encargos de tortas por WhatsApp.",
    funciones: ["Atención de vitrina y caja", "Registrar encargos de tortas", "Responder WhatsApp de clientes"],
    req: ["Manejo básico de caja y celular", "Trato amable"], activo: true },
  { id: "barista", sede: "tangelo", titulo: "Barista / vitrina", jornada: "Part-time · fines de semana",
    desc: "Preparas cafés, armas porciones de torta y mantienes la vitrina de Tangelo siempre linda.",
    funciones: ["Preparar café de grano y bebidas", "Armar porciones y pedidos para llevar", "Reponer y ordenar la vitrina"],
    req: ["Ganas de aprender café", "Disponibilidad fines de semana"], activo: true }
];

/* ============================================================
   ANUNCIO DE EMPANADAS (arriba en la portada)
   - activo: false = el anuncio se oculta
   - items: ids de MENU (arriba en este archivo). Nombre y precio
     salen solos de la carta: si cambias un precio allá, cambia acá.
   - El cliente suma empanadas con + y la barra de abajo lo lleva
     directo a su pedido en pedir.html.
   ============================================================ */
const ANUNCIO_EMPANADAS = {
  activo: true,
  titulo: "Pide tus empanadas al tiro",
  items: ["eh1", "ef1", "eh5", "se0"]   // Pino horno · Camarón queso frita · Pastel de choclo horno · Promo 6 Sin Envidia
};
