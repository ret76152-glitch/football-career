/* THE LEGEND v1.6 — persistent match log and season archive. */
(function(){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function ensure(){state.matchHistory ||= [];state.seasonArchive ||= {};}
 function record(f){
  ensure();if(!f||!f.played||!f.score)return;
  const key=[state.season,f.date,f.home,f.away].join('|');
  if(state.matchHistory.some(x=>x.key===key))return;
  const [hg,ag]=String(f.score).split(':').map(Number);if(!Number.isFinite(hg)||!Number.isFinite(ag))return;
  const row={key,season:state.season,date:f.date,competition:f.competition||state.player.league,home:f.home,away:f.away,score:`${hg}:${ag}`,rating:f.rating||null,events:Array.isArray(f.events)?f.events.slice(0,20):[]};
  state.matchHistory.push(row);state.matchHistory.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const a=state.seasonArchive[state.season] ||= {matches:0,goalsFor:0,goalsAgainst:0,wins:0,draws:0,losses:0};
  a.matches++;const mine=state.player.club,forUs=mine===f.home?hg:ag,against=mine===f.home?ag:hg;
  a.goalsFor+=forUs;a.goalsAgainst+=against;if(forUs>against)a.wins++;else if(forUs===against)a.draws++;else a.losses++;
 }
 const originalUpdate=window.updateTable;
 if(typeof originalUpdate==='function')window.updateTable=function(f){originalUpdate(f);record(f);save();};
 const originalShow=window.showPage;
 function archivePage(){
  ensure();const seasons=[...new Set(state.matchHistory.map(x=>x.season))].reverse();const chosen=window.__legendArchiveSeason||state.season;const rows=state.matchHistory.filter(x=>x.season===chosen).slice().reverse();const a=state.seasonArchive[chosen]||{matches:0,goalsFor:0,goalsAgainst:0,wins:0,draws:0,losses:0};
  return pageHead('Архив сезонов','Все завершённые матчи сохраняются в этом разделе. Данные относятся к текущему игровому сохранению.')+
   `<section class="panel"><div class="button-row">${(seasons.length?seasons:[state.season]).map(s=>`<button class="action ${s===chosen?'primary':''}" data-archive-season="${esc(s)}">${esc(s)}</button>`).join('')}</div><div class="stat-grid" style="margin-top:16px"><div class="stat"><small>Матчи</small><strong>${a.matches}</strong></div><div class="stat"><small>Победы</small><strong>${a.wins}</strong></div><div class="stat"><small>Ничьи</small><strong>${a.draws}</strong></div><div class="stat"><small>Поражения</small><strong>${a.losses}</strong></div></div><div class="list-row"><span>Забито / пропущено</span><b>${a.goalsFor} / ${a.goalsAgainst}</b></div></section>`+
   `<section class="panel"><h3>РЕЗУЛЬТАТЫ СЕЗОНА ${esc(chosen)}</h3>${rows.length?`<div class="table-wrap"><table><thead><tr><th>Дата</th><th>Турнир</th><th>Матч</th><th>Счёт</th><th>Оценка</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${fmt(x.date)}</td><td>${esc(x.competition)}</td><td><b>${esc(x.home)}</b><br><span class="muted">${esc(x.away)}</span></td><td><b>${esc(x.score)}</b></td><td>${x.rating?esc(x.rating):'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">В этом сезоне пока нет завершённых матчей.</div>'}</section>`+
   `<p class="muted small">Архив сохраняется локально вместе с карьерой. Он не содержит официальной исторической статистики реальных сезонов.</p>`;
 }
 window.showPage=function(name){if(name==='season-archive'){ensure();activePage=name;document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.page===name));$('#pageContent').innerHTML=archivePage();document.querySelectorAll('[data-archive-season]').forEach(b=>b.onclick=()=>{window.__legendArchiveSeason=b.dataset.archiveSeason;showPage('season-archive')});updateHeader();return;}originalShow(name);};
 document.addEventListener('DOMContentLoaded',()=>{const nav=document.querySelector('#nav');if(nav&&!nav.querySelector('[data-page="season-archive"]')){const b=document.createElement('button');b.className='nav-btn';b.dataset.page='season-archive';b.innerHTML='▤ <span>Архив сезонов</span>';nav.insertBefore(b,nav.querySelector('[data-page="settings"]'));}});
})();
