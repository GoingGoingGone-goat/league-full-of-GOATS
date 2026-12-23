const $=s=>document.querySelector(s),q=$('input'),club=$('#club'),pos=$('#pos'),out=$('section'),modal=$('dialog')
const codes='ATL BOS CLE NOP CHI DAL DEN GSW HOU LAC LAL MIA MIL MIN BKN NYK ORL IND PHI PHX POR SAC SAS OKC TOR UTA MEM WAS DET CHA'.split(' ')
const names='Atlanta Hawks|Boston Celtics|Cleveland Cavaliers|New Orleans Pelicans|Chicago Bulls|Dallas Mavericks|Denver Nuggets|Golden State Warriors|Houston Rockets|Los Angeles Clippers|Los Angeles Lakers|Miami Heat|Milwaukee Bucks|Minnesota Timberwolves|Brooklyn Nets|New York Knicks|Orlando Magic|Indiana Pacers|Philadelphia 76ers|Phoenix Suns|Portland Trail Blazers|Sacramento Kings|San Antonio Spurs|Oklahoma City Thunder|Toronto Raptors|Utah Jazz|Memphis Grizzlies|Washington Wizards|Detroit Pistons|Charlotte Hornets'.split('|')
const name=t=>names[codes.indexOf(t)],logo=t=>'<img alt="" src="logos/'+(1610612737+codes.indexOf(t))+'.svg">'
const teams=[...codes].sort((a,b)=>name(a).localeCompare(name(b)))
teams.forEach(t=>club.add(new Option(name(t),t)))
const labels=['GP','MPG','PPG','RPG','APG','SPG','BPG','FG%','3P%','FT%','TOV']
const clean=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')
let data=[],mode=false,sort=2,dir=-1
function profile(p){
 const [h,w]=p.bio
 $('article').innerHTML='<div class=team>'+p.teams.map(t=>'<a class=team href="#'+t+'">'+logo(t)+t+'</a>').join('')+'</div><h2>'+p.name+'</h2><p>'+p.pos+' &nbsp; · &nbsp; Age '+p.age+' &nbsp; · &nbsp; '+h.replace('-',"'")+'" &nbsp; · &nbsp; '+w+' lb</p><hr><p class=kicker>2025–26 · Full regular season</p><dl>'+p.stats.map((v,i)=>'<div><dt>'+labels[i]+'</dt><dd>'+(!v?'—':i>=7&&i<=9?(100*v).toFixed(1)+'%':v)+'</dd></div>').join('')+'</dl><small>GP is games played. Counting stats are per game.</small>'
 modal.showModal()
}
function render(){
 const s=clean(q.value)
 const list=mode?teams.filter(t=>clean(name(t)+' '+t).includes(s)):data.filter(p=>(!club.value||p.teams.includes(club.value))&&(!pos.value||pos.value===p.pos)&&clean([p.name,...p.teams,...p.teams.map(name)].join(' ')).includes(s))
 $('.count').textContent=list.length+(mode?' teams':' players')
 if(!list.length){out.innerHTML='<div class=empty>No matches found.<br><button>Clear filters</button></div>';$('.empty button').onclick=route;return}
 if(mode){out.innerHTML='<div class=cards>'+list.map(t=>'<a class="card team" href="#'+t+'">'+logo(t)+'<span>'+name(t)+'<small>'+data.filter(p=>p.teams.includes(t)).length+' players</small></span></a>').join('')+'</div>';return}
 const key=p=>sort===-3?p.name:sort===-2?p.teams.join():sort===-1?p.pos:+p.stats[sort]
 list.sort((a,b)=>dir*(sort<0?key(a).localeCompare(key(b)):key(a)-key(b)))
 out.innerHTML='<div class=scroll><table><thead><tr>'+['Player','Team','Pos',...labels.slice(0,7)].map((l,i)=>'<th tabindex=0 class="'+(i-3===sort?'sorted':'')+'">'+l+(i-3===sort?(dir<0?' ↓':' ↑'):'')+'</th>').join('')+'<th></th></tr></thead><tbody>'+list.map(p=>'<tr tabindex=0><td>'+p.name+'</td><td><div class=team>'+logo(club.value||p.teams.at(-1))+p.teams.join(' / ')+'</div></td><td>'+p.pos+'</td>'+p.stats.slice(0,7).map((v,i)=>'<td class="'+(i===sort?'sorted':'')+'">'+v+'</td>').join('')+'<td>›</td></tr>').join('')+'</tbody></table></div>'
 out.querySelectorAll('th[tabindex]').forEach((h,i)=>h.onclick=()=>{dir=sort===i-3?-dir:i<3?1:-1;sort=i-3;render()})
 out.querySelectorAll('tbody tr').forEach((r,i)=>r.onclick=()=>profile(list[i]))
}
function route(){
 modal.close();const hash=location.hash.slice(1)
 mode=hash==='teams';q.value=pos.value='';club.value=codes.includes(hash)?hash:''
 club.hidden=pos.hidden=mode
 $('#teams').className=mode?'active':'';$('#players').className=mode?'':'active'
 $('h1').textContent=mode?'Teams':'Player index'
 q.placeholder=mode?'Search teams…':'Search by player or team…'
 render()
}
out.onkeydown=e=>{if(e.key==='Enter')e.target.click()}
document.onkeydown=e=>{if(e.key==='/'&&!modal.open&&e.target!==q){e.preventDefault();q.focus()}}
modal.onclick=e=>{if(e.target===modal||e.target.closest('a'))modal.close()}
club.onchange=()=>{history.replaceState(null,'','#'+(club.value||'players'));render()}
q.oninput=pos.onchange=render
window.onhashchange=route
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)route()})
fetch('players.json').then(r=>r.json()).then(rows=>{data=rows;route()}).catch(()=>out.textContent='Could not load the player data. Please reload.')
