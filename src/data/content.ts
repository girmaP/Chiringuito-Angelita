export type AllergenKey='gluten'|'crustaceos'|'huevo'|'pescado'|'cacahuetes'|'soja'|'lacteos'|'frutos-secos'|'apio'|'mostaza'|'sesamo'|'sulfitos'|'moluscos'|'altramuces';
export type MenuItem={slug:string;name:string;category:string;price:string;short:string;long:string;ingredients:string[];allergens:AllergenKey[];tags:string[];featured?:boolean;images:string[];pairing?:string;available?:string;season?:string};
export type DaySchedule={day:string;closed:boolean;open:string;close:string;splitOpen?:string;splitClose?:string};
export type DailyMenu={dateLabel:string;title:string;price:string;intro:string;firsts:string[];seconds:string[];desserts:string[];includes:string[];notes:string};
export const categories=['Entrantes','Mariscos','Arroces','Frituras','Pescados','Carnes','Postres','Bebidas','Vinos'];
export const allergens:{key:AllergenKey;label:string;icon:string}[]=[
 {key:'gluten',label:'Gluten',icon:'🌾'},{key:'crustaceos',label:'Crustáceos',icon:'🦐'},{key:'huevo',label:'Huevo',icon:'🥚'},{key:'pescado',label:'Pescado',icon:'🐟'},{key:'cacahuetes',label:'Cacahuetes',icon:'🥜'},{key:'soja',label:'Soja',icon:'🌱'},{key:'lacteos',label:'Lácteos',icon:'🥛'},{key:'frutos-secos',label:'Frutos secos',icon:'🌰'},{key:'apio',label:'Apio',icon:'🥬'},{key:'mostaza',label:'Mostaza',icon:'🟡'},{key:'sesamo',label:'Sésamo',icon:'⚪'},{key:'sulfitos',label:'Sulfitos',icon:'🍷'},{key:'moluscos',label:'Moluscos',icon:'🦪'},{key:'altramuces',label:'Altramuces',icon:'🫘'}
];
export const site={
 name:'Chiringuito Angelita',
 description:'Marisquería y freiduría mediterránea en Cerdanyola. Tapas, arroces y producto nacional con trato cercano.',
 phone:'934 60 74 43',whatsapp:'34934607443',email:'info@chiringuitoangelita.es',
 address:'Calle Sant Casimir 20 local 16, Cerdanyola del Vallès',
 mapsUrl:'https://www.google.com/maps/search/?api=1&query=Calle+Sant+Casimir+20+local+16+Cerdanyola+del+Valles',
 instagram:'https://www.instagram.com/chiringuito_angelita/',facebook:'',temporarilyClosed:false,
 temporaryMessage:'Estamos cerrados temporalmente. Vuelve pronto para consultar horarios y reservas.'
};
export const weeklySchedule:DaySchedule[]=[
 {day:'Lunes',closed:true,open:'',close:''},{day:'Martes',closed:false,open:'13:00',close:'16:00'},{day:'Miércoles',closed:false,open:'13:00',close:'16:00'},{day:'Jueves',closed:false,open:'13:00',close:'16:00'},{day:'Viernes',closed:false,open:'13:00',close:'16:00',splitOpen:'20:30',splitClose:'23:30'},{day:'Sábado',closed:false,open:'13:00',close:'16:30',splitOpen:'20:30',splitClose:'23:30'},{day:'Domingo',closed:false,open:'13:00',close:'16:30'}
];
const img={
 paella:'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=1400&q=85',
 rice:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1400&q=85',
 seafood:'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=1400&q=85',
 prawns:'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=1400&q=85',
 fish:'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1400&q=85',
 mussels:'https://images.unsplash.com/photo-1605209918106-39166b1f6a3c?auto=format&fit=crop&w=1400&q=85',
 octopus:'https://images.unsplash.com/photo-1615361200141-f45040f367be?auto=format&fit=crop&w=1400&q=85',
 calamari:'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1400&q=85',
 tapas:'https://images.unsplash.com/photo-1515443961218-a51367888e4b?auto=format&fit=crop&w=1400&q=85',
 wine:'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=85',
 dessert:'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1400&q=85',
 drinks:'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1400&q=85',
 restaurant:'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85',
 table:'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85',
 chef:'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1400&q=85'
};
const item=(slug:string,name:string,category:string,price:string,short:string,long:string,ingredients:string[],allergens:AllergenKey[],tags:string[],images:string[],featured=false,pairing?:string,available?:string):MenuItem=>({slug,name,category,price,short,long,ingredients,allergens,tags,images,featured,pairing,available});
export const menuItems:MenuItem[]=[
 item('ensaladilla-de-marisco','Ensaladilla de marisco','Entrantes','9,80 €','Ensaladilla cremosa con langostino, huevo y toque marinero.','Entrante frío y casero, pensado para abrir mesa con sabor suave, textura cremosa y producto de mar bien integrado.',['Patata','Langostino','Huevo','Mayonesa'],['crustaceos','huevo'],['Casero','Para compartir'],[img.seafood,img.prawns],true),
 item('mejillones-al-vapor','Mejillones al vapor','Entrantes','11,50 €','Mejillones abiertos al vapor con limón y aroma mediterráneo.','Mejillones jugosos servidos con su propio jugo, cítrico y un punto de laurel. Sencillo, limpio y muy de marisquería.',['Mejillones','Laurel','Limón'],['moluscos'],['Producto fresco','Ligero'],[img.mussels,img.seafood]),
 item('buñuelos-de-bacalao','Buñuelos de bacalao','Entrantes','8,90 €','Bocado tradicional dorado, cremoso por dentro y crujiente por fuera.','Receta clásica de fritura fina, con bacalao desmigado, masa aireada y acabado crujiente para compartir al centro.',['Bacalao','Harina','Huevo','Perejil'],['pescado','gluten','huevo'],['Tradicional'],[img.tapas,img.fish]),
 item('gambas-a-la-plancha','Gambas a la plancha','Mariscos','19,50 €','Gambas marcadas al momento con sal gruesa y limón.','Una elaboración sencilla donde manda el producto. Gambas cocinadas a la plancha, con punto jugoso y acabado limpio.',['Gambas','Sal gruesa','Limón','Aceite de oliva'],['crustaceos'],['Producto fresco','Temporada'],[img.prawns,img.seafood],true,'Vino blanco joven o cava brut nature.','Según mercado.'),
 item('navajas-a-la-plancha','Navajas a la plancha','Mariscos','17,00 €','Navajas de mercado con ajo, perejil y limón.','Navajas marcadas a la plancha y aliñadas al momento. Producto directo, fresco y muy propio de marisquería.',['Navajas','Ajo','Perejil','Limón'],['moluscos'],['Temporada','Producto fresco'],[img.seafood,img.mussels]),
 item('berberechos-al-vapor','Berberechos al vapor','Mariscos','15,80 €','Berberechos abiertos al vapor con punto salino natural.','Marisco de temporada servido con elaboración mínima para respetar su sabor natural y la textura del producto.',['Berberechos','Limón','Laurel'],['moluscos'],['Temporada'],[img.mussels,img.seafood]),
 item('paella-de-marisco','Paella de marisco','Arroces','18,50 €','Arroz mediterráneo con marisco seleccionado y fondo marinero.','Arroz tradicional preparado con fondo de pescado, marisco seleccionado y cocción lenta para conseguir sabor de casa y mesa de domingo.',['Arroz','Gambas','Mejillones','Calamar','Fondo de pescado'],['crustaceos','moluscos','pescado'],['Especialidad','Más pedido'],[img.paella,img.rice],true,'Blanco seco o cava brut nature.','Por encargo y fines de semana.'),
 item('arroz-negro','Arroz negro','Arroces','18,00 €','Arroz con tinta, sepia y alioli suave.','Un arroz intenso y marinero, elaborado con tinta de calamar, sepia tierna y alioli suave para equilibrar la potencia del plato.',['Arroz','Tinta de calamar','Sepia','Alioli'],['moluscos','huevo'],['Especialidad','Tradicional'],[img.rice,img.paella],true),
 item('fideua-marinera','Fideuá marinera','Arroces','17,50 €','Fideo fino con marisco, fondo de pescado y alioli.','Versión marinera de fideo tostado con base de caldo de pescado, marisco y alioli suave para acompañar.',['Fideo','Gambas','Calamar','Fondo de pescado'],['gluten','crustaceos','moluscos','pescado'],['Para compartir'],[img.paella,img.seafood]),
 item('chipirones-fritos','Chipirones fritos','Frituras','13,90 €','Chipirones tiernos con fritura fina y limón.','Chipirones de textura tierna, fritura fina y acabado dorado. Una ración clásica para compartir.',['Chipirones','Harina','Limón'],['moluscos','gluten'],['Para compartir'],[img.calamari,img.tapas],true),
 item('fritura-de-pescado','Fritura de pescado','Frituras','16,80 €','Selección de pescado frito crujiente y ligero.','Fritura variada con pescado de temporada, harina fina y aceite limpio para conseguir textura crujiente sin perder jugosidad.',['Pescado variado','Harina','Limón'],['pescado','gluten'],['Tradicional','Para compartir'],[img.fish,img.calamari],true),
 item('calamares-a-la-andaluza','Calamares a la andaluza','Frituras','12,80 €','Calamares dorados con rebozado ligero.','Tapa clásica de marisquería con calamar tierno, harina fina y limón.',['Calamar','Harina','Limón'],['moluscos','gluten'],['Clásico'],[img.calamari,img.tapas]),
 item('lubina-a-la-plancha','Lubina a la plancha','Pescados','18,90 €','Lubina limpia, jugosa y marcada con aceite de oliva.','Pescado de sabor suave, cocinado a la plancha y acompañado con guarnición sencilla para respetar el producto.',['Lubina','Aceite de oliva','Guarnición'],['pescado'],['Producto fresco'],[img.fish,img.seafood]),
 item('pulpo-a-la-brasa','Pulpo a la brasa','Pescados','21,00 €','Pulpo tierno con toque de brasa, aceite y pimentón.','Pulpo de textura tierna, marcado a la brasa y terminado con aceite de oliva virgen, sal en escamas y pimentón.',['Pulpo','Aceite de oliva','Patata','Pimentón'],['moluscos'],['Recomendado','Producto fresco'],[img.octopus,img.seafood],true),
 item('bacalao-confitado','Bacalao confitado','Pescados','19,50 €','Bacalao meloso con aceite suave y toque mediterráneo.','Lomo de bacalao cocinado a baja temperatura para conseguir textura jugosa y sabor delicado.',['Bacalao','Aceite de oliva','Ajo'],['pescado'],['Tradicional'],[img.fish,img.chef]),
 item('secreto-iberico','Secreto ibérico','Carnes','17,50 €','Corte jugoso a la plancha con patata y pimiento.','Opción de carne para quien busca un plato sabroso fuera de la carta marinera.',['Secreto ibérico','Patata','Pimiento'],[],['Plancha'],[img.table,img.chef]),
 item('entrecot-a-la-plancha','Entrecot a la plancha','Carnes','22,00 €','Entrecot marcado al punto con guarnición.','Carne a la plancha con guarnición sencilla, pensada para mesas con gustos variados.',['Entrecot','Sal','Guarnición'],[],['Carta'],[img.table,img.restaurant]),
 item('croquetas-de-jamon','Croquetas de jamón','Carnes','9,50 €','Croquetas cremosas de jamón ibérico.','Clásico casero para compartir, con bechamel cremosa y rebozado crujiente.',['Leche','Harina','Jamón','Huevo'],['lacteos','gluten','huevo'],['Casero'],[img.tapas,img.chef]),
 item('flan-casero','Flan casero','Postres','4,80 €','Flan tradicional con caramelo.','Postre sencillo y casero para terminar la comida con un clásico de siempre.',['Leche','Huevo','Azúcar'],['lacteos','huevo'],['Casero'],[img.dessert]),
 item('crema-catalana','Crema catalana','Postres','5,20 €','Crema tostada con azúcar caramelizado.','Postre tradicional de cuchara con crema suave y capa crujiente de caramelo.',['Leche','Huevo','Azúcar'],['lacteos','huevo'],['Tradicional'],[img.dessert]),
 item('tarta-de-queso','Tarta de queso','Postres','5,80 €','Tarta cremosa de queso con base fina.','Postre cremoso, suave y equilibrado para cerrar la mesa.',['Queso','Leche','Huevo','Galleta'],['lacteos','huevo','gluten'],['Casero'],[img.dessert]),
 item('agua-mineral','Agua mineral','Bebidas','2,20 €','Agua mineral fría.','Agua mineral para acompañar la comida.',['Agua'],[],[],[img.drinks]),
 item('refresco','Refresco','Bebidas','2,80 €','Refrescos fríos variados.','Bebidas frías para acompañar tapas, frituras y arroces.',['Consultar marca'],[],[],[img.drinks]),
 item('cafe-solo','Café solo','Bebidas','1,60 €','Café solo recién hecho.','Café de sobremesa para terminar la comida.',['Café'],[],[],[img.drinks]),
 item('vino-blanco-copa','Vino blanco copa','Vinos','3,20 €','Blanco fresco ideal para marisco y arroces.','Selección de blanco fresco para acompañar pescado, marisco y frituras.',['Uva'],['sulfitos'],['Maridaje'],[img.wine]),
 item('vino-ribera-botella','Ribera del Duero botella','Vinos','18,00 €','Tinto de cuerpo medio para carnes y guisos.','Selección de tinto equilibrado para acompañar carnes o platos más intensos.',['Uva'],['sulfitos'],['Bodega'],[img.wine]),
 item('cava-brut','Cava brut nature','Vinos','16,50 €','Cava fresco para marisco y celebraciones.','Burbuja seca y limpia para acompañar marisco, arroces y mesas especiales.',['Uva'],['sulfitos'],['Celebración'],[img.wine])
];
export const dailyMenu:DailyMenu={
 dateLabel:new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long'}).format(new Date()),
 title:'Menú del día Angelita',price:'16,90 €',
 intro:'Una propuesta diaria con platos de mercado. El admin puede editar primeros, segundos, postres, precio y disponibilidad desde Menú del día.',
 firsts:['Ensaladilla de marisco','Mejillones al vapor','Sopa marinera de la casa'],
 seconds:['Arroz marinero del día','Fritura de pescado con limón','Lubina a la plancha con guarnición'],
 desserts:['Flan casero','Crema catalana','Fruta de temporada'],
 includes:['Pan','Bebida','Postre o café'],
 notes:'Disponible de martes a viernes al mediodía. Puede variar según producto de mercado.'
};
export const gallery=[
 {title:'Arroz mediterráneo',cat:'Arroces',img:img.paella},{title:'Mesa marinera',cat:'Marisco',img:img.seafood},{title:'Gambas a la plancha',cat:'Marisco',img:img.prawns},{title:'Pescado fresco',cat:'Pescados',img:img.fish},{title:'Fritura crujiente',cat:'Frituras',img:img.calamari},{title:'Ambiente de restaurante',cat:'Restaurante',img:img.restaurant},{title:'Mesa preparada',cat:'Restaurante',img:img.table},{title:'Cocina y producto',cat:'Cocina',img:img.chef}
];
export const reviews=[
 {name:'Cliente local',stars:5,text:'Arroces con mucho sabor y trato familiar. Producto fresco y raciones generosas.'},
 {name:'Mesa de fin de semana',stars:5,text:'Fritura limpia, marisco muy bueno y ambiente cercano. Para repetir.'},
 {name:'Reserva familiar',stars:5,text:'Nos atendieron muy bien y la paella salió perfecta. Ideal para comer sin prisas.'}
];
export const decorativeImages={hero:img.paella,contact:img.restaurant,about:img.table,menu:img.seafood,chef:img.chef};

export const categorySlug=(name:string)=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
