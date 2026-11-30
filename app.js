'use strict';
const KEY='groundwork-v3';
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const defaults={profile:{nickname:'',birthYear:'',club:'Helensvale Hornets',team:'U17 Girls',position:'',experience:'Basic'},schedule:{trainingDays:[],gameDay:'Saturday',seasonStart:'',seasonEnd:''},workouts:[],draftSessions:[],fixtures:[]};
let data=loadData(),programType='gym',deferredInstall=null,historyMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),selectedHistoryDate=localDateValue();
function loadData(){try{const stored=JSON.parse(localStorage.getItem(KEY)||'{}');return {...structuredClone(defaults),...stored,profile:{...defaults.profile,...(stored.profile||{})},schedule:{...defaults.schedule,...(stored.schedule||{})},workouts:Array.isArray(stored.workouts)?stored.workouts:[],draftSessions:Array.isArray(stored.draftSessions)?stored.draftSessions:[],fixtures:Array.isArray(stored.fixtures)?stored.fixtures:[]};}catch{return structuredClone(defaults)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));}
function dateOnly(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function dayIndex(name){return DAYS.indexOf(name)}
function weekdayName(date){return DAYS[(date.getDay()+6)%7]}
function phaseFor(date=new Date()){const seasonStart=data.schedule.seasonStart,seasonEnd=data.schedule.seasonEnd;if(seasonStart&&seasonEnd&&seasonStart<=seasonEnd){const current=new Date(date.getFullYear(),date.getMonth(),date.getDate()),from=new Date(seasonStart+'T00:00:00'),to=new Date(seasonEnd+'T23:59:59');if(current>=from&&current<=to)return {title:'In-season performance',text:'Maintain strength and power while protecting energy for team training and games.',chip:`${fmt(from,{month:'short'}).toUpperCase()}–${fmt(to,{month:'short'}).toUpperCase()}`,phase:'season'};return {title:'Off-season foundation',text:'Build strength, movement quality and confidence between playing seasons.',chip:'OFF-SEASON',phase:'off'};}let m=date.getMonth();if(m>=9||m===0)return {title:'Off-season foundation',text:'Build movement quality, strength and confidence before team training.',chip:'OCT–JAN',phase:'off'};if(m===1||m===2)return {title:'Pre-season preparation',text:'Blend gym work with team training and gradually prepare for match demands.',chip:'FEB–MAR',phase:'pre'};return {title:'In-season performance',text:'Maintain strength and power while protecting energy for training and games.',chip:'APR–SEP',phase:'season'}}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){let t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===id));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.screen===id));if(id==='home')renderHome();if(id==='train')renderWorkouts();if(id==='progress')renderProgress();if(id==='history')renderHistory();if(id==='profile')renderProfile();window.scrollTo(0,0)}
document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>showScreen(b.dataset.screen)));document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showScreen(b.dataset.go)));
function mondayOf(d){let x=dateOnly(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
function fmt(d,opts={day:'numeric',month:'short'}){return new Intl.DateTimeFormat('en-AU',opts).format(d)}
function localDateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function fixtureDate(f){return new Date(f.date+'T12:00:00')}
function nextFixture(){let today=dateOnly(new Date());return data.fixtures.filter(f=>dateOnly(fixtureDate(f))>=today).sort((a,b)=>a.date.localeCompare(b.date))[0]}
function makeWeek(){
  const start=mondayOf(new Date()),p=phaseFor(),fixture=p.phase==='season'?nextFixture():null;
  const fixtureIsThisWeek=fixture&&mondayOf(fixtureDate(fixture)).getTime()===start.getTime();
  const actualGameDay=fixtureIsThisWeek?weekdayName(fixtureDate(fixture)):data.schedule.gameDay;
  const items=[];
  for(let i=0;i<7;i++){
    const day=DAYS[i];let title='Recovery / rest',sub='Easy movement if desired',tag='RECOVERY';
    if(p.phase==='off'){
      if(day==='Tuesday'){title='Gym · Lower-body strength';sub='Leg strength, hips, calves and trunk control';tag='GYM'}
      if(day==='Thursday'){title='Gym · Upper-body strength';sub='Push, pull, shoulders and core';tag='GYM'}
      if(day==='Friday'){title='Gym · Full-body strength & power';sub='Athletic strength with controlled, quality movement';tag='GYM'}
      if(day==='Sunday'){title='Optional fitness';sub='Easy park fitness, speed mechanics or aerobic work if fresh';tag='OPTIONAL'}
    }else{
      if(day==='Tuesday'||day==='Thursday'){title='Team training';sub='Follow the coach’s team session';tag='TEAM'}
      if(day==='Monday'){title='Gym · Lower-body strength';sub='Maintain leg strength with a controlled in-season session';tag='GYM'}
      if(day==='Wednesday'){title='Gym · Upper-body strength';sub='Maintain upper-body strength and trunk control';tag='GYM'}
      if(day==='Thursday'){title='Team training + Gym';sub='Complete team training first, then the short programmed gym session';tag='TEAM + GYM'}
      if(day==='Friday'){title='Optional light primer';sub='Short, low-fatigue movement primer only if feeling fresh';tag='OPTIONAL'}
      if(day==='Saturday'){title='GAME DAY';sub='Usual match day — confirm fixture';tag='MATCH'}
      if(day==='Sunday'){title='Recovery / rest';sub='Easy movement if desired after the game';tag='RECOVERY'}
      if(day===actualGameDay){title='GAME DAY';sub=fixtureIsThisWeek?`vs ${fixture.opponent}`:'Usual match day — confirm fixture';tag='MATCH'}
      if(actualGameDay==='Friday'&&day==='Thursday'){title='Pre-game recovery';sub='No gym; easy mobility, food and sleep';tag='RECOVERY'}
      if(actualGameDay==='Friday'&&day==='Saturday'){title='Post-game recovery';sub='Rest or gentle walk; check how the body feels';tag='RECOVERY'}
      if(actualGameDay==='Sunday'&&day==='Saturday'){title='Pre-game rest';sub='Keep the day easy before tomorrow’s match';tag='RECOVERY'}
      if(actualGameDay==='Sunday'&&day==='Monday'){title='Post-game recovery';sub='Rest and easy movement after the match';tag='RECOVERY'}
      if(actualGameDay==='Saturday'&&day==='Friday'){title='Optional light primer';sub='Only if fresh; keep it short and low fatigue before tomorrow’s game';tag='OPTIONAL'}
    }
    items.push({day,title,sub,tag});
  }
  return {start,items,fixture:fixtureIsThisWeek?fixture:null};
}
function todaysWorkout(week){
  const day=weekdayName(new Date()),item=week.items.find(x=>x.day===day),phase=phaseFor().phase;
  if(!item)return null;
  let id=null;
  if(phase==='off') id=day==='Tuesday'?'off-a':day==='Thursday'?'off-b':day==='Friday'?'off-c':day==='Sunday'?'park-a':null;
  else id=day==='Monday'?'in-a':day==='Wednesday'?'in-b':day==='Thursday'?'in-c':day==='Friday'?'in-park':null;
  if(!id && item.tag==='RECOVERY') id='rec-a';
  if(!id)return {item,workout:null};
  const all=[...workouts.off,...workouts.park,...workouts.in,inSeasonPark,...recovery];
  return {item,workout:all.find(w=>w.id===id)||null};
}
function openScheduledDay(day,week){
  const phase=phaseFor().phase,item=week.items.find(x=>x.day===day);if(!item)return;
  let workoutId=null;
  if(phase==='off')workoutId=({Tuesday:'off-a',Thursday:'off-b',Friday:'off-c',Sunday:'park-a'})[day]||null;
  else workoutId=({Monday:'in-a',Wednesday:'in-b',Thursday:'in-c',Friday:'in-park'})[day]||null;
  if(workoutId){const draft=data.draftSessions.find(d=>d.workoutId===workoutId&&d.dateKey===localDateValue());logWorkout(workoutId,draft?.id||null);return;}
  if(item.tag==='MATCH'){showScreen('fixtures');return;}
  if(item.tag==='RECOVERY'){programType='recovery';showScreen('train');document.querySelectorAll('[data-program]').forEach(b=>b.classList.toggle('selected',b.dataset.program==='recovery'));return;}
  if(item.tag==='TEAM'||item.tag==='TEAM + GYM'){programType='gym';showScreen('train');document.querySelectorAll('[data-program]').forEach(b=>b.classList.toggle('selected',b.dataset.program==='gym'));toast('Follow the team session set by your coach');return;}
  showScreen('train');
}
function renderTodaySession(week){
  const target=document.getElementById('todaySessionCard'),today=todaysWorkout(week);
  const currentDraft=today?.workout?data.draftSessions.find(d=>d.workoutId===today.workout.id&&d.dateKey===localDateValue()):null;
  if(today?.workout){
    target.innerHTML=`<button type="button" class="today-session-open" id="openTodaySession"><span class="today-session-copy"><b>${esc(today.workout.name)}</b><p>${esc(today.workout.focus)}</p><span class="today-session-note">${currentDraft?'Saved progress · Tap to continue':'Tap to open and log this session'}</span></span><span class="today-session-arrow">${currentDraft?'CONTINUE':'START'} →</span></button>`;
    document.getElementById('openTodaySession').addEventListener('click',()=>logWorkout(today.workout.id,currentDraft?.id||null));
  }else if(today){target.innerHTML=`<div class="today-session-copy" style="padding:16px"><b>${esc(today.item.title)}</b><p>${esc(today.item.sub)}</p><span class="today-session-note">No workout log required today.</span></div>`;}
  else target.innerHTML='<p class="muted small">No session scheduled for today.</p>';
  const older=data.draftSessions.filter(d=>d.id!==currentDraft?.id);
  if(older.length){
    target.insertAdjacentHTML('beforeend',`<div class="saved-drafts"><div class="saved-drafts-title">SAVED SESSIONS TO FINISH</div>${older.map(d=>`<button type="button" class="saved-draft" data-resume-draft="${esc(d.id)}"><span><b>${esc(d.name)}</b><small>Saved ${esc(d.dateKey||'previously')}</small></span><span>RESUME →</span></button>`).join('')}</div>`);
    target.querySelectorAll('[data-resume-draft]').forEach(b=>b.addEventListener('click',()=>{const d=data.draftSessions.find(x=>x.id===b.dataset.resumeDraft);if(d)logWorkout(d.workoutId,d.id)}));
  }
}
function renderHome(){let now=new Date(),p=phaseFor(),week=makeWeek();document.getElementById('todayLabel').textContent=fmt(now,{weekday:'long',day:'numeric',month:'long'}).toUpperCase();document.getElementById('greeting').textContent=(data.profile.nickname?`Let's get after it, ${data.profile.nickname}.`:'Small steps. Strong foundations. Better footy.');document.getElementById('phaseTitle').textContent=p.title;document.getElementById('phaseText').textContent=p.text;let phaseStart=phaseStartDate(now);let blockWeek=(Math.floor((dateOnly(now)-dateOnly(phaseStart))/604800000)%12)+1;document.getElementById('phaseWeeks').textContent=`${p.chip} · WK ${blockWeek}/12`;let end=new Date(week.start);end.setDate(end.getDate()+6);document.getElementById('weekRange').textContent=`${fmt(week.start)} – ${fmt(end)}`;document.getElementById('weekPlan').innerHTML=week.items.map(x=>`<button type="button" class="day-row day-row-button" data-weekday="${x.day}" aria-label="Open ${esc(x.day)}: ${esc(x.title)}"><span class="day-name">${x.day.slice(0,3).toUpperCase()}</span><span class="day-main"><span class="day-title">${esc(x.title)}</span><span class="day-sub">${esc(x.sub)}</span></span><span class="day-tag">${x.tag}</span><span class="day-open-hint" aria-hidden="true">›</span></button>`).join('');document.querySelectorAll('[data-weekday]').forEach(b=>b.addEventListener('click',()=>openScheduledDay(b.dataset.weekday,week)));renderTodaySession(week);let f=p.phase==='season'?nextFixture():null;document.getElementById('nextGame').innerHTML=p.phase!=='season'?'<div><strong>Off-season — no games scheduled</strong><p>Fixtures will appear here when the playing season begins.</p></div>':f?`<div><strong>${esc(f.opponent)}</strong><p>${fmt(fixtureDate(f),{weekday:'long',day:'numeric',month:'long'})}${f.time?' · '+f.time:''}${f.venue?' · '+esc(f.venue):''}</p></div><span class="day-tag">UP NEXT</span>`:'<div><strong>No upcoming game added</strong><p>Add a fixture when the 2027 draw is released.</p></div><a class="text-link" href="#fixtures" data-open-fixtures>Add →</a>';let a=document.querySelector('[data-open-fixtures]');if(a)a.addEventListener('click',e=>{e.preventDefault();showScreen('fixtures')});}
const workouts={off:[
{id:'off-a',name:'Tuesday · Lower-body strength',focus:'Build strong legs and hips with controlled, coached movement. Leave several good repetitions in reserve.',duration:'40–50 min',ex:[['Goblet squat','2–3 × 8'],['Dumbbell Romanian deadlift','2 × 8'],['Supported split squat','2 × 8 each side'],['Glute bridge','2 × 10'],['Calf raise','2 × 12'],['Dead bug','2 × 8 each side']]},
{id:'off-b',name:'Thursday · Upper-body strength',focus:'Develop balanced pushing, pulling, shoulder control and trunk strength.',duration:'40–50 min',ex:[['Dumbbell bench press','2–3 × 8'],['Seated cable row','2–3 × 10'],['Lat pulldown','2 × 10'],['Dumbbell shoulder press','2 × 8'],['Band face pull','2 × 12'],['Side plank','2 × 20 sec each side']]},
{id:'off-c',name:'Friday · Full-body strength & power',focus:'Combine fundamental strength with low-volume, quality athletic movement. Keep Thursday and Friday muscle demands sensible.',duration:'35–45 min',ex:[['Low box step-up','2 × 8 each side'],['Incline push-up','2 × 8–10'],['Chest-supported row','2 × 10'],['Hip hinge pattern','2 × 8'],['Medicine-ball chest pass (if coached)','2 × 5'],['Bird dog','2 × 8 each side']]}
],park:[
{id:'park-a',name:'Optional Sunday · Off-season fitness',focus:'Use the 200m+ grass space, cones, 12-step ground ladder and football. Quality first: full recovery between fast efforts, stop if technique or speed drops.',duration:'35–45 min',ex:[['Dynamic warm-up and movement prep','8–10 min'],['Agility ladder – single steps','2 passes'],['Agility ladder – in-in-out-out','2 passes'],['Cone acceleration – 5m and 10m','3 runs each'],['Straight-line acceleration – 20m','3 runs'],['Sprint technique – 30m','3 runs, full walk-back recovery'],['Controlled running efforts – 60m','3 runs at smooth, submaximal pace; walk back'],['Football pick-up and carry – 20m','4 controlled efforts'],['Cone shuttle – 5m / 10m / 5m','2–3 rounds, walk-back recovery'],['Easy walk and mobility cooldown','5 min']]}],
in:[{id:'in-a',name:'Monday · Lower-body strength',focus:'Maintain lower-body strength in-season with controlled loading and enough recovery before the weekend game.',duration:'30–35 min',ex:[['Goblet squat or coached squat','2 × 6–8'],['Dumbbell Romanian deadlift','2 × 8'],['Supported split squat','2 × 6 each side'],['Calf raise','2 × 10'],['Dead bug','2 × 8 each side']]},{id:'in-b',name:'Wednesday · Upper-body strength',focus:'Maintain upper-body strength and trunk control without creating unnecessary fatigue for team training.',duration:'30–35 min',ex:[['Dumbbell bench press','2 × 8'],['Seated cable row','2 × 8–10'],['Lat pulldown','2 × 8'],['Band face pull','2 × 12'],['Side plank','2 × 20 sec each side']]},{id:'in-c',name:'Thursday · Post-training gym',focus:'Complete after team training only if the athlete is feeling well and coach-supervised. Keep this short and low volume; stop if tired or sore.',duration:'20–25 min',ex:[['Low step-up','2 × 6 each side'],['Incline push-up','2 × 8'],['Glute bridge','2 × 10'],['Band row','2 × 10'],['Calf raise','1–2 × 10'],['Easy mobility cooldown','3–5 min']]}]};
const inSeasonPark={id:'in-park',name:'Optional in-season movement',focus:'Optional low-intensity movement only; team training provides the main running and field conditioning load.',duration:'15–20 min',ex:[['Easy walk','5 min'],['Dynamic mobility','5 min'],['Light ball handling','5 min'],['Easy cooldown','5 min']]};
const recovery=[{id:'rec-a',name:'Mobility & reset',focus:'Easy recovery session. Keep intensity low.',duration:'15–20 min',ex:[['Easy walk or bike','5 min'],['Ankle rocks','8 each side'],['Hip flexor mobility','20 sec each side'],['Thoracic rotations','8 each side'],['Single-leg balance','2 × 20 sec']]},{id:'rec-b',name:'Movement & aerobic base',focus:'Optional easy aerobic work; conversational pace only.',duration:'15–25 min',ex:[['Easy cycle, walk or swim','10–15 min'],['Bodyweight squat to box','2 × 8'],['Band pull-apart','2 × 12'],['Dead bug','2 × 6 each side']]}];
const exerciseVideos={
  'Goblet squat':{id:'TRUjmUacLrI',start:61,title:'Goblet squat demonstration'},
  'Dumbbell Romanian deadlift':{id:'aa57T45iFSE',start:0,title:'Dumbbell Romanian deadlift demonstration'},
  'Supported split squat':{id:'x5PAjQrG_UM',start:374,title:'Split squat demonstration'},
  'Glute bridge':{id:'TRUjmUacLrI',start:1231,title:'Glute bridge demonstration'},
  'Calf raise':{id:'TRUjmUacLrI',start:931,title:'Calf raise demonstration'},
  'Dumbbell bench press':{id:'_mqMMjMm2kA',start:0,title:'Dumbbell bench press demonstration'},
  'Seated cable row':{id:'HJSVR_63eKM',start:0,title:'Seated cable row demonstration'},
  'Lat pulldown':{id:'n8HFAdUOkkw',start:0,title:'Lat pulldown demonstration'},
  'Dumbbell shoulder press':{id:'tPvektEjQ-8',start:0,title:'Shoulder press demonstration'},
  'Band face pull':{id:'HHZ1_OZKLII',start:0,title:'Band face pull demonstration'},
  'Side plank':{id:'44ND4bOB-T0',start:0,title:'Side plank demonstration'},
  'Goblet squat or coached squat':{id:'TRUjmUacLrI',start:61,title:'Goblet squat demonstration'},
  'Low box step-up':{id:'l4AA5d5mInQ',start:0,title:'Low step-up demonstration'},
  'Low step-up':{id:'l4AA5d5mInQ',start:0,title:'Low step-up demonstration'},
  'Step-up (low box)':{id:'l4AA5d5mInQ',start:0,title:'Low step-up demonstration'},
  'Incline push-up':{id:'daVm8anWk0c',start:0,title:'Incline push-up demonstration'},
  'Chest-supported row':{id:'lthUc2I9NNo',start:0,title:'Chest-supported row demonstration'},
  'Hip hinge pattern':{id:'aa57T45iFSE',start:0,title:'Hip hinge demonstration'},
  'Hip hinge / light Romanian deadlift':{id:'aa57T45iFSE',start:0,title:'Hip hinge demonstration'},
  'Romanian deadlift (light/moderate)':{id:'aa57T45iFSE',start:0,title:'Romanian deadlift demonstration'},
  'Bird dog':{id:'wiFNA3sqjCA',start:0,title:'Bird dog demonstration'},
  'Pallof press':{id:'HXrLaqNIkTs',start:0,title:'Pallof press demonstration'},
  'Band pull-apart':{id:'WUW_VXByKtw',start:0,title:'Band pull-apart demonstration'},
  'Single-leg balance':{id:'Oe9Tp9SvTCE',start:0,title:'Balance and stability demonstration'},
  'Ankle rocks':{id:'TRUjmUacLrI',start:0,title:'Ankle mobility demonstration'},
  'Hip flexor mobility':{id:'TRUjmUacLrI',start:0,title:'Hip mobility demonstration'},
  'Thoracic rotations':{id:'TRUjmUacLrI',start:0,title:'Thoracic mobility demonstration'},
  'Cone shuttle – 5m / 10m / 5m':{id:'tYhCJd7LaBU',start:55,title:'5–10–5 agility shuttle demonstration'},
  'Agility ladder – single steps':{id:'aWmakR6Xl-k',start:0,title:'Agility ladder footwork demonstration'},
  'Agility ladder – in-in-out-out':{id:'aWmakR6Xl-k',start:0,title:'Agility ladder in-and-out footwork demonstration'},
  'Cone acceleration – 5m and 10m':{id:'FfuHfASyqkg',start:28,title:'Sprint acceleration demonstration'},
  'Straight-line acceleration – 20m':{id:'FfuHfASyqkg',start:28,title:'Sprint acceleration demonstration'},
  'Sprint technique – 30m':{id:'FfuHfASyqkg',start:164,title:'Sprint technique drills'},
  'Controlled running efforts – 60m':{id:'FfuHfASyqkg',start:164,title:'Running mechanics demonstration'},
  'Football pick-up and carry – 20m':{id:'qz2SOAAGQO8',start:0,title:'Rugby ball carry and presentation demonstration'},
  'Dynamic warm-up and movement prep':{id:'FfuHfASyqkg',start:28,title:'Athletic movement preparation'},
  'Dynamic mobility':{id:'FfuHfASyqkg',start:28,title:'Dynamic movement preparation'},
  'Light ball handling':{id:'qz2SOAAGQO8',start:0,title:'Rugby ball handling and carry demonstration'},
  'Dead bug':{id:'bxn9FBrt4-A',start:0,title:'Dead bug demonstration'},
  'Medicine-ball chest pass (if coached)':{id:'pFxBuJeM-mg',start:0,title:'Medicine ball chest pass demonstration'},
  'Band row':{id:'HJSVR_63eKM',start:0,title:'Resistance row demonstration'},
  'Bodyweight squat to box':{id:'TRUjmUacLrI',start:61,title:'Squat to box movement demonstration'},
  'Easy walk and mobility cooldown':{id:'wo1uEoy9MwU',start:0,title:'5-minute full-body cooldown stretch'},
  'Easy mobility cooldown':{id:'wo1uEoy9MwU',start:0,title:'5-minute full-body cooldown stretch'},
  'Easy walk':{id:'G-sZi1dByVo',start:0,title:'Gentle walking demonstration'},
  'Easy cooldown':{id:'wo1uEoy9MwU',start:0,title:'5-minute full-body cooldown stretch'},
  'Easy walk or bike':{id:'G-sZi1dByVo',start:0,title:'Gentle walking option for easy aerobic recovery'},
  'Easy cycle, walk or swim':{id:'G-sZi1dByVo',start:0,title:'Gentle walking option for easy aerobic recovery'}
};
function exerciseVideoLink(name){const v=exerciseVideos[name];if(!v)return `<span class="video-unavailable">Video demonstration coming soon</span>`;return `<button type="button" class="video-link" data-video-id="${v.id}" data-video-start="${v.start}" data-video-title="${esc(v.title)}" aria-label="Play ${esc(name)} instructional video inside Groundwork">▶ Watch exercise video</button>`;}
function openExerciseVideo(id,start,title){if(!id)return;const modal=document.getElementById('videoModal');document.getElementById('videoTitle').textContent=title||'Exercise demonstration';document.getElementById('videoFrame').src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?start=${Number(start)||0}&autoplay=1&rel=0`;modal.classList.remove('hidden');}
function closeExerciseVideo(){const modal=document.getElementById('videoModal');document.getElementById('videoFrame').src='';modal.classList.add('hidden');}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-video-id]');if(b)openExerciseVideo(b.dataset.videoId,b.dataset.videoStart,b.dataset.videoTitle);});
function exerciseCue(name){const cues={
'Agility ladder – single steps':'Stay light on the feet, step through each square and keep the upper body relaxed. Move at a pace she can control.',
'Agility ladder – in-in-out-out':'Use a controlled two-feet-in, two-feet-out rhythm. Prioritise coordination over speed.',
'Cone acceleration – 5m and 10m':'Start balanced, lean slightly from the ankles and build speed smoothly. Walk back and reset fully.',
'Straight-line acceleration – 20m':'Drive forward with relaxed shoulders and controlled arm action. Stop each run before fatigue affects form.',
'Sprint technique – 30m':'Run tall and relaxed with good posture. Take a full walk-back recovery; these are quality efforts, not conditioning sprints.',
'Controlled running efforts – 60m':'Use the longer park space for smooth, repeatable running. Keep the effort below an all-out sprint and recover on the walk back.',
'Football pick-up and carry – 20m':'Approach under control, scoop the ball safely, secure it with both arms and accelerate smoothly.',
'Cone shuttle – 5m / 10m / 5m':'Lower the hips before turning, plant under control and change direction without slipping.',
'Dynamic warm-up and movement prep':'Begin with an easy walk or jog, then dynamic ankle, hip and shoulder movements.',
'Easy walk and mobility cooldown':'Walk until breathing settles, then use gentle, comfortable mobility movements.',
'Goblet squat':'Keep feet planted, brace gently and squat only as deep as you can control.',
'Goblet squat':'Keep feet planted, brace gently and squat only as deep as you can control.',
'Goblet squat or coached squat':'Use the version coached in the gym; keep the movement smooth and controlled.',
'Dumbbell bench press':'Keep wrists stacked, shoulder blades comfortable and lower with control.',
'Seated cable row':'Sit tall, pull elbows back without shrugging or leaning.',
'Cable row':'Stay tall and avoid swinging the torso.',
'Hip hinge / light Romanian deadlift':'Push hips back with a neutral spine; use a light load and stop at a comfortable range.',
'Romanian deadlift (light/moderate)':'Hinge from the hips with a neutral spine; only use a coached, comfortable load.',
'Dead bug':'Keep ribs down and move slowly without arching the lower back.',
'Split squat (supported if needed)':'Use support if balance is uncertain; keep the front foot flat.',
'Lat pulldown':'Pull toward upper chest without leaning far back.',
'Dumbbell shoulder press':'Use a light load and avoid arching the back.',
'Glute bridge':'Press through feet and lift hips without over-arching.',
'Side plank':'Keep body in a straight line; shorten the hold if form changes.',
'Step-up (low box)':'Choose a low stable step and control the lowering phase.',
'Low step-up':'Use a low step; drive through the whole foot and lower slowly.',
'Incline push-up':'Keep body straight and choose a height that allows smooth reps.',
'Chest-supported row':'Keep chest supported and avoid shrugging.',
'Calf raise':'Rise smoothly, pause briefly and lower with control.',
'Bird dog':'Reach opposite arm and leg without rotating the hips.',
'Pallof press':'Stand tall and resist rotation as you press the band or cable away.',
'Balance + calf raise':'Use support nearby and keep each repetition controlled.',
'Easy walk or bike':'Easy pace; you should be able to talk comfortably.',
'Ankle rocks':'Keep heel down and gently move knee forward over toes.',
'Hip flexor mobility':'Use a gentle range; do not force a stretch.',
'Thoracic rotations':'Rotate through upper back without forcing the lower back.',
'Single-leg balance':'Stand tall near support; focus on steady control.',
'Easy cycle, walk or swim':'Conversational pace only.',
'Bodyweight squat to box':'Touch the box lightly and stand with control.',
'Band pull-apart':'Keep shoulders relaxed and move band apart smoothly.'};return cues[name]||'Use a comfortable range, move with control and follow the coach’s technique cues.'}
function phaseStartDate(date=new Date()){
  const p=phaseFor(date),y=date.getFullYear(),m=date.getMonth();
  if(data.schedule.seasonStart&&data.schedule.seasonEnd){if(p.phase==='season')return new Date(data.schedule.seasonStart+'T00:00:00');if(date>new Date(data.schedule.seasonEnd+'T23:59:59'))return new Date(new Date(data.schedule.seasonEnd+'T00:00:00').getTime()+86400000);return new Date(y,0,1);}
  if(p.phase==='off')return new Date(m>=9?y:y-1,9,1);
  if(p.phase==='pre')return new Date(y,1,1);
  return new Date(y,3,1);
}
function programBlock(date=new Date()){
  const p=phaseFor(date),start=phaseStartDate(date),elapsed=Math.max(0,Math.floor((dateOnly(date)-dateOnly(start))/604800000));
  const blockIndex=Math.floor(elapsed/4),weekInBlock=(elapsed%4)+1;
  const targetPerWeek=p.phase==='off'?3:p.phase==='pre'?2:1;
  let successfulBlocks=0,blockReviews=[];
  for(let b=0;b<blockIndex;b++){
    const from=new Date(start);from.setDate(from.getDate()+b*28);
    const to=new Date(from);to.setDate(to.getDate()+28);
    const completed=data.workouts.filter(w=>w.type==='gym'&&new Date(w.date)>=from&&new Date(w.date)<to).length;
    const target=targetPerWeek*4,ratio=completed/target;
    const passed=ratio>=0.7;
    if(passed)successfulBlocks++;else successfulBlocks=0;
    blockReviews.push({completed,target,passed});
  }
  const stage=Math.min(3,1+successfulBlocks),currentFrom=new Date(start);currentFrom.setDate(currentFrom.getDate()+blockIndex*28);
  const currentTo=new Date(currentFrom);currentTo.setDate(currentTo.getDate()+28);
  const completedCurrent=data.workouts.filter(w=>w.type==='gym'&&new Date(w.date)>=currentFrom&&new Date(w.date)<currentTo).length;
  const targetCurrent=targetPerWeek*4;
  const previous=blockReviews[blockReviews.length-1];
  return {phase:p.phase,block:blockIndex+1,week:weekInBlock,stage,completedCurrent,targetCurrent,previous,from:currentFrom,to:currentTo};
}
function progressedWorkout(w,stage){
  if(stage===1)return {...w,ex:w.ex.map(e=>[...e])};
  const ex=w.ex.map((e,i)=>[e[0],e[1]]);
  // Small, technique-led volume progressions only. No automatic load increases.
  ex.forEach((e,i)=>{
    if(i>1)return;
    const match=e[1].match(/^(\d+)(?:–(\d+))?\s×\s(.+)$/);
    if(!match)return;
    let low=Number(match[1]),high=Number(match[2]||match[1]),rep=match[3];
    if(stage>=2){low=Math.min(3,low+1);high=Math.min(3,high+1)}
    if(stage>=3){const r=rep.match(/^(\d+)(?:–(\d+))?$/);if(r){const a=Math.min(12,Number(r[1])+1),b=Math.min(12,Number(r[2]||r[1])+1);rep=a===b?String(a):`${a}–${b}`}}
    e[1]=`${low===high?low:`${low}–${high}`} × ${rep}`;
  });
  return {...w,ex};
}
function experienceSettings(){
  const level=data.profile.experience||'Basic';
  if(level==='Experienced')return {label:'Advanced development',rest:'90–150 sec',description:'Three controlled working sets for suitable strength exercises. Keep several good reps in reserve; no max testing or training to failure.'};
  if(level==='Intermediate')return {label:'Development',rest:'90–120 sec',description:'Build toward three sets on the main strength movements while keeping accessory work manageable.'};
  return {label:'Foundation',rest:'90–120 sec',description:'Two quality working sets, prioritising technique, confidence and comfortable effort.'};
}
function experienceAdjustedWorkout(w){
  const level=data.profile.experience||'Basic',cfg=experienceSettings();
  const ex=w.ex.map((entry,index)=>{
    let [name,plan]=entry;
    const m=plan.match(/^(\d+)(?:–(\d+))?\s×\s(.+)$/);
    if(!m)return [name,plan];
    let low=Number(m[1]),high=Number(m[2]||m[1]),target=m[3];
    const isCore=/plank|dead bug|bird dog|pallof|balance/i.test(name);
    const isGym=w.id.startsWith('off-')||w.id.startsWith('in-');
    if(isGym){
      if(level==='Basic'){low=Math.min(low,2);high=Math.min(high,2);}
      else if(level==='Intermediate'&&!isCore){low=Math.min(3,Math.max(low,3));high=Math.min(3,Math.max(high,3));}
      else if(level==='Experienced'){low=3;high=3;const reps=target.match(/^(\d+)(?:–(\d+))?(.*)$/);if(reps){const a=Math.min(12,Number(reps[1])+2),b=Math.min(12,Number(reps[2]||reps[1])+2);target=`${a===b?a:`${a}–${b}`}${reps[3]}`;}}
    } else if(w.id==='park-a'&&level==='Basic'){
      target=target.replace(/3 runs/g,'2 runs').replace(/4 controlled efforts/g,'3 controlled efforts').replace(/2–3 rounds/g,'2 rounds').replace(/2 passes/g,'1–2 passes');
    }
    return [name,`${low===high?low:`${low}–${high}`} × ${target}`];
  });
  return {...w,ex,experienceLabel:cfg.label,restGuide:cfg.rest,experienceNote:cfg.description};
}
function renderWorkouts(){let p=phaseFor(),block=programBlock();document.querySelector('[data-program="park"]').textContent=p.phase==='off'?'Optional fitness':'Park session';let list=programType==='recovery'?recovery:programType==='park'?(p.phase==='off'?workouts.park:[inSeasonPark]):(p.phase==='off'?workouts.off:workouts.in);
  const info=document.getElementById('programBlockInfo');
  if(info){const focus=block.stage===1?'Technique and movement quality':block.stage===2?'Build a little more training volume':'Develop repeatable strength and control';const review=block.previous?(block.previous.passed?`Previous block: ${block.previous.completed}/${block.previous.target} gym sessions completed — progression unlocked.`:`Previous block: ${block.previous.completed}/${block.previous.target} sessions. This block consolidates the current level.`):'Starting block: establish a comfortable baseline before progressing.';info.innerHTML=`<div class="eyebrow">AUTOMATIC 4-WEEK PROGRAM</div><h2>Block ${block.block} · Week ${block.week} of 4</h2><p><b>${focus}</b></p><p class="muted small">${review}</p><div class="block-progress"><span style="width:${Math.min(100,Math.round(block.completedCurrent/block.targetCurrent*100))}%"></span></div><p class="muted small">${block.completedCurrent} of ${block.targetCurrent} planned gym sessions logged this block. The next block is reviewed automatically.</p>`;}
  list=list.map(w=>experienceAdjustedWorkout(progressedWorkout(w,block.stage)));document.getElementById('workoutCards').innerHTML=list.map(w=>`<article class="workout-card"><div class="workout-top"><div><h3>${w.name}</h3><p>${w.focus}</p></div><span class="tag">${w.duration}</span></div><p class="muted small"><b>${w.experienceLabel}:</b> ${w.experienceNote} Rest guide: ${w.restGuide}</p><div class="exercise-list">${w.ex.map(e=>`<div class="exercise"><div><b>${esc(e[0])}</b><small>${esc(exerciseCue(e[0]))}</small>${exerciseVideoLink(e[0])}</div><span>${esc(e[1])}</span></div>`).join('')}</div><button class="primary full" data-log="${w.id}">Log this session</button></article>`).join('')+`<p class="muted small">These are starter templates, not a personalised prescription. A qualified youth strength and conditioning coach should check exercise selection, technique, load and volume. Start with easy resistance and stop well before failure.</p>`;document.querySelectorAll('[data-log]').forEach(b=>b.addEventListener('click',()=>logWorkout(b.dataset.log)));}
document.querySelectorAll('[data-program]').forEach(b=>b.addEventListener('click',()=>{programType=b.dataset.program;document.querySelectorAll('[data-program]').forEach(x=>x.classList.toggle('selected',x===b));renderWorkouts()}));
function logWorkout(id,draftId=null){
  const all=[...workouts.off,...workouts.park,...workouts.in,inSeasonPark,...recovery],base=all.find(x=>x.id===id);if(!base)return;
  const w=experienceAdjustedWorkout(progressedWorkout(base,programBlock().stage));
  const modal=document.getElementById('sessionModal'),form=document.getElementById('sessionForm');
  let draft=draftId?data.draftSessions.find(d=>d.id===draftId):data.draftSessions.find(d=>d.workoutId===id&&d.dateKey===localDateValue());
  if(!draft){draft={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),workoutId:id,dateKey:localDateValue(),name:w.name,createdAt:new Date().toISOString(),exerciseEntries:[],notes:''};}
  form.dataset.workoutId=id;form.dataset.draftId=draft.id;
  document.getElementById('sessionTitle').textContent=w.name;
  document.getElementById('sessionIntro').textContent=`${w.experienceLabel} plan · Rest guide ${w.restGuide}. Save progress at any time and return later. Mark each exercise complete when finished. Load is optional.`;
  document.getElementById('sessionExercises').innerHTML=w.ex.map((e,i)=>{
    const saved=draft.exerciseEntries?.find(x=>x.exercise===e[0])||{};
    const sets=saved.sets??((e[1].match(/^(\d+)/)||[,'2'])[1]);
    const reps=saved.reps??((e[1].match(/×\s*([^ ]+(?: [^ ]+)?)/)||[])[1]||'');
    const load=saved.load??'';
    return `<div class="session-exercise"><b>${esc(e[0])}</b><small class="exercise-description">${esc(exerciseCue(e[0]))}</small><span class="muted">Plan: ${esc(e[1])}</span>${exerciseVideoLink(e[0])}<div class="session-fields"><label>Sets<input type="number" min="0" max="10" name="sets-${i}" value="${esc(sets)}" inputmode="numeric"></label><label>Reps / time<input name="reps-${i}" maxlength="20" placeholder="e.g. 8" value="${esc(reps)}"></label><label>Load (kg)<input type="number" min="0" max="300" step="0.5" name="load-${i}" placeholder="Optional" inputmode="decimal" value="${esc(load)}"></label></div><label class="exercise-done"><input type="checkbox" name="done-${i}" ${saved.completed?'checked':''}> Exercise completed</label></div>`;
  }).join('');
  form.elements.notes.value=draft.notes||'';
  function collect(){const fd=new FormData(form);return w.ex.map((ex,i)=>({exercise:ex[0],sets:Number(fd.get(`sets-${i}`)||0),reps:String(fd.get(`reps-${i}`)||''),load:fd.get(`load-${i}`)===''?null:Number(fd.get(`load-${i}`)),completed:form.elements[`done-${i}`].checked}));}
  function saveDraft(){draft={...draft,workoutId:id,name:w.name,dateKey:localDateValue(),updatedAt:new Date().toISOString(),exerciseEntries:collect(),notes:String(new FormData(form).get('notes')||'')};const ix=data.draftSessions.findIndex(d=>d.id===draft.id);if(ix>=0)data.draftSessions[ix]=draft;else data.draftSessions.unshift(draft);save();renderHome();toast('Progress saved — you can come back any time');}
  document.getElementById('saveSessionDraft').onclick=saveDraft;
  form.oninput=()=>{draft={...draft,workoutId:id,name:w.name,dateKey:localDateValue(),updatedAt:new Date().toISOString(),exerciseEntries:collect(),notes:String(new FormData(form).get('notes')||'')};const ix=data.draftSessions.findIndex(d=>d.id===draft.id);if(ix>=0)data.draftSessions[ix]=draft;else data.draftSessions.unshift(draft);save();};
  form.onsubmit=e=>{e.preventDefault();const entries=collect();if(entries.some(x=>!x.completed)){toast('Mark every exercise as completed before finishing the session');return;}
    const completed={id:draft.id,name:w.name,date:new Date().toISOString(),type:id.startsWith('rec')?'recovery':id.startsWith('park')?'park':'gym',exerciseEntries:entries,notes:String(new FormData(form).get('notes')||''),status:'completed'};
    data.draftSessions=data.draftSessions.filter(d=>d.id!==draft.id);data.workouts.unshift(completed);save();modal.classList.add('hidden');toast('Session completed and saved to your training history');renderHome();renderWorkouts();renderProgress();renderHistory();};
  modal.classList.remove('hidden');
}
function renderProgress(){let n=data.workouts.length,weeks=new Set(data.workouts.map(w=>mondayOf(new Date(w.date)).toISOString().slice(0,10)));document.getElementById('workoutCount').textContent=n;document.getElementById('streakCount').textContent=weeks.size;document.getElementById('fixtureCount').textContent=data.fixtures.filter(f=>f.result).length;let now=mondayOf(new Date()),dots=[];for(let i=7;i>=0;i--){let d=new Date(now);d.setDate(d.getDate()-i*7);dots.push(weeks.has(d.toISOString().slice(0,10)))}document.getElementById('consistency').innerHTML=dots.map((v,i)=>`<div class="week-dot ${v?'done':''}" title="${8-i} weeks ago"></div>`).join('');document.getElementById('recentWorkouts').innerHTML=n?data.workouts.slice(0,5).map(w=>`<div class="history-item"><span>${esc(w.name)}</span><span class="muted">${fmt(new Date(w.date))}</span></div>`).join(''):'<p class="empty">No workouts logged yet. Your first session starts the record.</p>';
  const loaded=data.workouts.flatMap(w=>(w.exerciseEntries||[]).filter(e=>e.load!==null&&e.load!==undefined&&e.load>0).map(e=>({...e,date:w.date})));document.getElementById('exerciseProgress').innerHTML=loaded.length?loaded.slice(0,8).map(e=>`<div class="history-item"><span><b>${esc(e.exercise)}</b><small>${e.sets} sets × ${esc(e.reps||'—')}</small></span><span class="muted">${e.load} kg</span></div>`).join(''):'<p class="empty">Add optional loads when logging sessions to build an exercise-by-exercise record.</p>'; }
function renderHistory(){
  let fs=[...data.fixtures].sort((a,b)=>a.date.localeCompare(b.date));
  document.getElementById('fixtureList').innerHTML=fs.length?fs.map(f=>`<div class="fixture-item"><div><b>${fmt(fixtureDate(f),{weekday:'short',day:'numeric',month:'short'})} · ${esc(f.opponent)}</b><div class="muted">${esc(f.venue||'Venue TBC')} ${f.time?'· '+f.time:''}</div></div><div class="fixture-actions"><span>${esc(f.result||'Upcoming')}</span><button class="text-button" data-edit-fixture="${esc(f.id)}">Edit</button></div></div>`).join(''):'<p class="empty">No fixtures recorded.</p>';
  renderWorkoutCalendar();
}
function renderWorkoutCalendar(){
  const monthTitle=document.getElementById('calendarMonth');if(!monthTitle)return;
  monthTitle.textContent=fmt(historyMonth,{month:'long',year:'numeric'});
  const first=new Date(historyMonth.getFullYear(),historyMonth.getMonth(),1),offset=(first.getDay()+6)%7;
  const days=new Date(historyMonth.getFullYear(),historyMonth.getMonth()+1,0).getDate();
  const byDate={};data.workouts.forEach(w=>{const d=new Date(w.date);const key=localDateKey(d);(byDate[key]??=[]).push(w)});
  let cells='';for(let i=0;i<offset;i++)cells+='<span class="calendar-blank" aria-hidden="true"></span>';
  for(let day=1;day<=days;day++){const date=new Date(historyMonth.getFullYear(),historyMonth.getMonth(),day),key=localDateKey(date),has=!!byDate[key],selected=key===selectedHistoryDate,today=key===localDateValue();cells+=`<button type="button" class="calendar-day ${has?'has-workout':''} ${selected?'selected':''} ${today?'today':''}" data-history-date="${key}" aria-label="${fmt(date,{weekday:'long',day:'numeric',month:'long'})}${has?', '+byDate[key].length+' completed sessions':''}"><span>${day}</span>${has?'<i></i>':''}</button>`;}
  document.getElementById('workoutCalendar').innerHTML=cells;
  document.querySelectorAll('[data-history-date]').forEach(b=>b.addEventListener('click',()=>{selectedHistoryDate=b.dataset.historyDate;renderWorkoutCalendar();renderSelectedDay()}));
  renderSelectedDay();
}
function renderSelectedDay(){
  const key=selectedHistoryDate,date=new Date(key+'T12:00:00'),sessions=data.workouts.filter(w=>localDateKey(new Date(w.date))===key).sort((a,b)=>new Date(a.date)-new Date(b.date));
  document.getElementById('selectedDateTitle').textContent=fmt(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  document.getElementById('selectedDaySessions').innerHTML=sessions.length?sessions.map(w=>`<button type="button" class="history-session-card" data-view-workout="${esc(w.id)}"><span><b>${esc(w.name)}</b><small>${esc((w.type||'training').toUpperCase())} · ${fmt(new Date(w.date),{hour:'numeric',minute:'2-digit'})}</small></span><strong>VIEW →</strong></button>`).join(''):'<p class="empty">No completed training sessions recorded on this date.</p>';
  document.querySelectorAll('[data-view-workout]').forEach(b=>b.addEventListener('click',()=>viewCompletedWorkout(b.dataset.viewWorkout)));
}
function viewCompletedWorkout(id){
  const w=data.workouts.find(x=>String(x.id)===String(id));if(!w)return;
  document.getElementById('workoutDetailTitle').textContent=w.name;
  document.getElementById('workoutDetailMeta').textContent=`${fmt(new Date(w.date),{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'})} · ${(w.type||'training').toUpperCase()} · COMPLETED`;
  document.getElementById('workoutDetailBody').innerHTML=`<div class="detail-exercises">${(w.exerciseEntries||[]).map(e=>`<article class="detail-exercise"><div class="detail-exercise-head"><b>${esc(e.exercise)}</b><span>${e.completed?'✓ Completed':'Logged'}</span></div><small>${esc(exerciseCue(e.exercise))}</small><p>${Number(e.sets)||0} sets · ${esc(e.reps||'—')}${e.load!==null&&e.load!==undefined&&e.load!==''?' · '+esc(e.load)+' kg':''}</p></article>`).join('')||'<p class="empty">No exercise details were saved for this session.</p>'}</div>${w.notes?`<div class="detail-notes"><b>Session notes</b><p>${esc(w.notes)}</p></div>`:''}`;
  document.getElementById('workoutDetailModal').classList.remove('hidden');
}

function renderProfile(){let f=document.getElementById('profileForm');Object.entries(data.profile).forEach(([k,v])=>{let el=f.elements[k];if(el)el.value=v});document.getElementById('usualGameDay').value=data.schedule.gameDay||'Saturday';document.getElementById('seasonStart').value=data.schedule.seasonStart||'';document.getElementById('seasonEnd').value=data.schedule.seasonEnd||'';document.getElementById('trainingDayChoices').innerHTML=DAYS.map(d=>`<label class="check-option"><input type="checkbox" value="${d}" ${data.schedule.trainingDays.includes(d)?'checked':''}>${d.slice(0,3)}</label>`).join('');}
document.getElementById('profileForm').addEventListener('submit',e=>{e.preventDefault();let fd=new FormData(e.currentTarget);for(let k of Object.keys(data.profile))data.profile[k]=fd.get(k)||'';save();document.getElementById('profileSaved').textContent='Profile saved. Upcoming gym sessions have been adjusted to the selected experience level; previous records are unchanged.';renderHome();renderWorkouts()});
document.getElementById('saveSeasonDates').addEventListener('click',()=>{const start=document.getElementById('seasonStart').value,end=document.getElementById('seasonEnd').value;if((start&&!end)||(!start&&end)){toast('Enter both season dates, or leave both blank');return}if(start&&end&&start>end){toast('Season end must be after season start');return}data.schedule.seasonStart=start;data.schedule.seasonEnd=end;save();document.getElementById('seasonSaved').textContent=start?'Season dates saved. Groundwork will switch schedules automatically.':'Automatic calendar phase guide restored.';renderHome();renderWorkouts()});
document.getElementById('saveSchedule').addEventListener('click',()=>{data.schedule.trainingDays=[...document.querySelectorAll('#trainingDayChoices input:checked')].map(x=>x.value);data.schedule.gameDay=document.getElementById('usualGameDay').value;save();toast('Weekly schedule saved');renderHome()});
document.getElementById('closeVideoModal').addEventListener('click',closeExerciseVideo);document.getElementById('videoModal').addEventListener('click',e=>{if(e.target.id==='videoModal')closeExerciseVideo()});
document.getElementById('closeSessionModal').addEventListener('click',()=>{document.getElementById('sessionModal').classList.add('hidden');renderHome()});document.getElementById('sessionModal').addEventListener('click',e=>{if(e.target.id==='sessionModal'){e.currentTarget.classList.add('hidden');renderHome()}});
function localDateValue(d=new Date()){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`}
function openModal(fixture=null){const form=document.getElementById('fixtureForm');form.reset();form.elements.fixtureId.value=fixture?.id||'';document.getElementById('modalTitle').textContent=fixture?'Edit game':'Add game';form.elements.opponent.value=fixture?.opponent||'';form.elements.date.value=fixture?.date||localDateValue();form.elements.time.value=fixture?.time||'';form.elements.venue.value=fixture?.venue||'';form.elements.result.value=fixture?.result||'';document.getElementById('modal').classList.remove('hidden')}
function closeModal(){document.getElementById('modal').classList.add('hidden')}
function editFixture(id){const fixture=data.fixtures.find(f=>String(f.id)===String(id));if(fixture)openModal(fixture)}
for(const listId of ['fixtureList','fixturePageList'])document.getElementById(listId).addEventListener('click',e=>{const b=e.target.closest('[data-edit-fixture]');if(b)editFixture(b.dataset.editFixture)});
document.getElementById('calendarPrev').addEventListener('click',()=>{historyMonth=new Date(historyMonth.getFullYear(),historyMonth.getMonth()-1,1);renderWorkoutCalendar()});document.getElementById('calendarNext').addEventListener('click',()=>{historyMonth=new Date(historyMonth.getFullYear(),historyMonth.getMonth()+1,1);renderWorkoutCalendar()});document.getElementById('closeWorkoutDetail').addEventListener('click',()=>document.getElementById('workoutDetailModal').classList.add('hidden'));document.getElementById('workoutDetailModal').addEventListener('click',e=>{if(e.target.id==='workoutDetailModal')e.currentTarget.classList.add('hidden')});
document.getElementById('addFixtureBtn').addEventListener('click',openModal);document.getElementById('addFixtureBtn2').addEventListener('click',openModal);document.getElementById('closeModal').addEventListener('click',closeModal);document.getElementById('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});document.getElementById('fixtureForm').addEventListener('submit',e=>{e.preventDefault();let fd=new FormData(e.currentTarget),id=fd.get('fixtureId'),fixture={id:id||String(Date.now()),opponent:fd.get('opponent'),date:fd.get('date'),time:fd.get('time'),venue:fd.get('venue'),result:fd.get('result')};if(id){const index=data.fixtures.findIndex(f=>String(f.id)===String(id));if(index>=0)data.fixtures[index]=fixture}else data.fixtures.push(fixture);save();e.currentTarget.reset();closeModal();renderHistory();renderHome();toast(id?'Fixture updated':'Fixture saved')});
document.getElementById('exportData').addEventListener('click',()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='groundwork-backup.json';a.click();URL.revokeObjectURL(url);toast('Backup exported')});
document.getElementById('importData').addEventListener('change',async e=>{let file=e.target.files[0];if(!file)return;try{let obj=JSON.parse(await file.text());if(!obj.profile||!obj.schedule||!Array.isArray(obj.workouts)||!Array.isArray(obj.fixtures))throw Error('Invalid backup');data={...structuredClone(defaults),...obj,draftSessions:Array.isArray(obj.draftSessions)?obj.draftSessions:[]};save();renderProfile();renderHome();toast('Backup imported')}catch{toast('Could not import that backup')}e.target.value=''});
document.getElementById('clearData').addEventListener('click',()=>{if(confirm('Delete all Groundwork profile, workout and fixture data from this device?')){data=structuredClone(defaults);save();renderProfile();renderHome();renderProgress();renderHistory();toast('All app data cleared')}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;document.getElementById('installBtn').classList.remove('hidden')});document.getElementById('installBtn').addEventListener('click',async()=>{if(!deferredInstall)return;deferredInstall.prompt();deferredInstall=null;document.getElementById('installBtn').classList.add('hidden')});
if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
renderHome();
