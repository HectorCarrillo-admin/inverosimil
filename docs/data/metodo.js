// Lecciones con palabras propias. En el HTML, <b class=e> es español (lo que quieres decir) e <i class=s> es la palabra que sustituye al inglés.
const c=(t,filas,cab)=>`<table class="tb"><caption>${t}</caption>${cab?`<tr>${cab.map(x=>`<th scope="col">${x}</th>`).join('')}</tr>`:''}${filas.map(f=>`<tr>${f.map((x,i)=>i?`<td>${i==1&&cab&&cab[1]=='Pasado'?`<button class="oir" data-act="decir" data-t="${x}">${x}</button>`:x}</td>`:`<th scope="row">${/^[A-Z(]/.test(x)||cab?`<button class="oir" data-act="decir" data-t="${x.replace(/<[^>]+>/g,'').replace(/"/g,'&quot;')}">${x}</button>`:x}</th>`).join('')}</tr>`).join('')}</table>`;
const ej=(...p)=>`<ul class="ej">${p.map(([a,b])=>`<li><button class="oir" data-act="decir" data-t="${a.replace(/"/g,'&quot;')}">${a}</button><span>${b}</span></li>`).join('')}</ul>`;

export const LECCIONES={
fundamento:{t:'Cómo funciona el método',min:3,h:`
<p>Un idioma tiene tres frenos: el <b>vocabulario</b>, la <b>pronunciación</b> y la <b>gramática</b>. Casi todos los cursos los atacan a la vez, y por eso uno siente que siempre va atrasado en algo. Aquí se sueltan de uno en uno.</p>
<h3>Primero, el vocabulario</h3>
<p>Sin palabras no hay frases. Las aprendes con <b>asociaciones inverosímiles</b>: escenas absurdas que unen la palabra en español con otra que suena o se escribe como la inglesa.</p>
<h3>Después, tu propia voz</h3>
<p>Te grabas diciendo las palabras y luego las traduces de oído. Tu voz es el escalón intermedio antes de entender a un nativo: mismo tono, misma melodía, cero sustos.</p>
<h3>Al final, la gramática</h3>
<p>Empiezas hablando «como Tarzán», con los verbos sin conjugar. Te entienden desde el primer día. Lo fino llega cuando ya tienes soltura.</p>
<h3>Tres reglas para todo el viaje</h3>
<ol><li>Di todo <b>en voz alta</b>.</li><li>Imagina cada escena con fuerza durante <b>4 o 5 segundos</b>. Tienes que verla y sentirla.</li><li>Repasa <b>todos los días</b>, aunque sean 10 o 15 minutos. Dos o tres repasos bastan para que una palabra se quede.</li></ol>
<p>Los 7 días son de práctica. Antes preparas las tablas, y eso puede tomarte varios días más. Disfruta el paisaje: tardar más no significa que sea más difícil.</p>
<p class="nota">El curso sigue los pasos de Ramón Campayo en «Aprende inglés en 7 días» (Edaf). Los textos, las escenas y las frases son propios. El calendario de repasos, los kilómetros y las medallas son un añadido de esta app.</p>`},

pronunciacion:{t:'La pronunciación figurada',min:5,h:`
<p>Es inglés escrito para leerlo en español. Se lee tal cual, con unas pocas señales.</p>
${c('Señales',[
['<span class="pr" data-p="i:"></span>','Vocal larga: los dos puntos la estiran.'],
['<span class="pr" data-p="_e"></span>','Subrayada: es muy breve, casi no se oye.'],
['<span class="pr" data-p="(ae)"></span>','Unidas: un sonido intermedio, entre la «a» y la «e».'],
['<span class="pr" data-p="á"></span>','La tilde marca la sílaba fuerte. Aquí además la verás más ancha.'],
['<span class="pr" data-p="*"></span>','Una «r» muy breve, sin vibrar.']])}
${c('Consonantes con truco',[
['h','Como una «j» suave: <b>house</b>.'],
['g','Siempre como en «gato».'],
['z','Con la punta de la lengua entre los dientes, como la «z» de España: <b>think</b>.'],
['v','Con los dientes de arriba tocando el labio de abajo. No es una «b».'],
['ll','Fuerte, como el «yo» argentino: <b>jump</b>.'],
['sh','Como en «show».'],
['w','Como «gu» en «guante», pero sin la «g».']])}
<h3>Cómo suele sonar cada vocal en inglés</h3>
<p>La <b>a</b> suena «ei», la <b>e</b> suena «i», la <b>i</b> suena «ai», la <b>o</b> suena «ou» y la <b>u</b> suena «iu».</p>
<h3>Practica con español</h3><p>¿Qué palabra es? Léela en voz alta y toca para comprobar.</p>
<div class="fichas">${[['késo','queso'],['zapáto','zapato'],['kuchára','cuchara'],['jigánte','gigante'],['gitárra','guitarra'],['bentána','ventana'],['zigüéña','cigüeña'],['uébo','huevo'],['kiósko','quiosco'],['ajedréz','ajedrez']].map(([a,b])=>`<button class="ficha" data-act="voltear" data-b="${b}">${a}</button>`).join('')}</div>
<h3>Ahora con inglés</h3><p>Léela tú primero. Después tócala para oírla.</p>
<div class="fichas">${[['think','zink'],['sea','si:'],['house','háus'],['love','lav'],['cat','k(ae)t'],['jump','llamp'],['water','w(ao)t_e*'],['happy','h(ae)pi']].map(([a,b])=>`<button class="ficha" data-act="decir" data-t="${a}"><span class="pr" data-p="${b}"></span><small>${a}</small></button>`).join('')}</div>`},

tablas:{t:'Cómo leer las tablas',min:3,h:`
<p>Cada fila tiene cuatro casillas: el inglés, su pronunciación figurada, el español y la asociación inverosímil. La primera palabra de cada tabla es la más importante.</p>
<h3>Un código para todas las escenas</h3>
<p class="demo"><b class="e">Preguntar</b> en rosa: es lo que quieres decir. <i class="s">Cáscara</i> subrayada: es la que suena o se escribe como el inglés.</p>
<p class="demo">Le <b class="e">pregunto</b> la hora a un plátano y me contesta la c<i class="s">ásca</i>ra. <span class="q">ask, <span class="pr" data-p="(ae)sk"></span></span></p>
<p>No tiene que sonar igual. Basta un parecido: con dos repasos, la escena desaparece y queda la palabra.</p>
<h3>Cuando no hay escena</h3>
<p>Si las dos palabras se parecen mucho, no hace falta asociar. Y ese vacío ya es una pista: si no recuerdas ninguna escena, la palabra se parece al español.</p>
<h3>Tu escena siempre gana</h3>
<p>Si se te ocurre una mejor, o prefieres la del libro, toca «Escribir la mía» en cualquier palabra. Se guarda solo en tu teléfono.</p>
<h3>No memorices todos los sustantivos</h3>
<p>Son muchísimos y se usan poco. La ruta <b>esencial</b> trae los verbos, las palabras pequeñas y los sustantivos que encabezan tabla o salen en las frases. El resto queda para después.</p>`},

conjugar:{t:'To be, to have y can',min:6,h:`
<p>Son los tres verbos que lo sostienen todo. Los demás casi no cambian. Toca cualquier forma para oírla.</p>
${c('To be: ser, estar',[['I am','I was','yo soy, fui'],['You are','You were','tú eres, fuiste'],['He is','He was','él es, fue'],['She is','She was','ella es, fue'],['It is','It was','eso es, fue'],['We are','We were','nosotros somos, fuimos'],['They are','They were','ellos son, fueron']],['Presente','Pasado','Español'])}
<p class="demo">¿<b>Was</b> o <b>were</b>? Si voy <b>solo</b> (I, he, she, it) tomo agua en un <i class="s">vas</i>o: <b>was</b>. Si vamos <b>en grupo</b> (we, you, they) pedimos <i class="s">hue</i>vos: <b>were</b>.</p>
<p>Se acorta así: <b>I'm, you're, he's, she's, it's, we're, they're</b>. Participio: <b>been</b>.</p>
${ej(['She is a nurse','Ella es enfermera'],['We were very happy','Estábamos muy felices'],['Are you tired?','¿Estás cansado?'],["Isn't he your brother?",'¿No es tu hermano?'])}
${c('To have: haber, tener',[['I have','I had','yo tengo, tuve'],['You have','You had','tú tienes, tuviste'],['He has','He had','él tiene, tuvo'],['We have','We had','nosotros tenemos, tuvimos'],['They have','They had','ellos tienen, tuvieron']],['Presente','Pasado','Español'])}
<p>También arma los tiempos compuestos: <b>have</b> + participio.</p>
${ej(['I have wanted a new car','He querido un carro nuevo'],["We haven't decided",'No hemos decidido'],['Frank had a dog','Frank tuvo un perro'])}
${c('Can: poder, saber hacer',[['I can','puedo','igual para todas las personas'],['I could','pude, podría','pasado y condicional']])}
<p>Después de <b>can</b> no va «to». Tampoco usa «do» para preguntar. Para el futuro y el infinitivo se dice <b>be able to</b>.</p>
${ej(['Can you cook?','¿Sabes cocinar?'],["I can't swim",'No sé nadar'],['We will be able to come','Podremos venir'])}
<h3>Las tres formas, siempre iguales</h3>
<ul><li><b>Negar:</b> «not» después del verbo. She is not, we have not, I cannot.</li><li><b>Preguntar:</b> el verbo pasa adelante. Are you? Have you? Can you?</li><li><b>Preguntar negando:</b> Aren't you? Haven't you? Can't you?</li></ul>
<p class="demo">¿Dónde va el apóstrofo de <b>couldn't</b>? De «n-o-t», la «o» es el huevo frito. Alguien se lo comió y dejó la coma en su lugar: <b>n't</b>.</p>`},

gramatica:{t:'Gramática fundamental',min:10,h:`
<p>Casi todo esto ya te salió en las frases. Ahora lo ordenas. Toca los ejemplos para oírlos.</p>
<h3>Todos los tiempos de un verbo regular</h3>
${c('To live: vivir',[['to live','infinitivo','vivir'],['I live','sin «to»','vivo'],['I will live','will','viviré'],['I would live','would','viviría'],['I lived','-ed','viví'],['I have lived','have + -ed','he vivido'],['Live!','sin pronombre','¡vive!'],['living','-ing','viviendo']],['Inglés','Cómo se forma','Español'])}
<p>La «e» de -ed no se pronuncia: <b>lived</b> suena «livd». Si el verbo termina en «t» o «d», sí: <b>wanted</b> suena «wántid».</p>
<h3>Lo que pasa ahora mismo</h3><p><b>To be</b> + verbo con <b>-ing</b>. En pasado, con was o were.</p>
${ej(['She is going','Ella va, está yendo'],['Are you coming?','¿Vienes?'],['They were eating','Ellos comían'],["He wasn't working",'Él no estaba trabajando'])}
<h3>Preguntar y negar con do</h3><p><b>Do</b> para casi todos, <b>does</b> con he, she, it, y <b>did</b> en pasado. No se usa con be ni con can.</p>
${ej(['What do you want?','¿Qué quieres?'],['What does he want?','¿Qué quiere él?'],["She doesn't want coffee",'Ella no quiere café'],['Did you play yesterday?','¿Jugaste ayer?'],["Don't go",'No te vayas'])}
<h3>Una sola negación</h3><p>«No tengo nada» se dice con una negación, no con dos.</p>
${ej(['I have nothing','No tengo nada'],["I don't have anything",'No tengo nada'])}
<h3>Hay</h3><p><b>There is</b> para uno, <b>there are</b> para varios. En pasado, there was y there were.</p>
${ej(['There is a tree','Hay un árbol'],['Are there many trees?','¿Hay muchos árboles?'],['There was a book','Había un libro'])}
<h3>La -s de la tercera persona</h3><p>He, she, it llevan -s: <b>he wants</b>. Si el verbo termina en «o», -es: <b>goes, does</b>.</p>
<h3>De quién es</h3><p>Primero el dueño, luego <b>'s</b>. Si el dueño es plural y ya termina en «s», solo el apóstrofo.</p>
${ej(["Marta's car",'el carro de Marta'],["my parents' house",'la casa de mis papás'],["the children's room",'el cuarto de los niños'])}
<h3>Plurales</h3><p>Se añade -s. En muchas palabras con «o» final, -es: potato<b>es</b>. Consonante + y cambia a -ies: bab<b>ies</b>. Vocal + y, normal: boy<b>s</b>.</p>
<h3>Adjetivos y artículos</h3><p>El adjetivo va antes y no cambia. Al hablar en general no se pone artículo.</p>
${ej(['a new car','un carro nuevo'],['new shoes','zapatos nuevos'],['Dogs are friendly','Los perros son amigables'])}
<h3>Vamos a…</h3><p><b>Let's</b> + verbo invita a hacer algo juntos.</p>
${ej(["Let's go!",'¡Vamos!'],["Let's take the bus",'Tomemos el bus'])}
<h3>Palabras que ya sabes</h3><p>-ción suele ser <b>-tion</b>: nation, action, education. -mente suele ser <b>-ly</b>: easily, generally.</p>
<h3>Expresiones de todos los días</h3>
${ej(['It is hot','Hace calor'],['In the morning','Por la mañana'],['In the afternoon','Por la tarde'],['At night','Por la noche'],['On Monday','El lunes'],['Five years ago','Hace cinco años'],['At once','Enseguida'],['I think so','Creo que sí'],["I don't think so",'Creo que no'],["It doesn't matter",'No importa'],['What time is it?','¿Qué hora es?'],["It is two o'clock",'Son las dos en punto'],['It is half past three','Son las tres y media'],['On time','A tiempo'],['By plane','En avión'],['At last','Por fin'],['Have a good day','Que tengas un buen día'],['To go shopping','Ir de compras'])}`},

continuar:{t:'Qué hacer después del día 7',min:2,h:`
<p>Ya te defiendes. Para seguir mejorando, lo primero es no soltar el <b>repaso diario</b>: con 10 o 15 minutos basta.</p>
<h3>Vuelve a escuchar, pero con voz nativa</h3><p>Repite la escucha y los dictados de los días 6 y 7 cambiando «Mi voz» por «Voz nativa».</p>
<h3>Cinco caminos que funcionan</h3>
<ul><li><b>Un curso sencillo</b>, mejor si tiene audio y video.</li><li><b>Cuentos infantiles</b> con dibujos.</li><li><b>Libros de lectura graduada</b>, con vocabulario reducido.</li><li><b>Películas cotidianas o animadas</b> con subtítulos.</li><li><b>Un intercambio</b> con alguien nativo que quiera mejorar su español.</li></ul>
<h3>El truco del pensamiento</h3><p>Antes de decir algo en español, piénsalo un segundo en inglés. Si una frase se te resiste, búscala después en las tablas.</p>
<p>Cada palabra nueva merece su escena absurda. Ya sabes fabricarlas.</p>`}
};
