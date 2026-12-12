// ponytail: one script, static HTML out. No framework, no bundler.
const fs = require('fs');
const IMG = {
  khamak: 'https://images.metmuseum.org/CRDImages/mi/web-large/midp89.4.181.jpg',
  shiva: 'https://images.metmuseum.org/CRDImages/as/web-large/LC-TR_119_2_2023_sr1-002.jpg',
};
const UPDATED = '11 December 2026';
const lotus = `<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M32 4q-14 17 0 36q14-19 0-36z"/><path pathLength="1" d="M25 15Q14 14 13 12q0 24 19 28"/><path pathLength="1" d="M39 15q11-1 12-3q0 24-19 28"/><path pathLength="1" d="M13 24H3q7 18 29 16"/><path pathLength="1" d="M51 24h10q-7 18-29 16"/></svg>`;

const menu = [['/', 'Home'], ['/connections', 'Connections'], ['/stories', 'Stories'], ['/timeline', 'Timeline'], ['/about', 'About'], ['/credits', 'Credits']];
const tradMenu = [['/kabigan', 'Kabigan', 'The voice'], ['/khamak', 'Khamak', 'The sound'], ['/kalighat', 'Kalighat painting', 'The image'], ['/chhau', 'Purulia Chhau masks', 'The face']];
const c = (...n) => `<sup>${n.map(x => `<a href="/credits#s${x}" aria-label="Source ${x}">${x}</a>`).join('')}</sup>`;

const head = (title, desc) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#161513">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(lotus.replace('currentColor', '#e3a462'))}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500&family=Hind+Siliguri:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
<script>try{if(sessionStorage.seen)document.documentElement.classList.add('seen');sessionStorage.seen=1}catch(e){}</script></head><body>
<div class="loader" aria-hidden="true">${lotus}</div>`;

// Layout copied from the Wix nav (full-width bar, logo left, links right, sticky, 78px), then tidied:
// the four traditions sit under one "Traditions" menu, the current page is marked, and phones get a menu button.
const link = (h, t, on) => `<li><a href="${h}"${h === on ? ' aria-current="page"' : ''}>${t}</a></li>`;
const header = (on) => {
  const inTrad = tradMenu.some(([h]) => h === on);
  const trad = `<li class="dd${inTrad ? ' on' : ''}"><button type="button" aria-expanded="false" aria-controls="dd-trad">Traditions<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<ul id="dd-trad" class="ddm">${tradMenu.map(([h, t, r]) => `<li><a href="${h}"${h === on ? ' aria-current="page"' : ''}><b>${t}</b><span>${r}</span></a></li>`).join('')}</ul></li>`;
  return `<header class="top"><div class="bar"><a class="brand" href="/" aria-label="Echoes of Bengal, home">${lotus}<span>Echoes of Bengal</span></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav-main"><span></span><span></span><span class="sr">Menu</span></button>
<nav id="nav-main" aria-label="Main"><ul>${link('/', 'Home', on)}${trad}${menu.slice(1).map(([h, t]) => link(h, t, on)).join('')}</ul></nav></div></header>
<script>(function(){var t=document.querySelector('.top'),m=t.querySelector('.menu-btn'),d=t.querySelector('.dd button');function set(b,o){b.setAttribute('aria-expanded',o);}m.onclick=function(){var o=m.getAttribute('aria-expanded')!=='true';set(m,o);t.classList.toggle('open',o)};d.onclick=function(){set(d,d.getAttribute('aria-expanded')!=='true')};document.addEventListener('click',function(e){if(!e.target.closest('.dd'))set(d,false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'){set(d,false);set(m,false);t.classList.remove('open')}});addEventListener('scroll',function(){t.classList.toggle('scrolled',scrollY>8)},{passive:true})})()</script>`;
};

const footer = `<footer class="foot"><div class="wrap">
<div class="fgrid">
<div><a class="brand" href="/">${lotus}<span>Echoes of Bengal</span></a><p class="muted">A CyberFair 2027 project, DISCOVER &amp; Unite, Category 8: Local Music and Art Forms. Made by students of Lakshmipat Singhania Academy, Kolkata.</p></div>
<div><h2 class="fh">Traditions</h2><a href="/kabigan">Kabigan</a><a href="/khamak">Khamak</a><a href="/kalighat">Kalighat painting</a><a href="/chhau">Purulia Chhau masks</a></div>
<div><h2 class="fh">Project</h2><a href="/connections">Connections</a><a href="/activities">Our activities</a><a href="/impact">Our impact</a><a href="/narrative">Project narrative</a></div>
<div><h2 class="fh">Information</h2><a href="/credits">Credits and sources</a><a href="/credits#terms">Terms of use</a><a href="/credits#contact">Contact and feedback</a><a href="/">Home</a></div>
</div>
<p class="updated">Last updated ${UPDATED}</p></div></footer>`;

const page = (path, on, title, desc, body) => ({ path, content: `${head(title + (path === 'index.html' ? '' : ' · Echoes of Bengal'), desc)}${header(on)}<main>${body}</main>${footer}</body></html>` });

const intro = (kicker, title, bn, lede) => `<section class="intro wrap"><p class="kicker">${kicker}</p><h1>${title}</h1>${bn ? `<p class="bn" lang="bn">${bn}</p>` : ''}<p class="lede">${lede}</p></section>`;

const label = (rows, title = 'Wall label') => `<div class="label"><p class="ltitle">${title}</p><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`;

const plate = (src, alt, rows, w, h) => `<figure class="plate"><div class="frame"><img src="${src}" alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async"></div><figcaption>${label(rows, 'Object label')}</figcaption></figure>`;

const gather = (items) => `<section class="gather" aria-labelledby="g"><h2 id="g">Still gathering</h2><p class="muted">What our team is collecting next for this page.</p><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></section>`;

const trads = [
  { slug: 'kabigan', name: 'Kabigan', role: 'The voice', bn: 'কবিগান', line: 'Poet-singers who argue in improvised verse, sometimes through the night' },
  { slug: 'khamak', name: 'Khamak', role: 'The sound', bn: 'খমক', line: 'A drum-shaped instrument with one string, tuned by the player’s pull' },
  { slug: 'kalighat', name: 'Kalighat painting', role: 'The image', bn: 'কালীঘাট পট', line: 'Fast, bold watercolours sold to pilgrims at a Kolkata temple' },
  { slug: 'chhau', name: 'Purulia Chhau masks', role: 'The face', bn: 'পুরুলিয়ার ছৌ মুখোশ', line: 'Clay-and-paper masks that turn a dancer into a god or a demon' },
];

// Tradition page: intro, two-column body, prev/next
const trad = (i, lede, labelRows, sections, gatherList) => {
  const t = trads[i], p = trads[(i + 3) % 4], n = trads[(i + 1) % 4];
  const toc = sections.map(([id, h]) => `<a href="#${id}">${h}</a>`).join('');
  return page(`${t.slug}.html`, `/${t.slug}`, t.name, `${t.name}: ${t.line}. Part of Echoes of Bengal, a student CyberFair project.`,
    intro(`${i + 1} of 4 · ${t.role}`, t.name, t.bn, lede) +
    `<div class="wrap body"><article class="prose">${sections.map(([id, h, html]) => `<section id="${id}"><h2>${h}</h2>${html}</section>`).join('')}${gather(gatherList)}</article>
<aside class="side">${label(labelRows)}<nav class="toc" aria-label="On this page"><p class="ltitle">On this page</p>${toc}</nav></aside></div>
<nav class="wrap pn" aria-label="Other traditions"><a href="/${p.slug}"><span class="muted">Previous · ${p.role}</span><b>${p.name}</b></a><a href="/${n.slug}"><span class="muted">Next · ${n.role}</span><b>${n.name}</b></a></nav>`);
};

const steps = (arr) => `<ol class="steps">${arr.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>`;

const pages = [];

// HOME
pages.push(page('index.html', '/', 'Echoes of Bengal · Four traditions, one cultural voice', 'A student CyberFair 2027 project on four folk traditions of Bengal: Kabigan, the Khamak, Kalighat painting and Purulia Chhau masks.', `
<section class="hero"><div class="wrap hero-in">
<p class="kicker">CyberFair 2027 · Local Music and Art Forms</p>
<h1>Echoes of Bengal</h1>
<p class="lede">Four traditions, one cultural voice. We follow a verse duel, a one-string instrument, a temple painting and a dancer’s mask to see how Bengal keeps its music and art alive.</p>
<div class="actions"><a class="btn" href="/kabigan">Start with Kabigan</a><a class="btn ghost" href="/connections">How they connect</a></div>
</div></section>

<section class="wrap split">
<div><h2>Why we made this</h2><p>We want to find out how Bengal’s folk music and art are learned, performed and passed on, and share what we find. Most visitors know Kolkata for its landmarks. We chose four traditions that live in people’s voices and hands instead.</p></div>
<div><h2>Who it is for</h2><p>Students, teachers and families anywhere who are curious about Bengal, and anyone who has heard these names but never seen how the art is made.</p></div>
</section>

<section class="wrap"><h2 class="sec">The four traditions</h2>
<ol class="index">${trads.map((t, i) => `<li><a href="/${t.slug}"><span class="num">${i + 1}</span><span class="nm"><b>${t.name}</b><span lang="bn">${t.bn}</span></span><span class="ln">${t.line}</span><span class="role">${t.role}</span></a></li>`).join('')}</ol></section>

<section class="wrap"><h2 class="sec">From the collections</h2><p class="muted narrow">Two of our traditions survive as museum objects. Both images are public domain, shared by The Metropolitan Museum of Art.</p>
<div class="plates">
${plate(IMG.shiva, 'Kalighat watercolour of a round, smiling Shiva in a tiger-skin wrap, seated on a white bull that turns its head toward him', [['Object', 'Shiva seated on the bull Nandin'], ['Made', 'Kolkata, late 19th century'], ['Material', 'Watercolour on paper'], ['Source', `The Met, 2024.413.2 ${c(10)}`]], 800, 1100)}
${plate(IMG.khamak, 'An Anandalahari: a small wooden drum body with a skin head, a string running up from its centre to a small handle', [['Object', 'Anandalahari (khamak)'], ['Made', 'Bengal, about 1885'], ['Material', 'Wood, skin, string'], ['Source', `The Met, 89.4.181 ${c(2)}`]], 800, 1100)}
</div></section>

<section class="band"><div class="wrap"><p class="motto">Discover the traditions. Celebrate the differences. Unite through culture.</p></div></section>

<section class="wrap split">
<div><h2>Where the project stands</h2><p class="muted">CyberFair projects grow as students research. Here is ours, honestly.</p></div>
<div><ul class="status">
<li class="done"><b>Research</b><span>Thirteen museum, government and scholarly sources read and cited</span></li>
<li class="done"><b>Four tradition pages</b><span>History, how each art is made and how it survives</span></li>
<li><b>Interviews</b><span>One artist or researcher for each tradition, see <a href="/stories">Stories</a></span></li>
<li><b>Photos and recordings</b><span>Our own, taken with permission</span></li>
</ul></div>
</section>`));

// KABIGAN
pages.push(trad(0, 'Two poet-singers face each other and argue in verse, answering on the spot. It is a debate set to music, and it once filled whole nights in nineteenth-century Calcutta.',
  [['Performers', `Kobiyals, poet-singers ${c(5)}`], ['Form', `A contest of verse ${c(5)}`], ['Length', `An overnight show can run 8 to 10 hours ${c(6)}`], ['Language', 'Bengali'], ['Home', `Calcutta and wider Bengal ${c(7)}`]],
  [
    ['what', 'What happens on stage', `<p>Kabigan, also written Kavigan or Kobigaan, is Bengali folk performance in which poet-singers called kobiyals face each other in a contest of verse.${c(5)} Much of the verse is made up on the spot.</p>
<p>A full performance has a shape. It opens with an invocation, the verse contest takes up most of the night, and it closes with a duet. The topic of the battle is often given to the singers on the spot.${c(6)}</p>
<ol class="flow"><li><b>Invocation</b><span>The night begins</span></li><li><b>The duel</b><span>Verse against verse, for hours</span></li><li><b>Final duet</b><span>The night closes</span></li></ol>`],
    ['city', 'A Calcutta story', `<p>Historians connect the kobiyals’ profession to the crowded, changing city of nineteenth-century Calcutta, where poets competed for prize money in the houses of newly rich patrons.${c(7)} Kabigan was sung in other parts of Bengal too, so it belongs to the whole region, not only to Kolkata.</p>`],
    ['people', 'Two famous rivals', `<p><b>Bhola Moira</b> was born Bholanath Nayak in Guptipara, in Hooghly district, into a family of sweet makers. He performed in Calcutta and the districts around it.${c(4)}</p>
<p><b>Anthony Firingee</b> was of Portuguese descent and took part in kavigan duels against Bhola Moira and other well-known composers.${c(8)} A poet of European descent competing in Bengali verse shows how many communities shaped the city’s music.</p>`],
    ['sound', 'What you hear', `<p>The voice carries everything. Depending on the period, singers may be accompanied by the dhol and khol drums, kartal cymbals and, later, the harmonium.</p>`],
    ['now', 'Keeping it alive', `<p>Kabigan was once a popular entertainment paid for by patrons. Today it survives through cultural programmes, recordings and individual singers, and it is far less visible than film or popular music. Long shows are hard to stage, older performers are thinly documented, and verses that were never written down are lost when a singer dies.</p>
<p>Audio archives, written collections of lyrics and workshops for young singers could help. We plan to find out which of these already exist.</p>`],
    ['unite', 'Discover and Unite', `<p>Two people with opposite arguments share one stage and answer each other with poetry instead of anger. Kabigan turns disagreement into conversation, which is the whole idea of this project.</p>`],
  ],
  ['A short recording of a performance with English subtitles, used with permission', 'An interview with a folk singer or researcher about how verses are composed']));

// KHAMAK
pages.push(trad(1, 'It looks like a small drum, but it is played like a string instrument. The player pulls the string tighter or looser with one hand and plucks with the other, so the note bends as it sounds.',
  [['Also called', `Anandalahari ${c(2)}`], ['Family', `Chordophone, a string instrument ${c(2)}`], ['Made of', `Wood, skin and string ${c(2)}`], ['Pitch', `Set by string tension ${c(2)}`], ['Played by', `Baul singers ${c(2)}`]],
  [
    ['what', 'A drum that is really a string instrument', `${plate(IMG.khamak, 'An Anandalahari from about 1885: a small wooden drum body with a skin head and a single string rising from its centre to a small handle', [['Object', 'Anandalahari'], ['Made', 'Bengal, about 1885'], ['Material', 'Wood, skin, string'], ['Source', `The Met, Crosby Brown Collection, 1889 ${c(2)}`]], 800, 1100)}
<p>The khamak, also called the anandalahari, is built like a small drum but classed as a chordophone, an instrument whose sound comes from a string.${c(2)} The name anandalahari can be read as “wave of joy”.</p>`],
    ['play', 'How it is played', `<p>The player tucks the wooden body under the left arm and holds a small knob tied to the end of the string. The string runs through a hole in the centre of the skin head and through the body.${c(2)}</p>
<p>The right hand plucks the string with a small plectrum. As the left hand pulls harder or eases off, the pitch rises and falls, and a skilled player can change it very quickly. That lets one instrument keep rhythm and play a tune.${c(2)}</p>`],
    ['who', 'Who plays it', `<p>It is typically played by religious singers of the Baul faith.${c(2)} It belongs to the wider musical world of Bengal’s Baul and Fakiri singers, with links to Birbhum, Nadia and Murshidabad, so it is not specific to Kolkata. Regional versions differ, and not every khamak is built the same way.</p>`],
    ['makers', 'Makers and players', `<p>Two groups keep it going: musicians who play it, and craftspeople who understand its wood, skin, string tension and tuning. Any maker or musician we name on this site will be someone we have met and who has agreed to be named.</p>`],
    ['now', 'Keeping it alive', `<p>There are fewer places to perform, electronic instruments compete for attention, and little is written about how a khamak is made. Recording makers at work, noting regional differences and building a small sound library would help it last.</p>`],
    ['unite', 'Discover and Unite', `<p>One string, a hollow body and two hands can carry a whole tradition, linking singers, makers, spiritual ideas and generations.</p>`],
  ],
  ['A short audio clip so visitors can hear the pitch bend', 'An interview with a Baul musician or an instrument maker']));

// KALIGHAT
pages.push(trad(2, 'Painters at a busy Kolkata temple learned to work fast, with bold outlines and bright colour on plain paper. Pilgrims took the paintings home as souvenirs, and the city became their subject.',
  [['Where', `Around the Kali temple, Kolkata ${c(1)}`], ['When', `1830s to 1930s ${c(1)}`], ['Made by', `Patua painters ${c(1, 9)}`], ['Price', `Half an anna or an anna ${c(9)}`], ['Largest collection', `About 645 works at the V&amp;A ${c(1)}`]],
  [
    ['what', 'Paintings for pilgrims', `${plate(IMG.shiva, 'A Kalighat watercolour of a round, smiling Shiva in a tiger-skin wrap with snakes around him, seated on a white bull that turns its head toward him', [['Object', 'Shiva seated on the bull Nandin'], ['Made', 'Kolkata, late 19th century'], ['Material', 'Watercolour on paper'], ['Source', `The Met, 2024.413.2 ${c(10)}`]], 800, 1100)}
<p>Kalighat painting is a nineteenth-century Kolkata style known for bright colour and bold outlines. It grew up around Kalighat, the sacred site of the goddess Kali on the Hooghly river.${c(1)} The temple was rebuilt in its present form in 1809 and became a major place of pilgrimage.${c(9)}</p>
<p>Pilgrims wanted something sacred to carry home, and a painting cost only half an anna or an anna, a fraction of a rupee.${c(9)} Foreign travellers bought them too.${c(1)}</p>`],
    ['began', 'How the style began', `<p>The painters were patuas, hereditary scroll painters from rural Bengal who moved to the temple neighbourhood during the nineteenth century.${c(9)} Instead of long story scrolls they painted single figures on plain backgrounds, which was faster and suited a busy market.${c(1)} It was not a village art simply moved to the city. It changed to suit city buyers.</p>
<p>Some details were made to shine. In the Met’s Shiva, a tin-based pigment gives the jewellery its silver highlights. Printed lithograph versions cost more and were sold to city clients.${c(10)}</p>`],
    ['subjects', 'What they painted', `<p>The first subjects were gods and stories from mythology. Later the painters turned to everyday life, current events and satire.${c(1)} A favourite target was the Bengali “babu”, the fashionable city gentleman, through whom artists poked fun at a changing Calcutta.</p>`],
    ['make', 'How a painting is made', steps([['Paper', 'Prepare a plain sheet'], ['Sketch', 'Draw the figure lightly'], ['Outline', 'One bold, flowing line'], ['Colour', 'Fill with watercolour'], ['Shade', 'Add depth along the edges'], ['Finish', 'Faces, clothes and jewellery']]) + `<p>Some paintings were shared between several artists, each doing one stage.</p>`],
    ['now', 'Then and now', `<p>The style faded in the early twentieth century as cheap printed pictures spread and many patua families left the city. The work continues in rural West Bengal, in places such as Medinipur and Birbhum.${c(1)} Descendants of the old painters still work near the temple today, serving pilgrims.${c(9)}</p>
<p>The Victoria and Albert Museum in London holds about 645 Kalighat watercolours and paintings. On 8 August 1917 Rudyard Kipling gave it 233 works collected by his father, John Lockwood Kipling.${c(1)}</p>`],
    ['unite', 'Discover and Unite', `<p>Kalighat painters kept their roots while changing for new buyers. The paintings let a temple, its pilgrims and a whole city speak through one brushstroke.</p>`],
  ],
  ['“Decode the painting”, where visitors look for the subject, details and joke in one work', 'An interview with a contemporary patua or a museum researcher']));

// CHHAU
pages.push(trad(3, 'In Purulia’s masked dance-drama, the dancer’s face disappears and a god, hero, demon or animal takes its place. The masks are made by hand in one village, from clay, paper, cloth and paint.',
  [['Where', `Charida village, Purulia district ${c(3)}`], ['Makers', `A few hundred families ${c(3)}`], ['First masks', `Kirat and Kiratani ${c(3)}`], ['Materials', `Clay, paper, cloth, paint ${c(3)}`], ['GI tag', `2018 ${c(3)}`]],
  [
    ['what', 'A face for a character', `<p>Purulia Chhau masks are worn in the masked dance-drama of Purulia Chhau in West Bengal. They are known for bold colour, exaggerated expressions and tall decorated headpieces.</p>
<p>Purulia Chhau and the Seraikela Chhau of neighbouring Jharkhand most commonly use masks to show which character is being played.${c(13)}</p>`],
    ['village', 'Charida, the mask village', `<p>Charida is the centre of mask making, and a few hundred families there produce them.${c(3)} Finished masks are hung outside the workshops where people walking past can see them, and open ground beside the houses is used to dry masks that are still in progress.${c(11)} The craft is closely tied to the Sutradhar artisan families.</p>`],
    ['origin', 'Where the masks began', `<p>Local tradition names Buddeshwar as the first mask maker. He made the first male and female masks, Kirat and Kiratani, which stand for Shiva and Parvati.${c(3)} A small Kiratani mask is still one of Purulia’s favourite characters.${c(11)} Early dates are not settled, so we treat this as the village’s own story.</p>`],
    ['make', 'From clay to character', `<p>The craft combines paper work, clay and painting.${c(3)} These are the stages in order.</p>` + steps([['Maati-gadaa', 'Shape a clay model of the face'], ['Kaagaj-chitaano', 'Layer paper onto the model'], ['Kaabij-lepaa', 'Coat it with fine clay'], ['Kaapad-setaano', 'Add cloth for strength'], ['Thaapi-paalish', 'Refine nose, eyes and ears with a wooden tool'], ['Dry', 'Lift the shell from the model and dry it'], ['Paint', 'Colour it for its character'], ['Finish', 'Decorate, cut eye holes, add ties']]) + `<p>Artisans once used rope, reeds and natural dyes. Today they also use plastic and synthetic dyes.${c(3)}</p>`],
    ['stage', 'On stage', `<p>The dances tell stories from the Ramayana, the Mahabharata and other Puranic tales, often good against evil. The music comes from the dhol, dhamsa, charchari, tikra and nagara drums with the mahuri, sanai and flute.${c(12)}</p>
<p>The cast is not only gods. One mask from about the 1970s shows a British colonist.${c(13)} We do not claim that each colour always means one thing, because practice varies between characters and makers.</p>`],
    ['now', 'Keeping it alive', `<p>Masks were first made only for dancers. Now they are also sold to collectors, exhibitions and homes, and the craft received a Geographical Indication tag in 2018.${c(3)} Demand is seasonal, machine-made trim competes with handwork, and costs change, so fair pay for artisans matters.</p>`],
    ['unite', 'Discover and Unite', `<p>The artisan makes the face, the dancer brings it to life and the drummers complete it. Three kinds of skill meet in one performance.</p>`],
  ],
  ['A photo sequence, “From clay to character”, taken with the maker’s permission', 'A visit to, or call with, a Charida mask maker or a Chhau dancer']));

// CONNECTIONS
const glossary = [
  ['Anandalahari', 'Another name for the khamak, read as “wave of joy”'],
  ['Babu', 'The fashionable Calcutta gentleman, a favourite subject of Kalighat satire'],
  ['Baul', 'Wandering religious singers of Bengal who play the khamak'],
  ['Chordophone', 'Any instrument whose sound comes from a vibrating string'],
  ['GI tag', 'Geographical Indication, a legal label tying a product to its place of origin'],
  ['Kirat and Kiratani', 'The first Chhau masks, standing for Shiva and Parvati'],
  ['Kobiyal', 'A poet-singer who competes in Kabigan'],
  ['Patua', 'A hereditary painter of scrolls and, later, Kalighat pictures'],
  ['Plectrum', 'A small pick used to pluck a string'],
  ['Sutradhar', 'Artisan families closely tied to Chhau mask making'],
];
pages.push(page('connections.html', '/connections', 'Connections', 'How Kabigan, the khamak, Kalighat painting and Chhau masks speak to each other.',
  intro('One larger story', 'Connections', '', 'A voice, a sound, an image and a face. Four different arts, read side by side, show how Bengal talks about itself.') + `
<section class="wrap"><div class="tablewrap"><table><thead><tr><th>Tradition</th><th>What it is</th><th>Its voice</th><th>Where it grew</th></tr></thead><tbody>
<tr><td><a href="/kabigan">Kabigan</a></td><td>Poetry and musical debate</td><td>Dialogue</td><td>City and countryside</td></tr>
<tr><td><a href="/khamak">Khamak</a></td><td>Folk music and craft</td><td>Sound</td><td>Rural Bengal</td></tr>
<tr><td><a href="/kalighat">Kalighat painting</a></td><td>City life and satire</td><td>Image</td><td>Kolkata</td></tr>
<tr><td><a href="/chhau">Chhau masks</a></td><td>Performance and craft</td><td>Character</td><td>Purulia</td></tr>
</tbody></table></div></section>
<section class="wrap"><h2 class="sec">Four threads</h2><div class="threads">
<div><h3>Art as conversation</h3><p>Kabigan used verse and humour, Kalighat used pictures and satire. Both grew in the popular culture of nineteenth-century Calcutta and both commented on a changing city. Neither created the other.</p></div>
<div><h3>Voice and craft</h3><p>Kabigan shows the power of words made up on the spot. The khamak shows how a maker’s choices about wood, skin and string become a sound.</p></div>
<div><h3>Stories you can see</h3><p>A Kalighat painting tells its story with line and colour on paper. A Chhau mask tells it with a face that moves to drums.</p></div>
<div><h3>Hands that teach hands</h3><p>The khamak and the Chhau mask both depend on makers. Heritage is kept by people who build the objects as much as by those who perform.</p></div>
</div></section>
<section class="wrap split"><div><h2>Two worlds, not one origin</h2></div><div><p>Kabigan and Kalighat painting grew in the city. The khamak and Chhau masks belong to the wider folk world of West Bengal. We do not claim they share one beginning. Their value together is in showing how varied Bengal is.</p></div></section>
<section class="wrap"><h2 class="sec">A small glossary</h2><p class="muted narrow">Words that come up across our pages, in plain English.</p><dl class="gloss">${glossary.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
<section class="band"><div class="wrap"><p class="motto">Unity does not need every tradition to be the same. It comes from understanding the differences.</p></div></section>`));

// STORIES
pages.push(page('stories.html', '/stories', 'Stories', 'The artists and researchers we plan to interview for each tradition.',
  intro('In their own words', 'Stories', '', 'History tells us what these arts were. The people still practising them can tell us what they are now. We plan one original interview for each tradition.') + `
<section class="wrap"><div class="tablewrap"><table><thead><tr><th>Tradition</th><th>Who we will approach</th><th>The question we most want answered</th><th>Status</th></tr></thead><tbody>
<tr><td>Kabigan</td><td>A folk singer or researcher</td><td>How is a verse made up in the moment?</td><td class="muted">Planned</td></tr>
<tr><td>Khamak</td><td>A Baul musician or instrument maker</td><td>How do you control the pitch?</td><td class="muted">Planned</td></tr>
<tr><td>Kalighat</td><td>A patua or museum researcher</td><td>What has changed since the 1800s?</td><td class="muted">Planned</td></tr>
<tr><td>Chhau masks</td><td>A Charida mask maker or Chhau dancer</td><td>How does a mask change the way you dance?</td><td class="muted">Planned</td></tr>
</tbody></table></div><p class="muted small">Nobody has agreed yet. Names and photos will only appear with permission.</p></section>
<section class="wrap split"><div><h2>Questions we will ask everyone</h2></div><div><ol class="qs"><li>Who taught you, and how old were you?</li><li>Whose work shaped your style?</li><li>How often do you practise or perform?</li><li>Who is learning from you now?</li><li>What has changed since you began?</li><li>What would help this art continue?</li></ol></div></section>`));

// TIMELINE
const tl = [
  ['1809', 'The Kalighat temple is rebuilt', `It becomes a major pilgrimage centre, and painters follow the pilgrims ${c(9)}`],
  ['1830s', 'Kalighat paintings appear', `The first works that museums later collect ${c(1)}`],
  ['19th century', 'Kobiyals duel in Calcutta', `Bhola Moira and Anthony Firingee are among the best known ${c(4, 8)}`],
  ['About 1885', 'An anandalahari is made', `It is now at The Met in New York ${c(2)}`],
  ['1889', 'The Met acquires it', `Part of the Crosby Brown Collection of musical instruments ${c(2)}`],
  ['Early 1900s', 'The Kalighat market fades', `Cheap prints spread and many patua families leave the city ${c(1)}`],
  ['8 August 1917', 'Kipling’s gift to the V&amp;A', `233 Kalighat works from John Lockwood Kipling’s collection ${c(1)}`],
  ['1930s', 'The last collected Kalighat works', `The end of the period museums collect from ${c(1)}`],
  ['2018', 'Purulia Chhau masks get a GI tag', `A legal link between the craft and its home ${c(3)}`],
];
pages.push(page('timeline.html', '/timeline', 'Timeline', 'Dated, sourced events across Kabigan, the khamak, Kalighat painting and Chhau masks.',
  intro('Tracing the past', 'Timeline', '', 'Only dates we can source. Each entry links to where we found it, and we will add more as our interviews come in.') +
  `<section class="wrap"><ol class="tl">${tl.map(([d, h, p]) => `<li><time>${d}</time><div><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol></section>`));

// ABOUT
pages.push(page('about.html', '/about', 'About', 'Who made Echoes of Bengal and what we are asking.',
  intro('Our team', 'About', '', 'A student project from Lakshmipat Singhania Academy, Kolkata, for CyberFair 2027, DISCOVER &amp; Unite, Category 8: Local Music and Art Forms.') + `
<section class="wrap split"><div><h2>Our central idea</h2></div><div><p>Cultural heritage is not kept alive by history alone. It survives through people who keep creating, performing, teaching and sharing it. Each of our four traditions depends on someone choosing to carry it on.</p></div></section>
<section class="wrap split"><div><h2>Questions we are exploring</h2></div><div><ol class="qs"><li>Where did these traditions begin?</li><li>How do they fit into festivals, religion, family life and storytelling?</li><li>Who takes part, and who is learning?</li><li>Do they use words particular to our region?</li><li>Is our community keeping them alive?</li></ol></div></section>
<section class="wrap split"><div><h2>Our team</h2></div><div>${gather(['Team members and roles, as the school permits', 'The teacher guiding us', 'A short description of our school and neighbourhood', 'Why each of us chose these traditions'])}</div></section>`));

// ACTIVITIES / IMPACT / NARRATIVE
const log = (rows) => `<section class="wrap"><ol class="log">${rows.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p><p class="muted small">Date, place, who took part and one thing we learned: still to be logged</p></li>`).join('')}</ol></section>`;
pages.push(page('activities.html', '/activities', 'Our activities', 'Research activities beyond the classroom.',
  intro('What we did', 'Our activities', '', 'Research beyond the classroom. Each activity will be logged with what we did and what we learned.') +
  log([['Attend local performances', 'What makes each event particular to our community?'], ['Look closely at instruments and tools', 'How are they made, and does playing them need training?'], ['Catalogue what we find', 'Recordings, photographs, notes and interviews'], ['Build a glossary', `Started on the <a href="/connections">Connections</a> page`], ['Interview local artists', `Planned on the <a href="/stories">Stories</a> page`], ['Make a festival calendar', 'Which performances belong to which celebrations?']])));
pages.push(page('impact.html', '/impact', 'Our impact', 'What the project changed for our community and our team.',
  intro('What changed', 'Our impact', '', 'We will only report numbers we have counted, and say how we counted them.') +
  `<section class="wrap threads three"><div><h3>On our community</h3><p>Who we reached and what they told us.</p></div><div><h3>On the traditions</h3><p>What we recorded that is now easier to find and share.</p></div><div><h3>On our team</h3><p>What surprised us and the skills we gained.</p></div></section>`));
const narr = [['Our community', 'Who and where our community is'], ['Our project', 'Our question, what we did and what we found'], ['Computer and internet access', 'The devices, connection and tools we used'], ['Problems we overcame', 'Real difficulties and how we handled them'], ['Our sound bite', 'One line that sums up the project'], ['Curriculum links', 'The subjects and skills our research supported']];
pages.push(page('narrative.html', '/narrative', 'Project narrative', 'The CyberFair project narrative for Echoes of Bengal.',
  intro('CyberFair 2027', 'Project narrative', '', 'The six parts CyberFair asks every team to write. We fill these in as the project finishes.') +
  `<section class="wrap narrow-col">${narr.map(([h, d], i) => `<details${i ? '' : ' open'}><summary><span class="num">${i + 1}</span>${h}</summary><p class="muted">${d}. To be written by the team.</p></details>`).join('')}</section>`));

// CREDITS
const src = [
  [1, 'Victoria and Albert Museum', 'Kalighat painting', 'https://www.vam.ac.uk/articles/kalighat-painting'],
  [2, 'The Metropolitan Museum of Art', 'Ānandalaharī, about 1885, 89.4.181', 'https://www.metmuseum.org/art/collection/search/500751'],
  [3, 'Incredible India, Government of India', 'Purulia Chau mask', 'https://www.incredibleindia.gov.in/en/west-bengal/purulia-chau-mask'],
  [4, 'Banglapedia', 'Bhola Moira', 'https://en.banglapedia.org/index.php/Bhola_Moira'],
  [5, 'Wikipedia', 'Kavigan', 'https://en.wikipedia.org/wiki/Kavigan'],
  [6, 'Down To Earth', 'Interview with Priyanka Basu on Kobigaan', 'https://www.downtoearth.org.in/interviews/complexity-agency-in-kobigaan-need-to-be-understood-to-know-why-gender-gap-continues-in-the-art-form-priyanka-basu-95967'],
  [7, 'Scroll.in', 'On Anthony Firingee and Calcutta', 'https://scroll.in/global/970261/scroll_in'],
  [8, 'Wikipedia', 'Anthony Firingee', 'https://en.wikipedia.org/wiki/Anthony_Firingee'],
  [9, 'The Metropolitan Museum of Art', 'The avatar Narasimha, about 1870s', 'https://www.metmuseum.org/art/collection/search/857030'],
  [10, 'The Metropolitan Museum of Art', 'Shiva seated on the bull Nandin, 2024.413.2', 'https://www.metmuseum.org/art/collection/search/898963'],
  [11, 'Google Arts &amp; Culture, Dastkari Haat Samiti', 'The many faces of Purulia masks', 'https://artsandculture.google.com/story/the-many-faces-of-purulia-masks/FgWxjtMD6J6BIQ'],
  [12, 'Google Arts &amp; Culture, Banglanatak', 'Traditional Chau mask', 'https://artsandculture.google.com/asset/traditional-chau-mask/7gGutNzOSn6n9g'],
  [13, 'The Mask Museum', 'Chhau colonist mask', 'https://maskmuseum.org/?p=7553'],
];
pages.push(page('credits.html', '/credits', 'Credits and sources', 'Bibliography, image credits, terms of use and contact for Echoes of Bengal.',
  intro('Sources', 'Credits and sources', '', 'Every small number on this site links here. Statements without a number come from our team’s research notes and are still being checked.') + `
<section class="wrap"><h2 class="sec">Bibliography</h2><p class="muted small">Web sources accessed between 7 and 11 December 2026.</p><ol class="bib">${src.map(([n, a, t, u]) => `<li id="s${n}"><span class="num">${n}</span><span><b>${a}</b>, ${t}<br><a href="${u}" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)}${u.length > 70 ? '…' : ''}</a></span></li>`).join('')}</ol></section>
<section class="wrap split"><div><h2>Images</h2></div><div><p>Museum photographs are public domain under The Metropolitan Museum of Art’s Open Access policy: the anandalahari ${c(2)} and the Kalighat painting of Shiva ${c(10)}.</p>${gather(['Creator and permission for the home page banner artwork', 'Credits for our own photos and recordings, once taken'])}</div></section>
<section class="wrap split"><div><h2>Still checking</h2></div><div><p class="muted">Our research notes also point to these. We list them so readers can see where unnumbered statements come from.</p><ul class="plain"><li>Ranita Chatterjee (2011), research on local entertainment in Calcutta, University of Westminster</li><li>Esha Sil (2023), “Vocalizing a Eurasian Otherness: Antony Firingi and a Creole Bengali Subalternity”</li><li>Banglapedia, “Anandalahari”</li><li>Eastern Zonal Cultural Centre, Baul</li><li>Rijksmuseum, Kalighat paintings catalogue</li><li>Journal of the Institute of Conservation, materials and techniques of Kalighat paintings</li><li>Geographical Indication application, Purulia Chhau mask</li><li>Centre for Cultural Resources and Training, Purulia Chhau</li><li>West Bengal Tourism, Chhau Nach</li></ul></div></section>
<section class="wrap split" id="terms"><div><h2>Terms of use</h2></div><div><p>This is educational, non-commercial student work. You may share it with credit to the team. Material from other sources belongs to its owners, and public domain images remain free for anyone to use.</p></div></section>
<section class="wrap split" id="contact"><div><h2>Contact and feedback</h2></div><div><p>Lakshmipat Singhania Academy, Kolkata, India. <a href="http://lsakolkata.com/" rel="noopener">lsakolkata.com</a></p><p>We welcome comments, questions and corrections, especially from artists and families who practise these traditions.</p>${gather(['The email address or form our school approves for feedback'])}</div></section>`));

// CSS
const css = fs.readFileSync(__dirname + '/style.css', 'utf8');
fs.rmSync(__dirname + '/out', { recursive: true, force: true });
fs.mkdirSync(__dirname + '/out');
for (const p of pages) fs.writeFileSync(__dirname + '/out/' + p.path, p.content);
fs.writeFileSync(__dirname + '/out/style.css', css);

console.log(pages.map(p => p.path).join(' '));
