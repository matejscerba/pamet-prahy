const archiveLogo = document.body.classList.contains('prague-page') ? './prague-logo.svg?v=2' : './city-logo.svg';
const localArticleLanguage = window.archiveCity?.lang === 'ca' ? 'es' : (window.archiveCity?.lang || 'cs');
const articleLanguageStorageKey = `journal-language-${new URLSearchParams(location.search).get('city') || 'prague'}`;
let articleLanguage = localArticleLanguage;
try { const saved = localStorage.getItem(articleLanguageStorageKey); if (saved === 'en' || saved === localArticleLanguage) articleLanguage = saved; } catch {}
let activeNewsArticleIndex = null;
let newsArticleTrigger = null;
const articleUIKeys = ['journal','archive','search','placeholder','read','close','articles','noResults','example','further','previous','next','back'];
function articleUI(key) {
  const i = articleUIKeys.indexOf(key);
  return (window.articleLocalization[articleLanguage] || window.articleLocalization.en).ui[i];
}
function localizedNewsArticle(article) {
  const copy = window.articleLocalization[articleLanguage]?.articles[article.key];
  const localized = copy ? {...article,category:copy[0],title:copy[1],summary:copy[2],paragraphs:copy.slice(3)} : {...article};
  if (articleLanguage === 'cs' && article.key === 'bridge') localized.sources = article.sources.map((source,index)=>({...source,title:['ČVUT · Debata o budoucnosti mostu, 19. června 2026','Správa železnic · Provizorní zpevnění, září 2026'][index]}));
  return localized;
}
function isJournalHash() { return !location.hash || ['#news','#journal'].includes(location.hash); }

const photoHistory = (slug, years, label) => years.map((year) => {
  const count = year.count;
  const photos = Array.from({ length: count }, (_, index) => ({
    src: `./public/images/places/${slug}/${year.value}/${String(index + 1).padStart(2, "0")}.${year.extension || "png"}`,
    alt: `${label}, ${year.value} · fotografie ${index + 1}`,
  }));
  return { month: `${year.value}-01`, year: String(year.value), date: String(year.value), photos };
});

const archiveCenter = window.archiveCity?.center || [50.0875, 14.4213];
const places = window.archiveCity ? (window.archiveCity.places || []) : [
  { id: "philharmonic", name: "Vltavská filharmonie", subtitle: "Holešovice · Praha 7", category: "Kultura", coordinates: [50.0998, 14.4384], description: "Nová koncertní síň na břehu Vltavy. Prohlédněte si fotografie místa v jednotlivých letech.", history: photoHistory("vltavska", [{ value: 2029, count: 3 }, { value: 2031, count: 3 }, { value: 2033, count: 4 }], "Vltavská filharmonie") },
  { id: "bubny", name: "Nádraží Bubny", subtitle: "Bubny · Praha 7", category: "Doprava", coordinates: [50.1082, 14.4385], description: "Proměna nádraží Bubny zachycená v různých letech.", history: photoHistory("nadrazi-bubny", [{ value: 2024, count: 3 }, { value: 2026, count: 1 }], "Nádraží Bubny") },
  { id: "jiriho-namesti", name: "Náměstí Jiřího z Poděbrad", subtitle: "Vinohrady · Praha 3", category: "Veřejný prostor", coordinates: [50.0773, 14.4505], description: "Fotografický záznam proměn náměstí Jiřího z Poděbrad.", history: photoHistory("namesti-jiriho-z-podebrad", [{ value: 2024, count: 3 }, { value: 2025, count: 3 }, { value: 2027, count: 3 }], "Náměstí Jiřího z Poděbrad") },
  { id: "pankrac-metro", name: "Metro D · Pankrác", subtitle: "Pankrác · Praha 4", category: "Doprava", coordinates: [50.0511, 14.4396], description: "Fotografie vývoje stanice a okolí Pankráce v čase.", history: photoHistory("pankrac-metro-d", [{ value: 2025, count: 3 }, { value: 2027, count: 4 }, { value: 2031, count: 3 }], "Metro D · Pankrác") },
  { id: "smichov", name: "Smíchovské nádraží", subtitle: "Smíchov · Praha 5", category: "Doprava", coordinates: [50.0613, 14.4087], description: "Proměny Smíchovského nádraží podle fotografií z jednotlivých let.", history: photoHistory("smichovske-nadrazi", [{ value: 2024, count: 3 }, { value: 2027, count: 3 }, { value: 2030, count: 3 }], "Smíchovské nádraží") },
  { id: "vaclavske-namesti", name: "Václavské náměstí", subtitle: "Nové Město · Praha 1", category: "Veřejný prostor", coordinates: [50.0814, 14.4275], description: "Fotografický přehled proměn Václavského náměstí.", history: photoHistory("vaslavske-namesti", [{ value: 2024, count: 4 }, { value: 2027, count: 4 }, { value: 2029, count: 4 }], "Václavské náměstí") },
  { id: "rail-bridge", name: "Železniční most", subtitle: "Výtoň · Praha 2", category: "Doprava", coordinates: [50.0677, 14.4141], description: "Fotografie železničního mostu a jeho okolí v různých letech.", history: photoHistory("zeleznicni-most", [{ value: 2026, count: 9, extension: "jpg" }, { value: 2029, count: 2 }, { value: 2030, count: 3 }, { value: 2032, count: 4 }], "Železniční most") },
];

// Station projects are independent profiles; photographed histories remain separate.
if(!window.archiveCity){
  for(const station of window.pragueMetroStations || []){
    const existing=places.find(place=>place.id===station.id);
    if(existing)Object.assign(existing,station);
    else places.push({...station,history:[]});
  }
}

const firstArchiveYear = window.archiveCity && places.length ? Math.min(2020, ...places.flatMap(place => place.history.map(event => Number(event.year)))) : 2020;
const monthStart = new Date(Date.UTC(firstArchiveYear, 0, 1));
const monthEnd = new Date(Date.UTC(2036, 11, 1));
const months = [];
for (let date = new Date(monthStart); date <= monthEnd; date.setUTCMonth(date.getUTCMonth() + 1)) months.push(`${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`);

const state = { month: window.archiveCity?.places?.[0]?.history[0]?.month || "2029-01", placeId: null, detailPlaceId: null, map: null, markers: new Map(), query: "" };
const $ = (selector) => document.querySelector(selector);
let monthScrollFrame = null;
let lightboxPhotos = [];
let lightboxPhotoIndex = 0;
let photoLoadQueue = [];
let activePhotoLoads = 0;
const photoLoads = new Map();
const photoUpdates = new WeakMap();

function preloadPhoto(src) {
  src = new URL(src, document.baseURI).href;
  if (photoLoads.has(src)) return photoLoads.get(src);
  const promise = new Promise((resolve) => {
    photoLoadQueue.push(() => {
      activePhotoLoads++;
      const image = new Image(); image.decoding = "async";
      const finish = (ready) => {
        activePhotoLoads--; resolve(ready); pumpPhotoQueue();
      };
      image.onload = () => image.decode().then(() => finish(true), () => finish(true));
      image.onerror = () => finish(false);
      image.src = src;
    });
    pumpPhotoQueue();
  });
  photoLoads.set(src, promise);
  return promise;
}
function pumpPhotoQueue() {
  while (activePhotoLoads < 4 && photoLoadQueue.length) photoLoadQueue.shift()();
}
function fadeInPhoto(image) {
  if (!image || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
}
function prepareImage(image) {
  const src = image.currentSrc || image.src;
  if (!src || image.dataset.preparedSrc === src) return;
  image.dataset.preparedSrc = src;
  image.classList.add("photo-pending");
  preloadPhoto(src).then(() => {
    if (image.isConnected && image.dataset.preparedSrc === src) {
      image.classList.remove("photo-pending"); image.classList.add("photo-ready"); fadeInPhoto(image);
    }
  });
}
async function updatePhoto(container, src, alt, showLoading = false) {
  const url = new URL(src, document.baseURI).href;
  const previous = photoUpdates.get(container);
  if (!showLoading && previous?.url === url) return;
  previous?.animation?.cancel();
  const loadingDuration = showLoading ? 800 + Math.random() * 600 : 0;
  const update = { url };
  photoUpdates.set(container, update);
  const current = [...container.querySelectorAll('img')].at(-1);
  const unchanged = current?.src === url;
  if (!showLoading && unchanged) {
    container.classList.remove('is-photo-loading');
    container.setAttribute('aria-busy', 'false');
    container.querySelector('.tile-photo-loading')?.remove();
    current.alt = alt;
    prepareImage(current);
    return;
  }
  if (showLoading) {
    let loader = container.querySelector('.tile-photo-loading');
    if (!loader) {
      loader = document.createElement('div');
      loader.className = 'tile-photo-loading';
      loader.setAttribute('role', 'status');
      loader.setAttribute('aria-label', photoText('Načítání fotografie', 'Sourcing photograph'));
      loader.innerHTML = `<span class="tile-loading-label" aria-hidden="true">${photoText("Načítání fotografie", "Sourcing photograph")}</span><span class="inline-loading-progress" aria-hidden="true"><span class="inline-progress-fill"></span></span>`;
      container.append(loader);
    }
    container.classList.add('is-photo-loading');
    container.setAttribute('aria-busy', 'true');
    update.animation = startInlinePhotoLoading(container, loadingDuration);
  }
  const [loaded] = await Promise.all([
    preloadPhoto(url),
    new Promise(resolve => window.setTimeout(resolve, loadingDuration)),
  ]);
  update.animation?.cancel();
  if (photoUpdates.get(container) !== update || !container.isConnected) return;
  if (loaded && !unchanged) {
    const incoming = new Image();
    incoming.src = url;
    incoming.alt = alt;
    incoming.dataset.preparedSrc = url;
    incoming.classList.add('photo-ready');
    try { await incoming.decode(); } catch { /* Keep the loaded image if decoding is unavailable. */ }
    if (photoUpdates.get(container) !== update || !container.isConnected) return;
    const outgoing = [...container.querySelectorAll('img')];
    container.prepend(incoming);
    outgoing.forEach(image => image.remove());
  } else if (current) {
    current.alt = alt;
  }
  container.classList.remove('is-photo-loading');
  container.setAttribute('aria-busy', 'false');
  container.querySelector('.tile-photo-loading')?.remove();
  fadeInPhoto(container.querySelector('img'));
}

function prepareImages(root = document) {
  if (root.matches?.("img")) prepareImage(root);
  root.querySelectorAll?.("img").forEach(prepareImage);
}
function preloadAllPhotos() {
  const sources = [...new Set(places.flatMap((place) => place.history.flatMap((event) => event.photos.map((photo) => photo.src))))];
  sources.forEach(preloadPhoto);
}

function icon(name) {
  const icons = {
    left: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>',
    right: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4.5 5.5 5.5-5.5 5.5"/></svg>',
    close: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>',
    locate: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="5.5"/><path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3"/></svg>',
  };
  return icons[name];
}
function monthDate(key) { const [year, month] = key.split("-").map(Number); return new Date(Date.UTC(year, month - 1, 1)); }
function fullMonth(key) { const d = monthDate(key); return new Intl.DateTimeFormat(articleLanguage, { month: "long", year: "numeric", timeZone: "UTC" }).format(d); }
function monthIndex(key) { return months.indexOf(key); }
function selectedPlace() { return places.find((place) => place.id === state.placeId) || null; }
function detailPlace() { return places.find((place) => place.id === state.detailPlaceId) || null; }
function eventsForMonth(place, month) { return place.history.find((event) => event.month === month) || null; }
function latestEventForMonth(place, month) { return [...place.history].filter((event) => event.month <= month).at(-1) || null; }
function hasPhotosForMonth(month) {
  const scope = detailPlace() ? [detailPlace()] : places;
  return scope.some((place) => eventsForMonth(place, month)?.photos.length);
}
function recordsForMonth(month) {
  const scope = detailPlace() ? [detailPlace()] : places;
  return scope.some((place) => eventsForMonth(place, month)?.photos.length);
}

let timelineYearAnimations = [];
function showTimelineYear(text, direction = 1, duration = 0) {
  const label = $('#active-month');
  const previous = label.dataset.yearLabel || label.textContent;
  if (previous === text && label.dataset.yearLabel) return;
  timelineYearAnimations.forEach(animation=>animation.cancel());
  timelineYearAnimations=[];
  label.dataset.yearLabel=text;
  label.setAttribute('aria-label',text);
  const current=document.createElement('span');current.className='timeline-year-current';current.setAttribute('aria-hidden','true');
  label.replaceChildren(current);
  if(!/^\d{4}$/.test(text)){current.textContent=text;return;}
  const fading=duration>0 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  [...text].forEach((character,index)=>{
    const slot=document.createElement('span');slot.className='timeline-year-digit';
    const digit=document.createElement('span');digit.className='timeline-digit-current';digit.textContent=character;slot.append(digit);current.append(slot);
    if(!fading || previous[index]===character || !previous[index])return;
    const outgoing=document.createElement('span');outgoing.className='timeline-digit-outgoing';outgoing.textContent=previous[index];slot.append(outgoing);
    const options={duration,easing:'ease-in-out',fill:'both'};
    const enter=digit.animate([{opacity:0},{opacity:1}],options);
    const leave=outgoing.animate([{opacity:1},{opacity:0}],options);
    timelineYearAnimations.push(enter,leave);
    Promise.all([enter.finished,leave.finished]).then(()=>outgoing.remove(),()=>{});
  });
}

function scrollTimelineTo(viewport, target, animate, onProgress = () => {}) {
  if (monthScrollFrame !== null) cancelAnimationFrame(monthScrollFrame);
  const start = viewport.scrollLeft, distance = target - start;
  if (!animate || Math.abs(distance) < 1) { viewport.scrollLeft = target; monthScrollFrame = null; onProgress(1); return; }
  const startedAt = performance.now(), duration = 800;
  const frame = (now) => {
    const progress = Math.min(1, (now - startedAt) / duration), eased = 0.5 - Math.cos(progress * Math.PI) / 2;
    viewport.scrollLeft = start + distance * eased;
    onProgress(progress);
    if (progress < 1) monthScrollFrame = requestAnimationFrame(frame); else monthScrollFrame = null;
  };
  monthScrollFrame = requestAnimationFrame(frame);
}
function timelineCenterOffset(viewport) {
  const controls = $(".timeline-controls").getBoundingClientRect();
  const ruler = viewport.getBoundingClientRect();
  return ruler.left + ruler.width / 2 - (controls.left + controls.width / 2);
}
function renderMonthTrack(animate = false) {
  const track = $("#month-track");
  const viewport = $("#month-viewport");
  // Hidden sections have no usable width; size the ruler when Archive is revealed.
  if (!viewport.clientWidth) return;
  const selectedIndex=monthIndex(state.month);
  const previousAvailable=months.slice(0,selectedIndex).some(hasPhotosForMonth);
  const nextAvailable=months.slice(selectedIndex+1).some(hasPhotosForMonth);
  for(const [id,available] of [['month-back',previousAvailable],['month-forward',nextAvailable]]){const button=document.getElementById(id);button.disabled=!available;button.setAttribute('aria-disabled',String(!available));}
  const previousScroll = viewport.scrollLeft;
  track.innerHTML = months.map((month) => {
    const record = recordsForMonth(month), year = month.endsWith("-01");
    const label = record && year ? month.slice(0, 4) : fullMonth(month);
    const planned = (detailPlace() ? [detailPlace()] : places).some(place => eventsForMonth(place, month)?.kind === "planned");
    return `<button class="month-tick ${planned ? "is-planned" : ""} ${record ? "has-entry" : ""} ${year ? "year-tick" : ""}" data-month="${month}" aria-label="${label}" aria-pressed="${month === state.month}" ${record ? `title="${label}${planned ? " · Planned documentation" : ""}"` : `disabled aria-disabled="true" title="V tomto datu nejsou fotografie"`}><span class="tick-mark"></span></button>`;
  }).join("");
  track.querySelectorAll("[data-month]:not(:disabled)").forEach((button) => button.addEventListener("click", () => { if (Date.now() >= timelineIgnoreClickUntil) setMonth(button.dataset.month); }));
  const activeTick = track.querySelector(`[data-month="${state.month}"]`);
  // Continue the ruler beyond its dates so a centered endpoint still has ticks on both sides.
  const tickWidth = track.firstElementChild.offsetWidth;
  const tickGap = parseFloat(getComputedStyle(track).columnGap);
  const extensionCount = Math.ceil(viewport.clientWidth / (2 * (tickWidth + tickGap)));
  const extension = '<span class="month-tick timeline-extension" aria-hidden="true"><span class="tick-mark"></span></span>'.repeat(extensionCount);
  track.insertAdjacentHTML("afterbegin", extension);
  track.insertAdjacentHTML("beforeend", extension);
  // Rebuilding the track briefly shortens it and can clamp the scroll position.
  viewport.scrollLeft = previousScroll;
 
  const controls = $(".timeline-controls");
  controls.style.setProperty("--timeline-center-offset", `${timelineCenterOffset(viewport)}px`);
  const finalLabel = state.month.endsWith("-01") && recordsForMonth(state.month) ? state.month.slice(0, 4) : fullMonth(state.month);
  if (activeTick) {
    const viewportRect = viewport.getBoundingClientRect(), tickRect = activeTick.getBoundingClientRect();
    const target = viewport.scrollLeft + tickRect.left - viewportRect.left - viewport.clientWidth / 2 + tickRect.width / 2;
const firstTick=track.querySelector('[data-month]');
const firstRect=firstTick.getBoundingClientRect();
const firstCenter=viewport.scrollLeft+firstRect.left-viewportRect.left+firstRect.width/2;
const direction=Math.sign(target-viewport.scrollLeft)||1;
const moving=animate && !matchMedia('(prefers-reduced-motion: reduce)').matches && Math.abs(target-viewport.scrollLeft)>=1;
if(!moving)showTimelineYear(finalLabel);
scrollTimelineTo(viewport,target,moving,progress=>{
  const index=Math.max(0,Math.min(months.length-1,Math.round((viewport.scrollLeft+viewport.clientWidth/2-firstCenter)/(tickWidth+tickGap))));
  const text=progress===1?finalLabel:months[index].slice(0,4);
  showTimelineYear(text,direction,moving?Math.min(160,Math.max(0,(1-progress)*800)):0);
});
  }
}

// Each horizontal finger swipe steps to the adjacent year with records.
let timelineIgnoreClickUntil = 0;
function setupTimelineSwipe() {
  const viewport = $('#month-viewport');
  let drag = null;
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !['touch','pen'].includes(event.pointerType)) return;
    if (monthScrollFrame !== null) { cancelAnimationFrame(monthScrollFrame); monthScrollFrame = null; }
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,moving:false};
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moving) {
      if (Math.max(Math.abs(dx),Math.abs(dy)) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      drag.moving = true;
      viewport.setPointerCapture(event.pointerId);
    }
    if (event.cancelable) event.preventDefault();
    // Keep the ruler centred until release; swipe distance never skips years.
  });
  const finish = event => {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = drag.moving, dx = event.clientX - drag.x;
    drag = null;
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    if (!moved) return;
    timelineIgnoreClickUntil = Date.now() + 400;
    if (event.type === 'pointercancel') { renderMonthTrack(true); return; }
    if (Math.abs(dx) < 24) { renderMonthTrack(true); return; }
    const year = state.month.slice(0,4);
    const activeMonths = months.filter(hasPhotosForMonth);
    const next = dx < 0
      ? activeMonths.find(month => month.slice(0,4) > year)
      : activeMonths.reverse().find(month => month.slice(0,4) < year);
    if (next) setMonth(next);
    else renderMonthTrack(true);
  };
  viewport.addEventListener('pointerup', finish);
  viewport.addEventListener('pointercancel', finish);
}
setupTimelineSwipe();

function filteredPlaces() {
  const query = normalizeText(state.query);
  return places.filter(place => place.history.some(event => event.photos?.length && event.month <= state.month) && (!query || normalizeText(`${place.name} ${place.subtitle} ${place.category}`).includes(query)));
}
function normalizeText(value) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("cs"); }
function placesByMapDistance(visible) {
  if (!state.map) return visible;
  const center = state.map.getCenter();
  return visible
    .map((place) => ({ place, distance: center.distanceTo(place.coordinates) }))
    .sort((a, b) => a.distance - b.distance)
    .map(({ place }) => place);
}

function reorderPlacesForMap() {
  if (state.detailPlaceId || $("#explore-layout").hidden) return;
  const list = $("#places-list");
  const cards = new Map([...list.children].map((card) => [card.dataset.placeCard, card]));
  const ordered = placesByMapDistance(filteredPlaces());
  const nearestChanged = ordered[0]?.id !== list.firstElementChild?.dataset.placeCard;
  ordered.forEach((place, index) => {
    const card = cards.get(place.id);
    if (card && card !== list.children[index]) list.insertBefore(card, list.children[index]);
  });
  if (nearestChanged) list.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

function renderPlaces(animatePhotos = false) {
const container = $("#places-list"), visible = placesByMapDistance(filteredPlaces());
  const previousPhotos = new Map(animatePhotos ? [...container.querySelectorAll("[data-place-card]")]
    .map((card) => [card.dataset.placeCard, card.querySelector(".place-image-wrap")]) : []);
  container.innerHTML = visible.map((place) => {
    const event = eventsForMonth(place, state.month), displayEvent = event?.photos.length ? event : (latestEventForMonth(place, state.month) || place.history[0]);
    const photos = displayEvent.photos, isSelected = place.id === state.placeId;
    return `<article class="place-card ${isSelected ? "is-selected" : ""}" data-place-card="${place.id}">
      <div class="place-card-main" data-select-place="${place.id}" tabindex="0" aria-label="Zobrazit ${place.name} na mapě">
        <div class="place-image-wrap ${window.archiveCity ? '' : 'map-project-drawing'}"><img src="${window.archiveCity ? photos[0].src : `./public/images/projects/${place.id}.svg?v=3`}" alt="${window.archiveCity ? photos[0].alt : place.name}" loading="lazy"/></div>
        <div class="place-card-side"><div class="place-card-title">${place.name}</div>${window.archiveCity ? `<p class="archive-record-kind">${displayEvent.kind === "planned" ? `Planned documentation · ${displayEvent.year}` : `Photograph · ${displayEvent.year}`}</p>` : ""}
          <button class="open-history" data-open-place="${place.id}" aria-label="${articleLanguage==='cs'?'Otevřít':'Open'} ${archiveEscape(place.name)}"><span class="map-open-label">${articleLanguage === 'cs' ? 'Otevřít' : 'Open'}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button>
        </div>
      </div></article>`;
  }).join("") || '<p class="empty-search">No places match your search.</p>';
  for (const card of container.querySelectorAll("[data-place-card]")) {
    const previous = previousPhotos.get(card.dataset.placeCard);
    if (!animatePhotos) continue;
    const next = card.querySelector(".place-image-wrap");
    const photo = next.querySelector("img");
    if(!window.archiveCity){if(previous)next.replaceWith(previous);continue;}
    if (previous) next.replaceWith(previous);
    updatePhoto(previous || next, photo.src, photo.alt, true);
  }
  if(!window.archiveCity)container.querySelectorAll('img').forEach(image=>{image.dataset.preparedSrc=image.src;image.classList.remove('photo-pending');image.classList.add('photo-ready');});
  prepareImages(container);
  container.querySelectorAll("[data-select-place]").forEach((el) => {
    el.addEventListener("click", () => selectPlace(el.dataset.selectPlace, { pan: true }));
    el.addEventListener("keydown", (event) => { if (event.target === el && ["Enter", " "].includes(event.key)) { event.preventDefault(); selectPlace(el.dataset.selectPlace, { pan: true }); } });
  });
  container.querySelectorAll("[data-open-place]").forEach((button) => button.addEventListener("click", (event) => { event.stopPropagation(); locateThenOpen(button.dataset.openPlace); }));
}

async function locateThenOpen(placeId) {
  const place = places.find(item => item.id === placeId);
  if (!place) return;
  const token = (state.locateOpenToken || 0) + 1;
  state.locateOpenToken = token;
  state.placeId = placeId;
  renderPlaces();
  updateMarkerStyles();
  const map = state.map;
  if (map) {
    map.stop();
    const targetZoom = Math.max(map.getZoom(), 15);
    const alreadyLocated = map.getCenter().distanceTo(L.latLng(place.coordinates)) < 2 && map.getZoom() === targetZoom;
    if (!alreadyLocated) {
      await new Promise(resolve => {
        let timeout;
        const finish = () => {
          window.clearTimeout(timeout);
          map.off('moveend', finish);
          resolve();
        };
        map.once('moveend', finish);
        timeout = window.setTimeout(finish, 1800);
        map.flyTo(place.coordinates, targetZoom, {
          duration: .9,
          animate: !matchMedia('(prefers-reduced-motion: reduce)').matches,
        });
      });
    }
    if (token !== state.locateOpenToken) return;
    // Keep the centered, highlighted building visible before entering its archive.
    await new Promise(resolve => window.setTimeout(resolve, 350));
  }
  if (token !== state.locateOpenToken) return;
  openDetail(placeId);
}

function updateMarkerStyles(animatePhotos = false) {
  const visibleIds=new Set(filteredPlaces().map(place=>place.id));
  for (const place of places) {
    const marker = state.markers.get(place.id); if (!marker) continue;
if(!visibleIds.has(place.id)){
  if(state.map.hasLayer(marker)){
    const element=marker.getElement();
    if(animatePhotos && element && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(!marker.isFadingOut){marker.isFadingOut=true;marker.visibilityFade=element.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards',easing:'ease-out'});marker.visibilityFade.onfinish=()=>{if(marker.isFadingOut){marker.remove();marker.isFadingOut=false;}};}
    }else{marker.visibilityFade?.cancel();marker.remove();marker.isFadingOut=false;}
  }
  continue;
}
marker.isFadingOut=false;marker.visibilityFade?.cancel();
const arriving=!state.map.hasLayer(marker);
if(arriving)marker.addTo(state.map);
    const displayEvent = eventsForMonth(place, state.month) || latestEventForMonth(place, state.month) || place.history[0], image = displayEvent?.photos[0]?.src;
    marker.setOpacity(1);
    const src = image || "./public/images/places/vltavska/2033/01.png";
    if (!marker.getElement()?.querySelector(".map-pin")) marker.setIcon(L.divIcon({ className: "", html: `<button class="map-pin" aria-label="Otevřít ${place.name}" type="button"><img src="${src}" alt=""/><span class="pin-label">${place.name}</span><span class="map-photo-open" aria-hidden="true">${articleLanguage==='cs'?'Otevřít':'Open'}</span></button>`, iconSize: [68, 68], iconAnchor: [34, 34] }));
    const pin = marker.getElement()?.querySelector(".map-pin");
    pin?.classList.remove("is-active");
    if (pin) updatePhoto(pin, src, "", animatePhotos);
    if(arriving && animatePhotos && !matchMedia('(prefers-reduced-motion: reduce)').matches)marker.getElement()?.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'});
  }
}
function refreshMapOpenHint() {
  if(!state.map)return;
  for(const [id,marker] of state.markers){
    const pin=marker.getElement()?.querySelector('.map-pin');
    const place=places.find(item=>item.id===id);
    const visible=id===state.placeId && !state.detailPlaceId && state.map.getZoom()>=14 && place && state.map.getCenter().distanceTo(L.latLng(place.coordinates))<60;
    pin?.classList.toggle('has-open-hint',Boolean(visible));
    const label=pin?.querySelector('.map-photo-open');if(label)label.textContent=articleLanguage==='cs'?'Otevřít':'Open';
  }
}
function selectPlace(placeId, options = {}) {
  state.locateOpenToken = (state.locateOpenToken || 0) + 1;
  state.placeId = state.placeId === placeId && options.toggle ? null : placeId;
  const place = selectedPlace(); renderPlaces(); updateMarkerStyles();
  refreshMapOpenHint();
  if (place && options.pan) state.map.flyTo(place.coordinates, Math.max(state.map.getZoom(), 15), { duration: .65 });
  else if (!place && options.pan) state.map.flyTo(archiveCenter, 12, { duration: .65 });
}
function setMonth(month) {
  if (!months.includes(month) || !hasPhotosForMonth(month)) return;
  state.month = month; if(state.placeId && !filteredPlaces().some(place=>place.id===state.placeId))state.placeId=null; renderMonthTrack(true); renderPlaces(true); updateMarkerStyles(true);
  updateAerialMap();
  if (detailPlace()) renderArchiveEvent(detailPlace(), true);
}
function nudgeMonth(offset) {
  const step = Math.sign(offset); let index = monthIndex(state.month) + step;
  while (index >= 0 && index < months.length) { if (hasPhotosForMonth(months[index])) { setMonth(months[index]); return; } index += step; }
}

function photoText(cs, en) { return articleLanguage === 'en' ? en : cs; }
function inlinePhotoLoadingMarkup(hidden = false) {
  return `<div class="photo-inline-loading" ${hidden ? 'hidden' : ''} role="status" aria-live="polite" aria-label="${photoText('Načítání fotografií', 'Loading photographs')}">
    <p>${photoText("Načítání snímků z analogového archivu", "sourcing images from analog archive")}</p>
    <span class="inline-loading-progress" aria-hidden="true"><span class="inline-progress-fill"></span></span>
  </div>`;
}
function dateRulerInnerMarkup() {
  return `<span class="date-ruler-year" aria-hidden="true">2026</span><span class="date-ruler-track" aria-hidden="true">${'<i class="date-ruler-tick"></i>'.repeat(13)}</span><span class="date-ruler-year" aria-hidden="true">2100</span>`;
}
function dateRulerMarkup() {
  return `<span class="date-ruler" role="img" aria-label="2026–2100">${dateRulerInnerMarkup()}</span>`;
}
function startInlinePhotoLoading(root, duration = 900) {
  if(!root)return null;
  const bars=[...root.querySelectorAll('.inline-loading-progress,.city-loading-progress')];
  if(!bars.length)return null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onPhotograph=root.matches?.('.archive-loading');
  const loadingGrey=onPhotograph?'#ffffff':'#939393';
  const loadingBlue=getComputedStyle(document.documentElement).getPropertyValue('--timeline-accent').trim() || '#C8B477';
const animations=[];
const stepCount=13;
const weights=Array.from({length:stepCount},()=>.2+Math.random()*.8);
const pause=1+Math.floor(Math.random()*(stepCount-2));
const secondPause=(pause+3+Math.floor(Math.random()*(stepCount-4)))%stepCount;
weights[pause]+=4+Math.random()*4;
weights[secondPause]+=2+Math.random()*3;
const totalWeight=weights.reduce((sum,value)=>sum+value,0);
const minimumShare=Math.min(1/(stepCount*3),60/Math.max(1,duration));
const boundaries=[0];
weights.forEach(weight=>boundaries.push(boundaries[boundaries.length-1]+minimumShare+(1-stepCount*minimumShare)*weight/totalWeight));
boundaries[stepCount]=1;
  for(const bar of bars){
    if(!bar.classList.contains('date-ruler-loading')){
      bar.classList.add('date-ruler','date-ruler-loading');
      bar.innerHTML=dateRulerInnerMarkup();
      bar.setAttribute('aria-hidden','true');
    }
    const ticks=[...bar.querySelectorAll('.date-ruler-tick')];
    ticks.forEach((tick,index)=>{
      tick.style.backgroundColor='';
      if(reduced){if(index===ticks.length-1)tick.style.backgroundColor=loadingBlue;return;}
      const grey=loadingGrey,blue=loadingBlue;
      const frames=[];
      if(index>0)frames.push({offset:0,backgroundColor:grey,easing:'steps(1,end)'});
      frames.push({offset:boundaries[index],backgroundColor:blue,easing:'steps(1,end)'});
      if(index<ticks.length-1)frames.push({offset:boundaries[index+1],backgroundColor:grey,easing:'steps(1,end)'});
      frames.push({offset:1,backgroundColor:index===ticks.length-1?blue:grey});
      animations.push(tick.animate(frames,{duration,fill:'forwards',easing:'linear'}));
    });
  }
  return {cancel(){animations.forEach(animation=>animation.cancel());},finished:Promise.all(animations.map(animation=>animation.finished)).catch(()=>{})};
}


function setupPhotoViewer(layer) {
  const viewer = layer.querySelector('.single-photo-viewer');
  const place = detailPlace();
  const event = place && eventsForMonth(place, state.month);
  if (!viewer || !event?.photos.length) return;
  const frame = viewer.querySelector('.single-photo-frame');
  const photoButton = viewer.querySelector('.single-photo');
  let image = photoButton.querySelector('img');
  const next = viewer.querySelector('.load-next-photo');
  const counter = viewer.querySelector('.photo-counter');
  const loading = viewer.querySelector('.photo-inline-loading');
  const status = loading.querySelector('p');
  let index = 0;
  let busy = false;
  next.disabled = event.photos.length < 2;
  next.addEventListener('click', async () => {
    if (busy || event.photos.length < 2) return;
    busy = true;
    next.disabled = true;
    photoButton.disabled = true;
    frame.classList.add('is-loading');
    frame.setAttribute('aria-busy', 'true');
    loading.hidden = false;
    status.removeAttribute('data-loading-error');
    status.textContent = photoText('Načítání snímků z analogového archivu', 'sourcing images from analog archive');
    const nextIndex = (index + 1) % event.photos.length;
    const photo = event.photos[nextIndex];
    const progressAnimation = startInlinePhotoLoading(viewer);
    const [loaded] = await Promise.all([
      preloadPhoto(photo.src),
      new Promise(resolve => window.setTimeout(resolve, 1000)),
    ]);
    progressAnimation?.cancel();
    if (!viewer.isConnected || detailPlace()?.id !== place.id || state.month !== event.month) return;
    if (!loaded) {
      status.setAttribute('data-loading-error','true');
      status.textContent = photoText('Fotografii se nepodařilo načíst. Zkuste to prosím znovu.', 'Unable to load this photograph. Please try again.');
      busy = false;
      next.disabled = false;
      frame.setAttribute('aria-busy', 'false');
      return;
    }
    const incoming = new Image();
    incoming.decoding = 'async';
    incoming.src = photo.src;
    incoming.alt = photo.alt;
    try { await incoming.decode(); } catch {
      status.setAttribute('data-loading-error','true');
      status.textContent = photoText('Fotografii se nepodařilo načíst. Zkuste to prosím znovu.', 'Unable to load this photograph. Please try again.');
      busy = false; next.disabled = false;
      frame.setAttribute('aria-busy','false');
      return;
    }
    if (!viewer.isConnected || detailPlace()?.id !== place.id || state.month !== event.month) return;
    index = nextIndex;
    incoming.dataset.preparedSrc = new URL(photo.src, location.href).href;
    incoming.classList.add('photo-ready');
    image.replaceWith(incoming);
    image = incoming;
    photoButton.setAttribute('aria-label', `${photoText("Otevřít fotografii", "Open photograph")} ${index + 1} ${photoText("z", "of")} ${event.photos.length}`);
    counter.textContent = `${index + 1}/${event.photos.length}`;
    loading.hidden = true;
    frame.classList.remove('is-loading');
    frame.setAttribute('aria-busy', 'false');
    photoButton.disabled = false;
    busy = false;
    next.disabled = false;
    fadeInPhoto(image);
  });
}

function archiveEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
}
function archiveEventMarkup(event) {
if (!event) return '<p class="archive-empty">Pro toto datum nejsou fotografie.</p>';
if (event.kind === 'planned') return `<div class="planned-record"><span>${event.year}</span><h2>${photoText("Plánovaná dokumentace", "Planned documentation")}</h2><p>${photoText("Pro tento rok zatím nebyla pořízena fotografie.", "No photograph has been recorded for this year.")}</p></div>`;

const photo = event.photos[0];
return `<div class="single-photo-viewer">
  <div class="single-photo-frame" aria-busy="false">
    <button class="history-photo single-photo" type="button" data-fullscreen-photo aria-label="${photoText("Otevřít fotografii 1 z", "Open photograph 1 of")} ${event.photos.length}"><img src="${archiveEscape(photo.src)}" alt="${archiveEscape(photo.alt)}"/></button>
    ${inlinePhotoLoadingMarkup(true)}
  </div>
  <div class="single-photo-controls"><button class="load-next-photo" type="button" ${event.photos.length < 2 ? 'disabled' : ''}>${photoText("Načíst další fotografii", "Load next photograph")}</button><span class="photo-counter" aria-live="polite">1/${event.photos.length}</span></div>
</div>`;

}
function archiveLayerMarkup(event, type = "current") {
  return `<div class="archive-content ${type}" aria-label="Fotografie roku ${event?.year || ""}">${archiveEventMarkup(event)}</div>`;
}
function buildingYearNoteMarkup(place, event) {
  const english = articleLanguage === 'en';
  const year = String(event?.year || state.month.slice(0,4));
  const note = window.pragueProjectNotes?.[place.id]?.[year];
  const title = note ? note[english ? 2 : 0] : (english ? 'A record of change' : 'Záznam proměny');
  const text = note ? note[english ? 3 : 1] : (english
    ? 'This annual record follows the site, its surroundings and the traces of everyday use. Returning to the same viewpoints helps future generations see how the place changes over time.'
    : 'Roční záznam sleduje místo, jeho okolí a stopy každodenního používání. Návrat ke stejným pohledům umožňuje budoucím generacím sledovat, jak se prostor postupně proměňuje.');
  return `<h1 class="building-project-title" id="building-project-title">${archiveEscape(place.name)}</h1><span class="building-note-year">${archiveEscape(year)}</span><h2>${archiveEscape(title)}</h2><p>${archiveEscape(text)}</p>${note ? `<button class="building-read-more" type="button" data-read-building aria-haspopup="dialog">${english ? 'Open description' : 'Otevřít popis'}</button>` : ''}`;
}
function openBuildingDescription() {
  const place = detailPlace();
  if (!place) return;
  const english = articleLanguage === 'en';
  const year = String(eventsForMonth(place,state.month)?.year || state.month.slice(0,4));
  const note = window.pragueProjectNotes?.[place.id]?.[year];
  if (!note) return;
  let dialog = $('#building-description-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'building-description-dialog';
    dialog.className = 'building-description-dialog';
    dialog.setAttribute('aria-labelledby','building-description-title');
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    document.body.append(dialog);
  }
  dialog.lang = articleLanguage;
  const paragraphs = note[english ? 5 : 4] || [note[english ? 3 : 1]];
  dialog.innerHTML = `<header class="building-description-header"><span>${archiveEscape(place.name)} · ${archiveEscape(year)}</span><button class="building-description-close" type="button" aria-label="${english ? 'Close description' : 'Zavřít popis'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><article class="building-description-body"><h2 id="building-description-title">${archiveEscape(note[english ? 2 : 0])}</h2>${paragraphs.map(text=>`<p>${archiveEscape(text)}</p>`).join('')}</article>`;
  dialog.querySelector('.building-description-close').addEventListener('click',()=>dialog.close());
  dialog.style.paddingBottom = '0px';
  dialog.showModal();
  const contentHeight = dialog.getBoundingClientRect().height;
  dialog.style.paddingBottom = `${Math.max(0,(window.innerHeight-contentHeight)/2)}px`;
}

async function renderBuildingYearNote(place, animate = false, imageReady = Promise.resolve()) {
  const note = $('#building-year-note');
  if (!note || !place) return;
  const token=(note._transitionToken || 0)+1;note._transitionToken=token;
  const motion=animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  note.getAnimations().forEach(animation=>animation.cancel());
  if(motion){await note.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'}).finished.catch(()=>{});if(note._transitionToken!==token || !note.isConnected)return;}
  await imageReady;
  if(note._transitionToken!==token || !note.isConnected)return;
  note.lang = articleLanguage;
  note.setAttribute('aria-label', articleLanguage === 'en' ? 'About this year' : 'O tomto roce');
  note.innerHTML = buildingYearNoteMarkup(place, eventsForMonth(place,state.month));
  note.scrollTop = 0;
  note.getAnimations().forEach(animation=>animation.cancel());
  if(motion)note.animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-out'});
}

function historyMarkup(place) {
  const event = eventsForMonth(place, state.month);
  return `<section class="detail-page" aria-labelledby="building-project-title">
    <div class="building-record-layout"><aside class="building-year-note" id="building-year-note" lang="${articleLanguage}" aria-label="${articleLanguage === 'en' ? 'About this year' : 'O tomto roce'}">${buildingYearNoteMarkup(place,event)}</aside><div class="archive-stage" id="archive-stage" aria-live="polite">${archiveLayerMarkup(event)}</div></div>
  </section>`;
}
async function renderArchiveEvent(place, animate = false) {
  let releaseDescription;
  const imageReady=animate?new Promise(resolve=>{releaseDescription=resolve;}):Promise.resolve();
  renderBuildingYearNote(place, animate, imageReady);
  const stage = $('#archive-stage');
  if (!stage) return;
  const event = eventsForMonth(place, state.month);
  const token = (state.archiveRenderToken || 0) + 1;
  state.archiveRenderToken = token;
  if (animate) {
    stage.innerHTML = `<div class="archive-content current"><div class="single-photo-viewer">
      <div class="single-photo-frame is-loading" aria-busy="true">${inlinePhotoLoadingMarkup()}</div>
      <div class="single-photo-controls" style="visibility:hidden" aria-hidden="true"><span>${photoText("Načíst další fotografii", "Load next photograph")}</span><span>1/1</span></div>
    </div></div>`;
    const progress = startInlinePhotoLoading(stage);
    await Promise.all([
      Promise.all(event?.photos.map(photo => preloadPhoto(photo.src)) || []),
      new Promise(resolve => window.setTimeout(resolve, 1000)),
    ]);
    progress?.cancel();
    if (token !== state.archiveRenderToken || detailPlace()?.id !== place.id || !stage.isConnected) return;
  }
  stage.innerHTML = archiveLayerMarkup(event);
  prepareImages(stage);
  setupPhotoViewer(stage);
  if(animate){
    const image=stage.querySelector('img');
    if(image)await preloadPhoto(image.currentSrc || image.src);
    await new Promise(resolve=>window.setTimeout(resolve,460));
    if(token===state.archiveRenderToken && stage.isConnected)releaseDescription();
  }
}
function syncHash() {
  const next = state.detailPlaceId ? `#place/${state.detailPlaceId}` : "#archive";
  if (location.hash !== next) history.replaceState(null, "", next);
}
let archiveLoadingProgress = null;
function showArchiveLoading() {
  let overlay = document.querySelector('.archive-loading');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'archive-loading';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = `<img src="./city-logo.svg" width="112" height="112" alt=""/><p>${photoText("Načítání snímků z analogového archivu", "sourcing images from analog archive")}</p><span class="city-loading-progress inline-loading-progress" aria-hidden="true"><span class="archive-progress-fill inline-progress-fill"></span></span>`.replace('./city-logo.svg', archiveLogo);
    document.body.append(overlay);
  }
overlay.querySelector('.building-loading-drawing')?.remove();
const loadingPlace=detailPlace();
if(loadingPlace && !window.archiveCity){const drawing=new Image();drawing.className='building-loading-drawing';drawing.src=`./public/images/projects/${loadingPlace.id}-animated.svg?v=2`;drawing.alt=loadingPlace.name;overlay.prepend(drawing);}
overlay.setAttribute('aria-label',photoText('Načítání projektu','Loading project'));
overlay.classList.add('is-loading');
archiveLoadingProgress?.cancel();
archiveLoadingProgress = startInlinePhotoLoading(overlay, 2800);

  $('.app-shell').inert = true;
  $('.topbar').inert = true;
}
function hideArchiveLoading() {
  archiveLoadingProgress?.cancel();
  archiveLoadingProgress = null;
  document.querySelector('.archive-loading')?.classList.remove('is-loading');
  $('.app-shell').inert = false;
  $('.topbar').inert = false;
}
function openDetail(placeId, { updateUrl = true, showLoading = true, direct = false } = {}) {
  state.locateOpenToken = (state.locateOpenToken || 0) + 1;

  const place = places.find((item) => item.id === placeId); if (!place) return;
  document.querySelector('.topbar')?.classList.remove('detail-menu-open','detail-header-arriving','detail-menu-closing');
  document.querySelector('#detail-menu-toggle')?.setAttribute('aria-expanded','false');
  if(document.querySelector('#detail-menu-toggle'))document.querySelector('#detail-menu-toggle').textContent='Menu';
  state.detailReturnTo = direct ? 'project' : 'map';
  state.detailPlaceId = placeId; state.placeId = placeId;
  const nearest = [...place.history].sort((a, b) => Math.abs(monthIndex(a.month) - monthIndex(state.month)) - Math.abs(monthIndex(b.month) - monthIndex(state.month)))[0];
  if (nearest) state.month = nearest.month;
  const openToken = (state.detailOpenToken || 0) + 1; state.detailOpenToken = openToken;
const selectedEvent = eventsForMonth(place, state.month);
if (showLoading) showArchiveLoading();
$('#explore-layout').classList.add('is-leaving');
const preload = Promise.all(selectedEvent?.photos.map(photo => preloadPhoto(photo.src)) || []);
const minimumLoading = new Promise(resolve => window.setTimeout(resolve, showLoading ? 3000 : 160));
Promise.all([preload, minimumLoading]).then(() => {
  if (openToken !== state.detailOpenToken || state.detailPlaceId !== placeId) return;
if (direct) {
  citySectionRequest++;
  $('#news-view').hidden = true;
  if ($('#projects-view')) $('#projects-view').hidden = true;
  if ($('#about-view')) $('#about-view').hidden = true;
  if ($('#analog-view')) $('#analog-view').hidden = true;
  $('#archive-view').hidden = false;
  document.querySelectorAll('[data-city-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.cityView==='archive')));
}
$('#explore-layout').hidden = true;
  $('#place-detail').innerHTML = historyMarkup(place);
  $('.topbar').classList.add('detail-header-arriving');
  $('#place-detail').hidden = false;
  window.setTimeout(()=>$('.topbar').classList.remove('detail-header-arriving'),380);
  prepareImages($('#place-detail'));
  setupPhotoViewer($('#place-detail'));
  $('#detail-title').textContent = place.name;
  $('#detail-title').hidden = false;
  $('#detail-back').hidden = false;
  updateProjectBackLabel();
  if($('#projects-view'))document.querySelectorAll('[data-city-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.cityView==='projects')));
  renderMonthTrack(false);
  requestAnimationFrame(() => {
    if (openToken !== state.detailOpenToken || state.detailPlaceId !== placeId) return;
    $('#place-detail').classList.add('is-visible');
    if (showLoading) hideArchiveLoading();
    revealTimeline();
    revealBackControls();
  });
});
  renderMonthTrack(true); updateMarkerStyles(); if (updateUrl) syncHash();
  if (state.map && !direct) state.map.flyTo(place.coordinates, Math.max(state.map.getZoom(), 14), { duration: .65 });
}
function closeDetail({ updateUrl = true } = {}) {
  const returningHeader=document.querySelector('.topbar');
  if(matchMedia('(max-width:800px)').matches){returningHeader.classList.add('detail-returning');window.setTimeout(()=>returningHeader.classList.remove('detail-returning'),420);}
  document.querySelector('.topbar')?.classList.remove('detail-menu-open','detail-header-arriving','detail-menu-closing');
  document.querySelector('#detail-menu-toggle')?.setAttribute('aria-expanded','false');
  if(document.querySelector('#detail-menu-toggle'))document.querySelector('#detail-menu-toggle').textContent='Menu';
  hideArchiveLoading();
  state.detailOpenToken = (state.detailOpenToken || 0) + 1;
  state.archiveRenderToken = (state.archiveRenderToken || 0) + 1;
  $("#place-detail").classList.remove("is-visible");
  $("#detail-title").hidden = true;
  $("#detail-back").hidden = true;
  window.setTimeout(() => { $("#place-detail").hidden = true; $("#explore-layout").hidden = false; $("#explore-layout").classList.remove("is-leaving"); state.map?.invalidateSize(); updateAerialMap(); renderPlaces(true); updateMarkerStyles(true); }, 320);
  state.detailPlaceId = null; state.placeId = null; renderMonthTrack(false); if (updateUrl) syncHash();
}
function returnToMap() {
  state.locateOpenToken = (state.locateOpenToken || 0) + 1;
  if (state.detailPlaceId) closeDetail();
  else { state.placeId = null; renderPlaces(true); updateMarkerStyles(true); }
  if (state.map) state.map.flyTo(archiveCenter, 12, { duration: .65 });
}
function openPhoto(button) {
  const image = button.querySelector("img"), row = button.closest(".history-row"), lightbox = $("#photo-lightbox");
  if (!image) return;
  lightboxPhotos = [...(row || button.parentElement).querySelectorAll("[data-fullscreen-photo] img")].map((photo) => ({ src: photo.src, alt: photo.alt }));
  if (!lightboxPhotos.length) lightboxPhotos = [{ src: image.src, alt: image.alt }];
  lightboxPhotoIndex = Math.max(0, lightboxPhotos.findIndex((photo) => photo.src === image.src && photo.alt === image.alt));
  renderLightboxPhoto();
  lightbox.hidden = false; requestAnimationFrame(() => lightbox.classList.add("is-open"));
}
function renderLightboxPhoto() {
  const photo = lightboxPhotos[lightboxPhotoIndex];
  if (!photo) return;
  const preview = $("#photo-lightbox-image"); preview.src = photo.src; preview.alt = photo.alt;
  prepareImage(preview);
  const disabled = lightboxPhotos.length < 2;
  $("#photo-lightbox-prev").disabled = disabled;
  $("#photo-lightbox-next").disabled = disabled;
}
function moveLightboxPhoto(direction) {
  if (lightboxPhotos.length < 2) return;
  lightboxPhotoIndex = (lightboxPhotoIndex + direction + lightboxPhotos.length) % lightboxPhotos.length;
  renderLightboxPhoto();
}
function closePhoto() { const box = $("#photo-lightbox"); box.classList.remove("is-open"); window.setTimeout(() => { if (!box.classList.contains("is-open")) box.hidden = true; }, 220); }
const aerialLayers=(window.pragueMapImagery || []).map(item=>[item.year,item]).sort((a,b)=>b[0]-a[0]);
let aerialLayer=null, pendingAerialLayer=null, aerialTransition=null;
let aerialStatus='loading';
function selectedAerialCapture(){
  const year=Number(state.month.slice(0,4));
  return aerialLayers.find(([capture])=>capture<=year) || aerialLayers[aerialLayers.length-1] || [null,null];
}
function updateMapSourceLabel(status=aerialStatus){
  aerialStatus=status;
  const label=document.querySelector('.aerial-fallback-label');if(!label)return;
  const english=articleLanguage==='en';
  const config=aerialLayer?.imageryConfig || selectedAerialCapture()[1];
  const date=config?.releaseDate;
  const release=date?date.split('-').reverse().join('.') : '';
  label.hidden=false;
  label.textContent=status==='fallback'?(english?'Current satellite map · archive temporarily unavailable':'Aktuální satelitní mapa · archiv dočasně nedostupný'):
    status==='loading'?(english?'Loading map':'Načítání mapy'):
    (english?'Archive map · published ':'Archivní mapa · vydáno ')+release;
  label.title=english?'Basemap publication date; individual imagery may have been captured earlier.':'Datum vydání mapového podkladu; jednotlivé snímky mohou pocházet z dřívějšího období.';
}
function presentAerialLayer(next){
  if(state.detailPlaceId || selectedAerialCapture()[0]!==next.captureYear || !next.archiveReady || next.isLoading())return;
  if(aerialLayer===next){updateMapSourceLabel('ready');return;}
  aerialTransition?.finish();
  const previous=aerialLayer;
  aerialLayer=next;pendingAerialLayer=null;
  previous?.setZIndex(2);next.setZIndex(3).setOpacity(1);
  next.getContainer()?.setAttribute('data-aerial-active','true');
  updateMapSourceLabel('ready');
  const finish=()=>{previous?.remove();next.setZIndex(2);aerialTransition=null;};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
  const animation=next.getContainer().animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-in-out'});
  aerialTransition={finish:()=>{animation.onfinish=null;animation.cancel();finish();}};
  animation.onfinish=finish;
}
function createAerialLayer(year,config){
  const next=L.tileLayer(config.url,{
    className:'aerial-tiles',opacity:0,zIndex:1,maxZoom:20,maxNativeZoom:19,detectRetina:true,
    noWrap:true,keepBuffer:3,updateWhenIdle:false,updateInterval:150,
    attribution:'<a href="https://livingatlas.arcgis.com/wayback/" target="_blank" rel="noopener">Esri World Imagery Wayback</a> · Esri, Maxar, Earthstar Geographics, GIS User Community'
  });
  next.captureYear=year;next.imageryConfig=config;next.archiveReady=false;next.archiveLoadedTiles=0;
  next.on('add',()=>{next.getContainer()?.setAttribute('data-aerial-year',String(year));next.getContainer()?.setAttribute('data-map-release',config.releaseDate);});
  next.on('loading',()=>{next.archiveReady=false;next.archiveLoadedTiles=0;next.getContainer()?.setAttribute('data-aerial-ready','false');});
  next.on('tileload',()=>{next.archiveLoadedTiles++;});
  next.on('load',()=>{
    next.archiveReady=next.archiveLoadedTiles>0;
    next.getContainer()?.setAttribute('data-aerial-ready',String(next.archiveReady));
    if(selectedAerialCapture()[0]!==year)return;
    if(next.archiveReady){presentAerialLayer(next);return;}
    if(pendingAerialLayer===next){pendingAerialLayer=null;next.remove();}
    if(aerialLayer){updateMapSourceLabel('ready');return;}
    updateMapSourceLabel('fallback');
  });
  return next;
}
function updateAerialMap(){
  if(!state.map || state.detailPlaceId || window.archiveCity)return;
  const [year,config]=selectedAerialCapture();if(!config){updateMapSourceLabel('fallback');return;}
  if(pendingAerialLayer?.captureYear===year)return pendingAerialLayer;
  pendingAerialLayer?.remove();pendingAerialLayer=null;
  if(aerialLayer?.captureYear===year){updateMapSourceLabel('ready');return aerialLayer;}
  updateMapSourceLabel('loading');
  const next=createAerialLayer(year,config);pendingAerialLayer=next;next.addTo(state.map);return next;
}

async function setupMap() {
  state.map = L.map("map", { zoomControl: false, scrollWheelZoom: true, preferCanvas: true, maxZoom:19 }).setView(archiveCenter, 12);
  state.map.attributionControl.setPosition("bottomleft").setPrefix(false);
  state.map.on("moveend", reorderPlacesForMap);
  state.map.on('movestart',()=>document.querySelectorAll('.map-pin.has-open-hint').forEach(pin=>pin.classList.remove('has-open-hint')));
  state.map.on('moveend',refreshMapOpenHint);
  const resizeMapPhotographs=()=>{const phone=matchMedia('(max-width:800px)').matches;const size=Math.max(80,Math.min(phone?120:240,96+(state.map.getZoom()-12)*(phone?12:42)));document.getElementById('map').style.setProperty('--map-photo-size',`${size}px`);};
  state.map.on('zoomend',resizeMapPhotographs);window.addEventListener('resize',resizeMapPhotographs,{passive:true});resizeMapPhotographs();
  const initialAerialLayer = updateAerialMap();
if(window.archiveCity) {
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,zIndex:0,attribution:'© OpenStreetMap contributors'}).addTo(state.map);
} else {
  L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:19,detectRetina:true,zIndex:0,attribution:'Esri, Vantor, Earthstar Geographics, GIS User Community'}).addTo(state.map);
  const source=L.control({position:'bottomleft'});
  source.onAdd=()=>{const label=L.DomUtil.create('div','aerial-fallback-label');label.textContent=articleLanguage==='en'?'Loading map':'Načítání mapy';return label;};source.addTo(state.map);updateMapSourceLabel();
}

  // Let the visible map load before warming the rest of the photo archive.
  const photoWarmup = window.setTimeout(preloadAllPhotos, 3500);
  initialAerialLayer?.once("load", () => {
    window.clearTimeout(photoWarmup);
    preloadAllPhotos();
  });
  L.control.zoom({ position: "bottomright" }).addTo(state.map);
  for (const place of places.filter(item=>item.coordinates)) { const marker = L.marker(place.coordinates).addTo(state.map); marker.on("click", () => openDetail(place.id)); state.markers.set(place.id, marker); }
  updateMarkerStyles(!document.documentElement.classList.contains('city-entering')); setTimeout(() => state.map.invalidateSize(), 80);
}

$("#month-back").innerHTML = '<span class="timeline-arrow" aria-hidden="true"><svg viewBox="0 0 16 24"><path d="m11 5-7 7 7 7"/></svg></span>' + '<span class="timeline-arrow-label">Previous year</span>'; $("#month-forward").innerHTML = '<span class="timeline-arrow" aria-hidden="true"><svg viewBox="0 0 16 24"><path d="m5 5 7 7-7 7"/></svg></span>' + '<span class="timeline-arrow-label">Next year</span>'; $("#map-home").innerHTML = icon("locate");
$("#detail-back").addEventListener("click", returnToProject);
$(".topbar-brand").addEventListener("click", (event) => { event.preventDefault(); setCitySection('archive'); returnToMap(); });
$("#month-back").addEventListener("click", () => nudgeMonth(-1)); $("#month-forward").addEventListener("click", () => nudgeMonth(1));
$("#map-home").addEventListener("click", () => { state.placeId = null; renderPlaces(); updateMarkerStyles(); state.map.flyTo(archiveCenter, 12, { duration: .65 }); });
window.addEventListener("resize", () => { renderMonthTrack(false); state.map?.invalidateSize(); });
$("#place-detail").addEventListener("click", event => { if (event.target.closest("[data-read-building]")) openBuildingDescription(); });
$("#place-detail").addEventListener("click", (event) => { const button = event.target.closest("[data-fullscreen-photo]"); if (button) openPhoto(button); });
$("#photo-lightbox-close").innerHTML = icon("close"); $("#photo-lightbox-close").addEventListener("click", closePhoto);
$("#photo-lightbox-prev").addEventListener("click", () => moveLightboxPhoto(-1));
$("#photo-lightbox-next").addEventListener("click", () => moveLightboxPhoto(1));
$("#photo-lightbox").addEventListener("click", (event) => { if (event.target === $("#photo-lightbox")) closePhoto(); });
document.addEventListener("keydown", (event) => {
  if ($('#building-description-dialog')?.open) return;
  if (event.key === 'Escape' && $('#news-article-dialog').open) { closeNewsArticle(); return; }
  if (!$("#photo-lightbox").hidden && (event.key === "ArrowLeft" || event.key === "ArrowRight")) { event.preventDefault(); moveLightboxPhoto(event.key === "ArrowLeft" ? -1 : 1); return; }
  if (event.key === "Escape" && !$("#photo-lightbox").hidden) closePhoto();
  else if (event.key === "Escape" && state.detailPlaceId) returnToProject();
  if (!$("#archive-view").hidden && (event.key === "ArrowLeft" || event.key === "ArrowRight") && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !event.target.closest?.("#map")) nudgeMonth(event.key === "ArrowLeft" ? -1 : 1);
});
$("#place-search").addEventListener("input", (event) => { state.query = event.target.value; renderPlaces(); updateMarkerStyles(); renderSiteSearch(); });
$("#place-search").addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); $("#site-search-results").querySelector("button")?.click(); } else if (event.key === "Escape") setHeaderPanel(""); });
document.querySelectorAll("[data-info]").forEach((button) => button.addEventListener("click", () => { $("#info-title").textContent = button.dataset.info; $("#info-dialog").hidden = false; requestAnimationFrame(() => $("#info-dialog").classList.add("is-open")); }));
$("#info-close").addEventListener("click", () => { $("#info-dialog").classList.remove("is-open"); setTimeout(() => { $("#info-dialog").hidden = true; }, 180); });
window.addEventListener("hashchange", () => { const id = location.hash.startsWith("#place/") ? location.hash.slice(7) : null; if (id && id !== state.detailPlaceId) openDetail(id, { updateUrl: false }); else if (!id && state.detailPlaceId) closeDetail({ updateUrl: false }); });

setupMap(); renderMonthTrack(); renderPlaces(!document.documentElement.classList.contains('city-entering'));
window.addEventListener('archive-map-visible', () => { if (!state.detailPlaceId) { renderPlaces(true); updateMarkerStyles(true); } });
window.addEventListener('pageshow', event => { if (event.persisted && !state.detailPlaceId) { renderPlaces(true); updateMarkerStyles(true); } });
const initialPlace = location.hash.startsWith("#place/") ? location.hash.slice(7) : null;
if (initialPlace) openDetail(initialPlace, { updateUrl: false, showLoading: false });

const header = $(".topbar");
const searchToggle = $(".mobile-search-toggle");
const menuToggle = $(".mobile-menu-toggle");
const detailToolbar = document.createElement('div');
detailToolbar.className = 'mobile-detail-toolbar';
detailToolbar.innerHTML = '<button type="button" id="mobile-detail-back">Zpět</button><button type="button" id="detail-menu-toggle" aria-expanded="false">Menu</button>';
header.prepend(detailToolbar);
$('#mobile-detail-back').addEventListener('click',returnToProject);
let detailMenuClosingTimer;
$('#detail-menu-toggle').addEventListener('click',()=>{
  window.clearTimeout(detailMenuClosingTimer);
  const expanded=header.classList.toggle('detail-menu-open');
  header.classList.toggle('detail-menu-closing',!expanded);
  if(!expanded)detailMenuClosingTimer=window.setTimeout(()=>header.classList.remove('detail-menu-closing'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:380);
  $('#detail-menu-toggle').setAttribute('aria-expanded',String(expanded));
  $('#detail-menu-toggle').textContent=expanded?(articleLanguage==='en'?'Hide':'Skrýt'):'Menu';
  if(!expanded)setHeaderPanel('');
});

function setHeaderPanel(panel) {
  header.dataset.panel = panel; if (panel !== "search") $("#site-search-results").hidden = true;
  searchToggle.setAttribute("aria-expanded", String(panel === "search"));
  menuToggle?.setAttribute("aria-expanded", String(panel === "menu"));
}

searchToggle.addEventListener("click", () => {
  const opening = header.dataset.panel !== "search";
  setHeaderPanel(opening ? "search" : "");
  if (opening) { renderSiteSearch(); $("#place-search").focus(); }
});
menuToggle?.addEventListener("click", () => {
  setHeaderPanel(header.dataset.panel === "menu" ? "" : "menu");
});
$("#header-menu").addEventListener("click", (event) => {
  if (event.target.closest("[data-info]")) setHeaderPanel("");
});
document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setHeaderPanel("");
});
header.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !header.dataset.panel) return;
  const toggle = header.dataset.panel === "search" ? searchToggle : menuToggle;
  setHeaderPanel("");
  toggle?.focus();
});

// A city journal sits alongside the photographic map archive.
const cityNewsArticles = window.journalArticles.filter(article => window.archiveCity ? !article.pragueOnly : !article.otherCitiesOnly);
let journalEntranceObserver;
function prepareJournalEntrance() {
  const journal = $('#news-view');
  journalEntranceObserver?.disconnect();
  const cards = [...journal.querySelectorAll('.news-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cards.forEach(card => {
    card.classList.toggle('journal-reveal-pending', !reduced);
    card.classList.remove('journal-reveal-visible');
    card.style.transitionDelay = '0ms';
  });
  const intro = document.querySelector('#prague-intro');
  if (reduced || !cards.length || document.documentElement.classList.contains('prague-intro-pending') || (intro && !intro.hidden && intro.dataset.phase !== 'reveal')) return;
  journalEntranceObserver = new IntersectionObserver(entries => {
    let stagger = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = `${stagger++ * 110}ms`;
      entry.target.classList.add('journal-reveal-visible');
      journalEntranceObserver.unobserve(entry.target);
    });
  }, { root: journal, threshold: .08 });
  cards.forEach(card => journalEntranceObserver.observe(card));
}
document.addEventListener('prague-intro-finished', prepareJournalEntrance);
document.addEventListener('prague-intro-revealing', prepareJournalEntrance);
window.addEventListener('pageshow', event => { if (event.persisted) prepareJournalEntrance(); });
function articleReadingMinutes(article) {
  const words=[article.title,article.summary,...(article.paragraphs || [])].join(' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1,Math.ceil(words/200));
}
function renderCityNews() {
  const root = $('#news-view');
  if (root.children.length) return;
  const cityTitle = window.archiveCity?.title || 'Paměť Prahy';
  const localImages = places.flatMap(place => place.history.filter(entry => entry.photos?.length && entry.kind !== 'planned').map(entry => entry.photos[0])).filter(photo => !photo.src.endsWith('.svg'));
  cityNewsArticles.forEach((article, index) => {
    article.image ||= localImages[index === 2 ? Math.min(2, localImages.length - 1) : 0]?.src || './public/images/mission/analog-archive.png';
    article.alt ||= `A photographic record from ${cityTitle}.`;
  });
  root.innerHTML = `<div class="news-grid">${cityNewsArticles.map(localizedNewsArticle).map((article,index) => `<article class="news-card ${index === 0 ? 'news-card-featured' : ''}"><button class="news-story" type="button" data-news-article="${index}" aria-label="${articleUI('read')}: ${archiveEscape(article.title)}"><div class="news-image"><img src="${archiveEscape(article.image)}" alt="${archiveEscape(article.alt)}" loading="lazy" /></div><div class="news-card-copy"><h2>${article.title}</h2><p class="news-summary">${archiveEscape((article.paragraphs?.[0] || article.summary).length>180?(article.paragraphs?.[0] || article.summary).slice(0,177).replace(/\s+\S*$/,'')+'…':(article.paragraphs?.[0] || article.summary))}</p><div class="news-card-meta"><span class="news-read-more">${articleLanguage==='en'?'Open article':'Otevřít článek'} <span aria-hidden="true">→</span></span><span class="news-reading-time">${articleReadingMinutes(article)} ${articleLanguage==='en'?'min read':'min čtení'}</span></div></div></button></article>`).join('')}</div>`;
  prepareImages(root);
  root.querySelectorAll('[data-news-article]').forEach(button => button.addEventListener('click', () => openNewsArticle(Number(button.dataset.newsArticle))));
  prepareJournalEntrance();
}
function revealBackControls() {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('#detail-back,#mobile-detail-back').forEach(button=>{button.getAnimations().forEach(animation=>animation.cancel());button.animate([{opacity:0},{opacity:1}],{duration:300,delay:600,fill:'backwards',easing:'ease-out'});});
}
function revealTimeline() {
  const timeline=document.querySelector('#archive-view .timeline');
  if(!timeline || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  timeline.getAnimations().forEach(animation=>animation.cancel());
  timeline.animate([{opacity:0,transform:'translateY(-42px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.16,1,.3,1)'});
}
function animateArchiveEntrance() {
  const archive=$('#archive-view'), intro=document.querySelector('#prague-intro');
  if(archive.hidden || document.documentElement.classList.contains('prague-intro-pending') || (intro && !intro.hidden && intro.dataset.phase!=='reveal')) return;
  archive.classList.remove('is-entering');
  void archive.offsetWidth;
  archive.classList.add('is-entering');
  revealTimeline();
}
document.addEventListener('prague-intro-revealing',animateArchiveEntrance);
document.addEventListener('prague-intro-finished',animateArchiveEntrance);
window.addEventListener('pageshow',()=>animateArchiveEntrance());
let projectsSearchQuery = '';
function projectCaptureRange(place) {
  const years=place.history.filter(event=>event.photos?.length).map(event=>String(event.year)).sort();
  return years.length ? `${articleLanguage==='en'?'From':'Od'} ${years[0]}` : (place.metroStation?(articleLanguage==='en'?'Planned':'Plánováno'):'');
}
function renderProjectIntroduction() {
  const root=$('#projects-view'), place=places.find(p=>p.id===decodeURIComponent(location.hash.slice(9)));
  if(!root || !place)return;
  const en=articleLanguage==='en';
  const firstNote=window.pragueProjectNotes?.[place.id]?.[String(place.history[0]?.year)];
  const paragraphs=firstNote?.[en?5:4] || [];
  const overview=place.metroStation?(en?place.descriptionEn:place.description):(paragraphs[1] || place.description);
  const context=(place.metroStation?(en?place.contextEn:place.context):paragraphs[2]) || (en?'We return to the same viewpoints to follow change over time.':'Vracíme se ke stejným pohledům a sledujeme proměnu v čase.');
  root.classList.add('project-introduction');root.classList.remove('project-content-ready');root.lang=articleLanguage;
  const stages=en?['Baseline documentation','Following the transformation','Architecture and public life']:['Výchozí dokumentace','Sledování proměny','Architektura a veřejný život'];
  root.innerHTML=`<article class="project-introduction-content"><button type="button" class="project-intro-back">${en?'All projects':'Všechny projekty'}</button><div class="project-intro-heading"><img src="./public/images/projects/${place.id}-animated.svg?v=2" width="300" height="300" alt="${place.name}"/><div><h1>${archiveEscape(place.name)}</h1><p class="project-intro-years">${projectCaptureRange(place)}</p><p>${archiveEscape(overview)}</p><p>${archiveEscape(context)}</p></div></div><section class="project-intro-stages"><h2>${en?'Documentation stages':'Etapy dokumentace'}</h2>${place.history.map((event,i)=>{const photo=event.photos?.[0];return `<button type="button" class="project-stage-link" data-project-year="${event.month}"><span class="project-stage-image">${photo?`<img src="${archiveEscape(photo.src)}" alt="${archiveEscape(place.name)} · ${event.year}" loading="lazy"/>`:`<span class="project-stage-planned">${en?'Planned':'Plánováno'}</span>`}</span><span class="project-stage-year">${event.year}</span><span class="project-stage-copy"><strong>${archiveEscape(window.pragueProjectNotes?.[place.id]?.[String(event.year)]?.[en?2:0] || stages[i] || stages[2])}</strong></span></button>`;}).join('')}</section></article>`;
  if(place.metroStation && !place.history.length){
    root.querySelectorAll('.project-intro-heading > div > p:not(.project-intro-years)').forEach(element=>element.remove());
    const phases=root.querySelector('.project-intro-stages');phases.classList.add('metro-planned-stages');
    phases.innerHTML=`<h2>${en?'Documentation phases':'Etapy dokumentace'}</h2>${Array.from({length:3},(_,index)=>`<div class="metro-documentation-phase"><h3>${en?'Phase':'Fáze'} ${index+1}</h3><p>${en?'Planned':'Plánováno'}</p></div>`).join('')}`;
  }
  root.querySelectorAll('.project-stage-image img').forEach(image=>image.addEventListener('error',()=>{const label=document.createElement('span');label.className='project-stage-planned';label.textContent=en?'Planned':'Plánováno';image.replaceWith(label);},{once:true}));
  root.querySelector('.project-intro-back').addEventListener('click',()=>{history.replaceState(null,'','#projects');renderPragueProjects();});
  root.querySelectorAll('[data-project-year]').forEach(button=>button.addEventListener('click',()=>{state.month=button.dataset.projectYear;openDetail(place.id,{direct:true});}));
const drawing=root.querySelector('.project-intro-heading > img');
const reveal=()=>{
  const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1600;
  window.setTimeout(()=>{if(drawing.isConnected && root.querySelector('.project-intro-heading > img')===drawing)root.classList.add('project-content-ready');},delay);
};
if(drawing.complete && drawing.naturalWidth)reveal();
else drawing.addEventListener('load',reveal,{once:true});
drawing.addEventListener('error',()=>root.classList.add('project-content-ready'),{once:true});
  prepareImages(root);root.scrollTop=0;
}
function returnToProject() {
  const id=state.detailPlaceId;
  if(state.detailReturnTo === 'map') {
    closeDetail({updateUrl:false});
    history.replaceState(null,'','#archive');
    setCitySection('archive',false,true);
    return;
  }
  if(!$('#projects-view')){closeDetail();return;}
  closeDetail({updateUrl:false});
  history.replaceState(null,'',id?`#project/${encodeURIComponent(id)}`:'#projects');
  setCitySection('projects',false);
}
function updateProjectBackLabel() {
  if(!$('#projects-view'))return;
  const en=articleLanguage==='en';
  $('#detail-back .detail-back-label').textContent=en?'Back':'Zpět';
  $('#detail-back .detail-back-short').textContent=en?'Back':'Zpět';
  $('#detail-back').setAttribute('aria-label',en?'Back':'Zpět');
}

function renderPragueProjects() {
  const root=$('#projects-view');
  if(!root)return;
  if(location.hash.startsWith('#project/') && places.some(p=>p.id===decodeURIComponent(location.hash.slice(9)))){renderProjectIntroduction();return;}
  root.classList.remove('project-introduction');
  const english=articleLanguage==='en';
  root.lang=english?'en':'cs';
  root.replaceChildren();
  const content=document.createElement('div');content.className='projects-content';
  const heading=document.createElement('h1');heading.textContent=english?'Architectural and sociological projects shaping Prague':'Architektonické a sociologické projekty rozvíjející Prahu';content.append(heading);
  const form=document.createElement('form');form.className='projects-search';form.setAttribute('role','search');
  const label=document.createElement('label');label.className='visually-hidden';label.htmlFor='projects-search-input';label.textContent=english?'Search projects':'Hledat projekt';
  const symbol=document.createElement('span');symbol.className='projects-search-icon';symbol.setAttribute('aria-hidden','true');symbol.innerHTML='<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
  const input=document.createElement('input');input.id='projects-search-input';input.type='search';input.autocomplete='off';input.placeholder=label.textContent;input.value=projectsSearchQuery;input.setAttribute('aria-controls','projects-card-list');
  const status=document.createElement('p');status.className='visually-hidden';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  form.append(label,symbol,input);content.prepend(form);content.append(status);
  const list=document.createElement('div');list.className='projects-cards';list.id='projects-card-list';
  const photographed=places.filter(place=>place.metroStation || place.history.some(event=>event.kind!=='planned' && event.photos?.length));
  function drawProjects(){
    const query=normalizeText(projectsSearchQuery.trim());
    const matches=photographed.filter(place=>!query || normalizeText(`${place.name} ${place.aliases || ''} ${place.subtitle || ''} ${place.category || ''}`).includes(query));
    list.replaceChildren();
    for(const place of matches){
      const card=document.createElement('article');card.className='place-card';
      const link=document.createElement('a');link.href=`#project/${encodeURIComponent(place.id)}`;link.className='place-card-main project-card';link.setAttribute('aria-label',`${english?'Explore':'Prozkoumat'} ${place.name}`);
      const imageWrap=document.createElement('div');imageWrap.className='place-image-wrap project-drawing-wrap';
      const image=document.createElement('img');image.src=`./public/images/projects/${place.id}.svg?v=3`;image.alt=`${place.name} — ${english?'line drawing':'linková kresba'}`;image.width=240;image.height=240;image.loading='lazy';imageWrap.append(image);
      const side=document.createElement('div');side.className='place-card-side';
      const name=document.createElement('div');name.className='place-card-title';name.textContent=place.name;
      const range=document.createElement('span');range.className='project-capture-range';range.textContent=projectCaptureRange(place);
      const open=document.createElement('span');open.className='open-history';open.textContent=english?'Explore':'Prozkoumat';side.append(name,range,open);
      link.append(imageWrap,side);card.append(link);list.append(card);
      link.addEventListener('click',event=>{
        if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
        event.preventDefault();
        history.replaceState(null,'',`#project/${encodeURIComponent(place.id)}`);renderProjectIntroduction();
      });
    }
    status.textContent=english?`${matches.length} projects`:`Počet projektů: ${matches.length}`;
    if(!matches.length){const empty=document.createElement('p');empty.className='projects-empty';empty.textContent=english?'No projects match your search.':'Žádné projekty neodpovídají hledání.';list.append(empty);}
    prepareImages(list);
  }
  form.addEventListener('submit',event=>{event.preventDefault();list.querySelector('.project-card')?.click();});
  input.addEventListener('input',()=>{projectsSearchQuery=input.value;drawProjects();});
  content.append(list);root.append(content);drawProjects();
}
function createMissionRuler(initialYear='2100') {
  const ruler=document.createElement('div');ruler.className='mission-entrance-timeline';ruler.setAttribute('aria-hidden','true');
  const year=document.createElement('span');year.className='mission-entrance-year';year.textContent=initialYear;
  const viewport=document.createElement('div');viewport.className='mission-entrance-viewport';
  const track=document.createElement('div');track.className='mission-entrance-track';track.innerHTML='<i></i>'.repeat(115);viewport.append(track);
  const pointer=document.createElement('span');pointer.className='mission-entrance-pointer';ruler.append(year,viewport,pointer);
  const position=progress=>{track.style.transform=`translateX(${viewport.clientWidth/2-(94-74*progress)*8-.5}px)`;};
  return {ruler,year,position};
}
function renderPragueAbout() {
  const root = $('#about-view');
  if (!root) return;
  const english = articleLanguage === 'en';
const paragraphs = english ? [
  'Paměť Prahy is a collection of projects that will contribute to Prague’s greatest architectural, sociological, ecological and economic development by 2100. Our mission is to work with leading Czech fine art photographers to record this period on analog media and preserve these records for centuries to come.',
  'Between 2026 and 2100, Prague will write one of the defining chapters of its history. New neighbourhoods, architecture and infrastructure will change its scale and character. Just as profoundly, the city will change through the people who live here: their relationships, everyday lives and ways of sharing public space.',
  'This transformation is also an environmental responsibility. How Prague grows, manages water and energy, develops transport and makes room for nature will shape life for generations. Paměť Prahy exists to document this century of change.',
  'The record we leave is physical: analog negatives and photographic prints, carefully described and preserved. Our ambition reaches beyond 2100. With sustained care, this material can remain a witness for centuries, allowing future generations to see the Prague we inherited, the decisions we made and the city we passed on. So that a century of transformation can be remembered through many centuries to come.'
] : [
  'Paměť Prahy je kolekcí projektů, které se do roku 2100 zasadí o největší architektonický, sociologický, ale také ekologický a ekonomický rozvoj Prahy. Naší misí je ve spolupráci s předními českými uměleckými fotografy toto období zaznamenat na analogové médium a uchovat tyto záznamy po další staletí.',
  'Mezi lety 2026 a 2100 Praha napíše jednu z určujících kapitol své historie. Nové čtvrti, architektura a infrastruktura promění její měřítko i charakter. Stejně zásadně ji promění lidé, kteří v ní žijí: jejich vztahy, každodenní život a způsoby, jakými sdílejí veřejný prostor.',
  'Tato proměna je také ekologickou odpovědností. Způsob, jakým Praha poroste, bude hospodařit s vodou a energií, rozvíjet dopravu a vytvářet prostor pro přírodu, ovlivní život dalších generací. Paměť Prahy vzniká, aby toto století změn dokumentovala.',
  'Záznam, který zanecháváme, je fyzický: analogové negativy a fotografické zvětšeniny, pečlivě popsané a uchovávané. Naše ambice sahá za rok 2100. Při soustavné péči může tento materiál zůstat svědkem po celá staletí a umožnit budoucím generacím vidět Prahu, kterou jsme převzali, rozhodnutí, která jsme udělali, i město, které jsme předali dál. Aby století proměny zůstalo v paměti mnoha dalších století.'
];
  root.lang = english ? 'en' : 'cs';
  root._missionScrollCleanup?.();
  root.replaceChildren();
  const article=document.createElement('article');article.className='about-copy mission-scroll-story';
  const stage=document.createElement('div');stage.className='mission-reading-stage';article.append(stage);
  const heading=document.createElement('h1');heading.className='mission-ruler-heading';heading.setAttribute('aria-label','2100');const settledRuler=createMissionRuler();heading.append(settledRuler.ruler);stage.append(heading);
  for(const [index,text] of paragraphs.entries()){const p=document.createElement('p');p.textContent=text;if(index===0)p.style.color='#C8B477';stage.append(p);}
  const end=document.createElement('div');end.className='mission-end';
  const explore=document.createElement('a');explore.href='#projects';explore.textContent=english?'Explore projects →':'Prozkoumat projekty →';end.append(explore);stage.append(end);
  root.append(article);
  root.scrollTop=0;
  const positionRuler=()=>settledRuler.position(1);
  positionRuler();
  const resizeObserver=new ResizeObserver(positionRuler);
  resizeObserver.observe(stage);
  root._missionScrollCleanup=()=>resizeObserver.disconnect();
}
function renderAnalogArchive() {
  const root=$('#analog-view');if(!root)return;
  root._archiveObserver?.disconnect();root._archiveEvents?.abort();root.classList.remove('analog-motion');
  const english=articleLanguage==='en';
  const t=(cs,en)=>english?en:cs;
  const records=[
    ['../laboratory-film-v1',t('Fotografická laboratoř','The photographic laboratory'),
      'Fotografie v archivu vzniká působením světla a následným chemickým zpracováním. Negativ a zvětšenina jsou fyzické předměty, jejichž uchování začíná už v laboratoři: přesným postupem, čistotou a důkladným zpracováním materiálu.',
      'The photographs in the archive are made through light and chemical processing. Negatives and prints are physical objects, and their preservation begins in the laboratory: with a controlled process, cleanliness and thorough processing of the material.'],
    ['negative-bridge',t('Negativ Železničního mostu','A negative of the railway bridge'),
      'Světlo při expozici vytvoří ve světlocitlivé emulzi latentní obraz. Vyvolání ho zviditelní a ustálení odstraní nevyvolané halogenidy stříbra. Obraz klasického černobílého negativu tvoří kovové stříbro, které zůstává součástí materiálu.',
      'Exposure creates a latent image in the light-sensitive emulsion. Development makes it visible, and fixing removes undeveloped silver halides. In a conventional black-and-white negative, the image consists of metallic silver held within the material.'],
    ['grain-focus',t('Zaostřování negativu pod zvětšovákem','Focusing the negative under the enlarger'),
      'Ve zvětšováku prochází světlo negativem a objektivem na fotografický papír. Lupou zaostřujeme na zrno negativu, aby se jeho jemná kresba přenesla do zvětšeniny. Nový obraz vzniká další expozicí citlivého materiálu, nikoli nanášením inkoustu.',
      'In the enlarger, light passes through the negative and lens onto photographic paper. A magnifier helps focus on the negative’s grain so its fine detail carries into the print. This new image is made by exposing another light-sensitive material, rather than applying ink.'],
    ['red-light',t('Expozice fotografického papíru v temné komoře','Exposing photographic paper in the darkroom'),
      'Fotografický papír dostává přesně odměřenou dávku světla. Jeho množství a kontrast ovlivňují kresbu ve světlech i stínech. Ochranné osvětlení musí odpovídat použitému papíru; běžný panchromatický film naopak vyžaduje při zakládání úplnou tmu.',
      'The photographic paper receives a measured exposure to light. Exposure and contrast shape the detail in highlights and shadows. Safelight illumination must be compatible with the paper; ordinary panchromatic film, by contrast, must be loaded in complete darkness.'],
    ['test-strip',t('Zkušební proužek fotografie mostu','A test strip of the bridge photograph'),
      'Zkušební proužek porovnává několik expozic na malém kusu papíru. Umožňuje najít správnou hustotu obrazu dříve, než vznikne celá zvětšenina. Každý hotový list tak vychází z konkrétního negativu a rozhodnutí člověka v temné komoře.',
      'A test strip compares several exposures on a small piece of paper. It helps establish the image density before making a full print. Each finished sheet therefore reflects both the individual negative and decisions made by the person in the darkroom.'],
    ['chemistry',t('Příprava fotografické lázně','Preparing a photographic bath'),
      'Vývojka zviditelňuje exponovaný obraz. Přerušovací lázeň ukončuje vyvolávání a ustalovač odstraňuje zbývající světlocitlivé soli. Správné časy, teploty a stav lázní jsou důležité pro podobu fotografie i její budoucí stabilitu.',
      'Developer reveals the exposed image. A stop bath ends development, and fixer removes the remaining light-sensitive salts. Correct times, temperatures and the condition of the processing baths matter both to the image and to its future stability.'],
    ['print-wash',t('Praní fotografické zvětšeniny','Washing the photographic print'),
      'Po ustálení následuje důkladné praní, které odstraňuje zbytky zpracovatelských lázní. Nedostatečně vypraný materiál může časem měnit barvu nebo degradovat. Postup praní a sušení proto přizpůsobujeme konkrétnímu filmu či papíru.',
      'Thorough washing after fixing removes residual processing chemicals. Inadequately washed material can discolour or deteriorate over time. Washing and drying must therefore suit the particular film or paper.'],
    ['finished-print',t('Hotová fotografická zvětšenina Železničního mostu','The completed photographic print of the railway bridge'),
      'Dobře zpracovaný stříbrný obraz může při vhodné péči přetrvat po generace. Potřebuje ochranný obal, šetrnou manipulaci a chladné, suché, stabilní prostředí. Spolu s místem, datem a popisem uchováváme také digitální kopii, aby bylo možné fotografii prohlížet bez opakované manipulace s originálem.',
      'A well-processed silver image can endure for generations with suitable care. It needs protective enclosures, careful handling and a cool, dry, stable environment. Alongside its location, date and description, a digital copy allows access without repeatedly handling the original.']
  ];
  records.push(['storage-hands',t('Ukládání fotografických záznamů do archivu','Placing photographic records in the archive'),
    'Každý negativ potřebuje obal vhodný pro fotografický materiál a jednoznačné označení. Datum, místo a souvislosti propojují fyzický originál s katalogem. Šetrná manipulace, oddělené ukládání negativů a zvětšenin a stabilní prostředí pomáhají zachovat obraz i možnost dohledat jeho původ.',
    'Every negative needs an enclosure suitable for photographic material and an unambiguous identifier. The date, location and context connect the physical original to its catalogue record. Careful handling, separate storage for negatives and prints, and a stable environment help preserve both the image and its provenance.']);
  records.push(
    ['record-material',t('Fotografický film s perforovaným pásem','Photographic film with a perforated strip'),
      'Na filmu vzniká obraz přímým působením světla na citlivou emulzi. Vyvolaný negativ zůstává hmotným originálem, ke kterému se lze vracet a který lze znovu zkoumat. Spolu s údaji o místě, čase a autorovi a s doloženým způsobem uchování vytváří oporu pro ověřování původu fotografie i podoby města v daném okamžiku.',
      'On film, light acts directly on a sensitive emulsion to form an image. The developed negative remains a physical original that can be revisited and examined again. Together with records of its location, date and photographer, and a documented history of its care, it provides a basis for verifying the photograph’s provenance and the city’s appearance at that moment.'],
    ['record-meter',t('Expozimetr Weston Master III','A Weston Master III exposure meter'),
      'Každému snímku předchází přítomnost člověka na konkrétním místě: volba pohledu, měření světla a okamžik expozice. Tento postup spojuje obraz s jeho vznikem. Uchováváme proto nejen fotografie, ale také jejich souvislosti a fyzické originály, aby budoucí generace měly z čeho poznávat, co jsme v Praze skutečně vytvořili.',
      'Every photograph begins with someone present at a particular place: choosing a viewpoint, measuring the light and making the exposure. This process connects the image to its making. We preserve the photographs together with their context and physical originals, giving future generations a record from which to understand what we actually created in Prague.']
  );
  records.push(['record-camera',t('Filmový fotoaparát, objektivy a fotografické filmy','A film camera, lenses and photographic film'),
    "Fotografick\u00fd film je pro Pam\u011b\u0165 Prahy archivn\u00edm materi\u00e1lem a fyzick\u00fdm sv\u011bdkem skute\u010dn\u00e9ho m\u011bsta. Obraz na n\u011bm vznik\u00e1 p\u016fsoben\u00edm sv\u011btla v konkr\u00e9tn\u00edm m\u00edst\u011b a okam\u017eiku. Negativ uchov\u00e1v\u00e1 hmotnou stopu tohoto setk\u00e1n\u00ed a spolu s \u00fadaji o sv\u00e9m vzniku umo\u017e\u0148uje vracet se k tomu, co p\u0159ed fotoapar\u00e1tem skute\u010dn\u011b st\u00e1lo.\n\nV dob\u011b, kdy lze pomoc\u00ed po\u010d\u00edta\u010d\u016f a um\u011bl\u00e9 inteligence vytv\u00e1\u0159et p\u0159esv\u011bd\u010div\u00e9 obrazy cel\u00fdch neexistuj\u00edc\u00edch m\u011bst, z\u00edsk\u00e1v\u00e1 takov\u00fd origin\u00e1l dal\u0161\u00ed v\u00fdznam. Uchov\u00e1v\u00e1me jej jako dohledateln\u00e9 sv\u011bdectv\u00ed o Praze, kterou stav\u00edme a ob\u00fdv\u00e1me, a o stop\u00e1ch, kter\u00e9 zde zanech\u00e1v\u00e1me.",
    "For Pam\u011b\u0165 Prahy, photographic film is an archival material and a physical witness to the real city. Its image is formed by light at a particular place and moment. The negative retains a tangible trace of that encounter and, together with records of its making, allows us to return to what actually stood before the camera.\n\nAt a time when computers and artificial intelligence can create convincing images of entire cities that have never existed, such an original takes on further significance. We preserve it as a traceable record of the Prague we build and inhabit and the marks we leave behind."]);
  records.push(
    ['artist-camera',t('Fotograf při práci s filmovým fotoaparátem v Praze','A photographer working with a film camera in Prague'),
      "Ka\u017ed\u00fd \u010dlov\u011bk vid\u00ed m\u011bsto jinak. V\u0161\u00edm\u00e1 si jin\u00fdch vztah\u016f, reaguje na jin\u00e9 sv\u011btlo a do obrazu prom\u00edt\u00e1 vlastn\u00ed zku\u0161enost, citlivost i p\u0159edstavivost. Pr\u00e1v\u011b tato jedine\u010dnost je pro Pam\u011b\u0165 Prahy z\u00e1sadn\u00ed. Chceme uchovat nejen podobu prom\u011b\u0148uj\u00edc\u00edho se m\u011bsta, ale tak\u00e9 osobn\u00ed pohledy um\u011blc\u016f, kte\u0159\u00ed je zachycuj\u00ed. Jejich rozhodnut\u00ed o m\u00edst\u011b, okam\u017eiku a kompozici d\u00e1vaj\u00ed fotografi\u00edm vlastn\u00ed hlas.\n\nCel\u00fd fotografick\u00fd archiv proto vznik\u00e1 ve spolupr\u00e1ci s vybran\u00fdmi um\u011bleck\u00fdmi fotografy. Ka\u017ed\u00fd sn\u00edmek je sou\u010dasn\u011b sv\u011bdectv\u00edm o Praze i samostatn\u00fdm um\u011bleck\u00fdm d\u00edlem. Vedle toho, co p\u0159ed fotoapar\u00e1tem st\u00e1lo, uchov\u00e1v\u00e1 tak\u00e9 zp\u016fsob, jak\u00fdm to autor vid\u011bl a pro\u017e\u00edval. Pro dal\u0161\u00ed generace tak zachov\u00e1v\u00e1me nejen obraz architektury, ale i um\u011bleckou vizi, atmosf\u00e9ru doby a rozmanitost lidsk\u00e9ho vn\u00edm\u00e1n\u00ed.",
      "Every person sees the city differently. We notice different relationships, respond to different light and bring our own experience, sensitivity and imagination to an image. This individuality is essential to Pam\u011b\u0165 Prahy. We want to preserve not only the appearance of a changing city, but also the personal perspectives of the artists who record it. Their choices of place, moment and composition give each photograph its own voice.\n\nThe entire photographic archive is therefore created in collaboration with selected artist photographers. Each image is both a record of Prague and an individual work of art. Alongside what stood before the camera, it preserves how its author saw and experienced it. For future generations, we retain not only an image of architecture, but also an artistic vision, the atmosphere of its time and the diversity of human perception."]
  );
  const chapters=[
    {id:'fotografove',label:t('Umělci','Artists'),title:t('Umělci','Artists'),images:['artist-camera']},
    {id:'zaznam',label:t('Analogový záznam','Analog record'),title:t('Analogový záznam','Analog record'),images:['record-camera','record-material','record-meter']},
    {id:'archivace',label:t('Archivace','Archiving'),title:t('Archivace','Archiving'),images:['storage-hands','finished-print']}
  ];
  const chapter=chapters.find(item=>item.id===location.hash.split('/')[1]);
  const chapterRecords=chapter?chapter.images.map(name=>records.find(record=>record[0]===name)):[];
  const chapterMenu=`<nav class="analog-section-nav" aria-label="${t('Části archivu','Archive sections')}">${chapters.map(item=>`<a href="#archiv/${item.id}" ${item===chapter?'aria-current="page"':''}>${item.label}</a>`).join('')}</nav>`;
  root.lang=english?'en':'cs';
  const imagePath=name=>name==='artist-camera'?'./public/images/analog/process/artist-on-location.jpg':name==='artist-view'?'./public/images/team/vojtech-veskrna.jpg':name==='storage-hands'?'./public/images/mission/analog-archive.png':name==='../laboratory-film-v1'?'./public/images/analog/laboratory-film-v1.jpg':`./public/images/analog/process/${name}${name.startsWith('film-')?'-v2':''}.jpg`;
  if(!chapter){
    root.innerHTML=`<section class="archive-experience archive-landing-shell">${chapterMenu}<img class="archive-landing-photo" src="./public/images/mission/analog-archive.png" alt="${t('Ukládání fotografických záznamů do archivu','Placing photographic records in the archive')}" decoding="async" fetchpriority="high"/><div class="archive-landing-content"><h1>${t('Analogový archiv','Analog archive')}</h1><nav class="archive-landing-links" aria-label="${t('Prozkoumat archiv','Explore the archive')}"><a href="#archiv/fotografove">${t('Prozkoumat','Explore')}</a></nav></div></section>`;
    root.scrollTop=0;prepareImages(root);return;
  }
  if(chapter.id==='fotografove'){
    const portraits=[
      'https://images.pexels.com/photos/19469864/pexels-photo-19469864/free-photo-of-portrait-of-man-with-camera.jpeg?auto=compress&w=600',
      'https://images.pexels.com/photos/23945349/pexels-photo-23945349.jpeg?auto=compress&w=600',
      'https://images.pexels.com/photos/8114508/pexels-photo-8114508.jpeg?auto=compress&w=600'
    ];
    root.innerHTML=`${chapterMenu}<article class="archive-experience artists-page"><header class="artists-introduction"><h1>${t('Umělci','Artists')}</h1><p>${t('Paměť Prahy je kolekcí projektů zachycených na fotografický film pečlivě vybranými českými umělci. Archiv uchovává proměny města i osobitý pohled každého autora.','Paměť Prahy is a collection of projects captured on photographic film by carefully selected Czech artists. The archive preserves the changing city alongside each artist’s individual perspective.')}</p></header><section class="artists-selection" aria-label="${t('Profily umělců — ukázka rozvržení','Artist profiles — sample layout')}"><p class="artists-placeholder-note">${t('Ukázkové profily s ilustračními portréty. Skutečné autory doplníme.','Sample profiles with illustrative portraits. Participating artists will be added.')}</p><div class="artists-grid">${portraits.map((src,index)=>`<article class="artist-card"><figure><img src="${src}" alt="${t('Ilustrační portrét pro ukázkový profil','Illustrative portrait for a sample profile')} ${index+1}" loading="lazy" decoding="async" referrerpolicy="no-referrer"/></figure><div class="artist-card-caption"><h2>${t('Jméno autora','Artist name')}</h2><span>${t('Ukázkový profil','Sample profile')} ${String(index+1).padStart(2,'0')}</span></div></article>`).join('')}</div></section></article>`;
    root.scrollTop=0;prepareImages(root);return;
  }
  root.innerHTML=`${chapterMenu}<article class="archive-experience archive-simple">${chapterRecords.map(([name,alt,cs,en],index)=>`<section data-analog-record="${name}" class="analog-record${index===0?' analog-record-opening':''}"><figure><img src="${imagePath(name)}" alt="${archiveEscape(alt)}" loading="${index===0?'eager':'lazy'}" decoding="async" ${index===0?'fetchpriority="high"':''}/>${index===0?`<figcaption class="analog-opening-title"><h1>${archiveEscape(chapter.title)}</h1></figcaption>`:''}</figure><div class="analog-process-text" data-archive-reveal>${(english?en:cs).split(/\n\n/).map(paragraph=>`<p>${archiveEscape(paragraph)}</p>`).join('')}</div></section>`).join('')}</article>`;
  root.scrollTop=0;prepareImages(root);
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    root.classList.add('analog-motion');
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('archive-is-visible');observer.unobserve(entry.target);}}},{root,threshold:.12});
    root.querySelectorAll('[data-archive-reveal]').forEach(element=>observer.observe(element));root._archiveObserver=observer;
  }
}

let missionEntranceCancel = null;
let lastMissionLightVariant = -1;
function startMissionEntrance() {
  missionEntranceCancel?.();
  const root=document.querySelector('#about-view'), header=document.querySelector('.topbar');
  if(!root || root.hidden)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay=document.createElement('div');overlay.className='mission-entrance';overlay.setAttribute('role','status');overlay.setAttribute('aria-label','2026–2100');
  const lightVariant=lastMissionLightVariant<0?Math.floor(Math.random()*10):(lastMissionLightVariant+1+Math.floor(Math.random()*9))%10;
  lastMissionLightVariant=lightVariant;overlay.dataset.lightVariant=String(lightVariant);
  const lightAngle=lightVariant*Math.PI/5;
  const lightValues={
    '--entry-light-from-x':`${Math.cos(lightAngle)*-14}%`,
    '--entry-light-from-y':`${Math.sin(lightAngle)*-12}%`,
    '--entry-light-to-x':`${Math.cos(lightAngle+.6)*16}%`,
    '--entry-light-to-y':`${Math.sin(lightAngle+.6)*14}%`,
    '--entry-light-turn-from':`${-10+lightVariant*2}deg`,
    '--entry-light-turn-to':`${14-lightVariant*2}deg`,
    '--entry-light-center-x':`${18+(lightVariant*11)%65}%`,
    '--entry-light-center-y':`${20+(lightVariant*7)%55}%`
  };
  Object.entries(lightValues).forEach(([name,value])=>overlay.style.setProperty(name,value));
  const {ruler,year,position:positionRuler}=createMissionRuler(reduced?'2100':'2026');
  overlay.append(ruler);document.body.append(overlay);positionRuler(reduced?1:0);

  document.documentElement.classList.add('mission-intro-active');root.inert=true;header.inert=true;
  let cancelled=false,frame=0,timer=0;const animations=[];
  missionEntranceCancel=()=>{cancelled=true;cancelAnimationFrame(frame);clearTimeout(timer);animations.forEach(animation=>animation.cancel());overlay.remove();document.documentElement.classList.remove('mission-intro-active');root.inert=false;header.inert=false;};
  const reveal=async()=>{
    const destination=root.querySelector('.mission-ruler-heading .mission-entrance-timeline');
    const targetRect=destination.getBoundingClientRect(), sourceRect=ruler.getBoundingClientRect();
    const flight=ruler.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(${targetRect.left-sourceRect.left}px,${targetRect.top-sourceRect.top}px,0)`}],{duration:reduced?0:850,fill:'forwards',easing:'cubic-bezier(.22,1,.36,1)'});
    animations.push(flight);
    if(!reduced)animations.push(root.querySelector('.mission-scroll-story').animate([{opacity:0},{opacity:1}],{duration:650,delay:200,fill:'both',easing:'ease-in-out'}));
    overlay.classList.add('is-revealing');
    const fade=overlay.animate([{backgroundColor:getComputedStyle(overlay).backgroundColor},{backgroundColor:'rgba(36,36,36,0)'}],{duration:reduced?0:850,fill:'forwards',easing:'ease-in-out'});animations.push(fade);
    await Promise.all([flight.finished.catch(()=>{}),fade.finished.catch(()=>{})]);if(cancelled)return;
    overlay.remove();document.documentElement.classList.remove('mission-intro-active');root.inert=false;
    if(!reduced){const menu=header.animate([{transform:'translateY(-100%)'},{transform:'translateY(0)'}],{duration:480,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});animations.push(menu);await menu.finished.catch(()=>{});}
    if(!cancelled)header.inert=false;
  };
  if(reduced){timer=setTimeout(reveal,200);return;}
  animations.push(ruler.animate([{opacity:0},{opacity:1}],{duration:350,easing:'ease-out'}));
  const started=performance.now();
  const tick=now=>{if(cancelled)return;const progress=Math.min(1,(now-started)/2200),eased=1-Math.pow(1-progress,2);year.textContent=String(2026+Math.floor(74*eased));positionRuler(eased);if(progress<1)frame=requestAnimationFrame(tick);else{year.textContent='2100';timer=setTimeout(reveal,180);}};
  frame=requestAnimationFrame(tick);
}

let cityPageLoadingAnimation = null;
let citySectionRequest = 0;
let analogPageTransition = null;
async function setCitySection(section, updateUrl = true, forceLoading = false) {
  missionEntranceCancel?.();missionEntranceCancel=null;
  if ($('#news-article-dialog').open) $('#news-article-dialog').close();
  const analogWasVisible = Boolean($('#analog-view') && !$('#analog-view').hidden);
  const request = ++citySectionRequest;
  analogPageTransition?.cancel(); analogPageTransition = null;
  if(section==='archive' && updateUrl && state.detailPlaceId){forceLoading=true;closeDetail({updateUrl:false});}
  const news = section === 'news';
  const about = section === 'about' && Boolean($('#about-view'));
  const projects = section === 'projects' && Boolean($('#projects-view'));
  const analog = section === 'analog' && Boolean($('#analog-view'));
  const archive = !news && !about && !projects && !analog;
  if (!archive) {
    cityPageLoadingAnimation?.cancel(); cityPageLoadingAnimation = null;
    document.documentElement.classList.remove('city-entering', 'archive-entering');
    $('.topbar').inert = false;
    $('#news-view').inert = false;
  } else if (forceLoading || ['#news-view','#about-view','#projects-view','#analog-view'].some(selector=>$(selector) && !$(selector).hidden)) {
    document.documentElement.classList.add('city-entering', 'archive-entering');
    cityPageLoadingAnimation?.cancel();
    cityPageLoadingAnimation = startInlinePhotoLoading($('.city-loading'), 1000);
    $('.topbar').inert = true;
    $('#news-view').inert = true;
    await Promise.all([
      new Promise(resolve => window.setTimeout(resolve, 1000)),
      Promise.all(places.map(place => (eventsForMonth(place,state.month) || latestEventForMonth(place,state.month) || place.history[0])?.photos[0]?.src).filter(Boolean).map(preloadPhoto)),
    ]);
    if (request !== citySectionRequest) return;
    cityPageLoadingAnimation?.cancel(); cityPageLoadingAnimation = null;
    document.documentElement.classList.remove('city-entering', 'archive-entering');
    $('.topbar').inert = false;
    $('#news-view').inert = false;
  }
  if (!archive && state.detailPlaceId) closeDetail({updateUrl:false});
  $('#archive-view').hidden = !archive;
  $('#news-view').hidden = !news;
  if ($('#about-view')) $('#about-view').hidden = !about;
  if ($('#projects-view')) $('#projects-view').hidden = !projects;
  if ($('#analog-view')) $('#analog-view').hidden = !analog;
  document.querySelectorAll('[data-city-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cityView === (news ? 'news' : projects ? 'projects' : about ? 'about' : analog ? 'analog' : 'archive'))));
  if (news) {
    renderCityNews();
    prepareJournalEntrance();
    const journal = $('#news-view');
    journal.classList.remove('is-entering');
    void journal.offsetWidth;
    journal.classList.add('is-entering');
  } else if (projects) {
    renderPragueProjects();
  } else if (analog) {
    const root = $('#analog-view');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && analogWasVisible && root.childElementCount) {
      analogPageTransition = root.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease-in',fill:'forwards'});
      await analogPageTransition.finished.catch(()=>{});
      if(request !== citySectionRequest)return;
    }
    renderAnalogArchive();
    analogPageTransition?.cancel();
    analogPageTransition = reduced ? null : root.animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-out'});
  } else if (about) {
    renderPragueAbout();
    if(updateUrl)startMissionEntrance();
  } else {
    renderMonthTrack(false); state.map?.invalidateSize();
    if (!state.detailPlaceId) { renderPlaces(true); updateMarkerStyles(true); }
    animateArchiveEntrance();
  }
  if (updateUrl) history.replaceState(null, '', news ? '#journal' : projects ? '#projects' : about ? '#about' : analog ? '#archiv' : state.detailPlaceId ? `#place/${state.detailPlaceId}` : '#archive');
}
document.querySelectorAll('[data-city-view]').forEach(button => button.addEventListener('click', () => {
  if ($('#news-article-dialog').open) $('#news-article-dialog').close();
  if(button.dataset.cityView==='projects'){projectsSearchQuery='';history.replaceState(null,'','#projects');setCitySection('projects',false);return;}
  if(button.dataset.cityView==='analog'){history.replaceState(null,'','#archiv');setCitySection('analog',false);return;}
  if (button.getAttribute('aria-pressed') !== 'true') setCitySection(button.dataset.cityView);
}));
$('#news-article-dialog').querySelector('.news-article-close').addEventListener('click',closeNewsArticle);
$('#news-article-dialog').addEventListener('click',event=>{ if(event.target !== event.currentTarget)return; const box=event.currentTarget.getBoundingClientRect(); if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)event.currentTarget.close(); });
function citySectionFromHash() { if ((location.hash === '#archiv' || location.hash.startsWith('#archiv/')) && $('#analog-view')) return 'analog'; if ((location.hash === '#projects' || location.hash.startsWith('#project/')) && $('#projects-view')) return 'projects'; return location.hash === '#about' && $('#about-view') ? 'about' : isJournalHash() ? 'news' : 'archive'; }
window.addEventListener('hashchange',()=>setCitySection(citySectionFromHash(),false));
if (citySectionFromHash() !== 'archive') setCitySection(citySectionFromHash(),false);

function openNewsArticle(index) {
  renderCityNews();
  const article = localizedNewsArticle(cityNewsArticles[index]);
  if (!article) return;
  const dialog = $('#news-article-dialog');
  dialog.querySelector('.news-article-body').innerHTML = `<p class="news-eyebrow">${article.category}${article.example === false ? '' : ` · ${articleUI('example')}`}</p><h1 id="news-article-title">${article.title}</h1><p class="news-article-intro">${article.summary}</p><img class="news-article-image" src="${archiveEscape(article.image)}" alt="${archiveEscape(article.alt)}" />${article.paragraphs.map(paragraph=>`<p>${paragraph}</p>`).join('')}`;
if (article.gallery?.length) {
  dialog.querySelector('.news-article-body').insertAdjacentHTML('beforeend', `<div class="news-article-gallery">${article.gallery.map(photo=>`<figure><img src="${archiveEscape(photo.src)}" alt="${archiveEscape(photo.alt)}" loading="lazy" /><figcaption>${photo.caption}</figcaption></figure>`).join('')}</div>`);
}
if (article.sources?.length) {
  dialog.querySelector('.news-article-body').insertAdjacentHTML('beforeend', `<footer class="news-article-sources"><p>${articleUI('further')}</p>${article.sources.map(source=>`<a href="${archiveEscape(source.url)}" target="_blank" rel="noreferrer">${source.title} ↗</a>`).join('')}</footer>`);
}
if (!dialog.open) { newsArticleTrigger = document.activeElement; dialog.show(); }
  activeNewsArticleIndex = index;
  const articleUrl = new URL(location.href);
  articleUrl.searchParams.set('article', article.key);
  articleUrl.hash = 'journal';
  history.replaceState(null, '', articleUrl.pathname + articleUrl.search + articleUrl.hash);
  $('#news-view').inert = true;
  dialog.scrollTop = 0; prepareImages(dialog);
}
function renderSiteSearch() {
  const results = $('#site-search-results');
  const query = normalizeText($('#place-search').value.trim());
  if (!query) { results.hidden = true; results.replaceChildren(); return; }
  const articles = cityNewsArticles.map((article,index)=>({article:localizedNewsArticle(article),index})).filter(({article})=>normalizeText([article.title,article.summary,article.category,...article.paragraphs].join(' ')).includes(query));
  const matches = filteredPlaces();
  const projectMatches=places.filter(place=>place.metroStation&&!place.history.length&&normalizeText(`${place.name} ${place.aliases || ''} ${place.subtitle}`).includes(query));
  results.innerHTML = `${articles.length ? `<section><h3>${articleUI('articles')}</h3>${articles.map(({article,index})=>`<button type="button" data-search-article="${index}"><span>${archiveEscape(article.title)}</span><span aria-hidden="true">→</span></button>`).join('')}</section>` : ''}${matches.length ? `<section><h3>${articleUI('archive')}</h3>${matches.map(place=>`<button type="button" data-search-place="${archiveEscape(place.id)}"><span>${archiveEscape(place.name)}</span><span aria-hidden="true">→</span></button>`).join('')}</section>` : ''}${projectMatches.length?`<section><h3>${articleLanguage==='en'?'Projects':'Projekty'}</h3>${projectMatches.map(place=>`<button type="button" data-search-project="${archiveEscape(place.id)}"><span>${archiveEscape(place.name)}</span><span aria-hidden="true">→</span></button>`).join('')}</section>`:''}${!articles.length && !matches.length && !projectMatches.length ? `<p class="search-no-results">${articleUI('noResults')}</p>` : ''}`;
  results.hidden = false;
  const finishSearch = () => { state.query = ''; $('#place-search').value = ''; setHeaderPanel(''); };
  results.querySelectorAll('[data-search-article]').forEach(button=>button.addEventListener('click',async()=>{
    const index=Number(button.dataset.searchArticle); finishSearch(); await setCitySection('news'); openNewsArticle(index);
  }));
  results.querySelectorAll('[data-search-project]').forEach(button=>button.addEventListener('click',async()=>{const id=button.dataset.searchProject;finishSearch();await setCitySection('projects');history.replaceState(null,'',`#project/${encodeURIComponent(id)}`);renderProjectIntroduction();}));
  results.querySelectorAll('[data-search-place]').forEach(button=>button.addEventListener('click',async()=>{
    const id=button.dataset.searchPlace; finishSearch(); await setCitySection('archive'); selectPlace(id,{pan:true});
  }));
}

$('#news-article-dialog').addEventListener('close',()=>{
  if ($('#news-article-dialog').open) return;
  const articleUrl = new URL(location.href);
  articleUrl.searchParams.delete('article');
  articleUrl.searchParams.delete('from');
  history.replaceState(null, '', articleUrl.pathname + articleUrl.search + articleUrl.hash);
  const index = activeNewsArticleIndex;
  activeNewsArticleIndex = null;
  $('#news-view').inert = false;
  if (newsArticleTrigger?.isConnected) newsArticleTrigger.focus();
  else if (index !== null) $('#news-view').querySelector(`[data-news-article="${index}"]`)?.focus();
});
function applyArticleLanguage() {
  if($('#detail-menu-toggle'))$('#detail-menu-toggle').textContent=$('.topbar').classList.contains('detail-menu-open')?(articleLanguage==='en'?'Hide':'Skrýt'):'Menu';
  if($('#mobile-detail-back'))$('#mobile-detail-back').textContent=articleLanguage==='en'?'Back':'Zpět';
  document.documentElement.lang = articleLanguage;
  $('#news-view').lang = articleLanguage;
  renderPragueAbout();
  renderPragueProjects();
  renderAnalogArchive();
renderBuildingYearNote(detailPlace());
document.querySelectorAll('.load-next-photo').forEach(button=>button.textContent=photoText('Načíst další fotografii','Load next photograph'));
document.querySelectorAll('.photo-inline-loading p, .archive-loading > p').forEach(label=>label.textContent=photoText('Načítání snímků z analogového archivu','sourcing images from analog archive'));
document.querySelectorAll('.tile-loading-label').forEach(label=>label.textContent=photoText('Načítání fotografie','Sourcing photograph'));
document.querySelectorAll('.archive-page-loading-label, .prague-intro-loading > span:first-child').forEach(label=>label.textContent=photoText('načítání','loading'));
  updateProjectBackLabel();
  updateMapSourceLabel();
  refreshMapOpenHint();
  document.querySelectorAll('[data-open-place]').forEach(button=>{const label=articleLanguage==='cs'?'Otevřít':'Open';button.querySelector('.map-open-label').textContent=label;const place=places.find(item=>item.id===button.dataset.openPlace);button.setAttribute('aria-label',`${label} ${place?.name || ''}`);});
  $('#news-article-dialog').lang = articleLanguage;
  document.querySelector('[data-city-view="news"]').textContent = articleLanguage === 'cs' ? 'MAGAZÍN' : 'JOURNAL';
  document.querySelector('[data-city-view="archive"]').textContent = articleLanguage==='cs'?'MAPA':'MAP';
  const pragueLabels=articleLanguage==='en'?{projects:'PROJECTS',about:'MISSION 2100',analog:'ARCHIVE'}:{projects:'PROJEKTY',about:'MISE 2100',analog:'ARCHIV'};
  for(const [view,label] of Object.entries(pragueLabels)){const button=document.querySelector(`[data-city-view="${view}"]`);if(button)button.textContent=label;}
  $('.nav-search-toggle').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
  $('.nav-search-toggle').setAttribute('aria-label',articleUI('search'));
  $('#place-search').placeholder = articleUI('placeholder');
  document.querySelector('label[for="place-search"]').textContent = articleUI('placeholder');
  const magazineBackLabel=articleLanguage==='cs'?'Zpět na magazín':'Back to magazine';
  $('.news-article-close').setAttribute('aria-label',magazineBackLabel);
  $('.news-article-back-label').textContent=magazineBackLabel;
  const labels = {cs:'CZ',de:'DE',hu:'HU',pl:'PL',en:'EN',fr:'FR',nl:'NL',ga:'IE',da:'DK',sv:'SE',nb:'NO',fi:'FI',is:'IS',it:'IT',es:'ES',pt:'PT',el:'GR'};
  const names = {cs:'Čeština',de:'Deutsch',hu:'Magyar',pl:'Polski',en:'English',fr:'Français',nl:'Nederlands',ga:'Gaeilge',da:'Dansk',sv:'Svenska',nb:'Norsk',fi:'Suomi',is:'Íslenska',it:'Italiano',es:'Español',pt:'Português',el:'Ελληνικά'};
  const localButton = document.querySelector('[data-article-language="local"]');
  localButton.textContent = labels[localArticleLanguage];
  localButton.setAttribute('aria-label',names[localArticleLanguage]);
  document.querySelector('[data-article-language="en"]').setAttribute('aria-label','English');
  localButton.hidden = localArticleLanguage === 'en' || articleLanguage !== 'en';
  document.querySelector('[data-article-language="en"]').hidden = localArticleLanguage !== 'en' && articleLanguage === 'en';
  document.querySelector('.article-language-switch > span').hidden = true;
  document.querySelectorAll('[data-article-language]').forEach(button=>button.setAttribute('aria-pressed',String((button.dataset.articleLanguage==='en'?'en':localArticleLanguage)===articleLanguage)));
  $('#month-back').setAttribute('aria-label',articleUI('previous'));
  $('#month-forward').setAttribute('aria-label',articleUI('next'));
  $('#month-back .timeline-arrow-label').textContent = articleUI('previous');
  $('#month-forward .timeline-arrow-label').textContent = articleUI('next');
  const articleIndex = activeNewsArticleIndex;
  if ($('#news-view').children.length) { $('#news-view').replaceChildren(); renderCityNews(); }
  if (articleIndex !== null && $('#news-article-dialog').open) openNewsArticle(articleIndex);
  if (!$('#archive-view').hidden) renderMonthTrack(false);
  if ($('.topbar').dataset.panel === 'search') renderSiteSearch();
}
document.querySelectorAll('[data-article-language]').forEach(button=>button.addEventListener('click',()=>{
  articleLanguage = button.dataset.articleLanguage === 'en' ? 'en' : localArticleLanguage;
  try { localStorage.setItem(articleLanguageStorageKey,articleLanguage); } catch {}
  applyArticleLanguage();
}));
applyArticleLanguage();
document.addEventListener('DOMContentLoaded',applyArticleLanguage,{once:true});

const requestedJournalArticle = new URLSearchParams(location.search).get('article');
if (requestedJournalArticle && isJournalHash()) {
  const articleIndex = cityNewsArticles.findIndex(article => article.key === requestedJournalArticle);
if (articleIndex !== -1) {
  try {
    const referrer = new URL(document.referrer);
    if (referrer.origin === location.origin && ['/', '/index.html'].includes(referrer.pathname)) {
      const articleUrl = new URL(location.href);
      articleUrl.searchParams.set('from','directory');
      history.replaceState(null,'',articleUrl.pathname+articleUrl.search+articleUrl.hash);
    }
  } catch {}
  openNewsArticle(articleIndex);
}
}

function closeNewsArticle() {
  if (new URLSearchParams(location.search).get('from') === 'directory') {
    try {
      const referrer = new URL(document.referrer);
      if (referrer.origin === location.origin && ['/', '/index.html'].includes(referrer.pathname) && history.length > 1) {
        history.back();
        return;
      }
    } catch {}
    location.assign('./#collections-journal-title');
    return;
  }
  $('#news-article-dialog').close();
}

// The intro retains its existing date and loading positions.
document.querySelectorAll('.prague-intro-date,.prague-intro-logo-date').forEach(element=>{element.innerHTML=dateRulerMarkup();});

// Keep Czech single-letter words and English articles with their following word.
function keepReadingWordsTogether(node) {
  const fix=text=>{
    const parent=text.parentElement;
    if(!parent || !parent.closest('p,h1,h2,h3,h4,blockquote,figcaption,li') || parent.closest('script,style,textarea,input,button,nav,[contenteditable="true"]'))return;
    const updated=text.data.replace(/(?<![\p{L}\p{N}_])(a|i|k|o|s|u|v|z|an|the)[ \t]+(?=\S)/giu,'$1\u00a0');
    if(updated!==text.data)text.data=updated;
  };
  if(node.nodeType===Node.TEXT_NODE){fix(node);return;}
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
  while(walker.nextNode())fix(walker.currentNode);
}
keepReadingWordsTogether(document.body);
new MutationObserver(records=>{
  for(const record of records){
    if(record.type==='characterData')keepReadingWordsTogether(record.target);
    else for(const node of record.addedNodes)keepReadingWordsTogether(node);
  }
}).observe(document.body,{subtree:true,childList:true,characterData:true});
