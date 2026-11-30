const fs=require('fs'),vm=require('vm'),assert=require('assert');
const js=fs.readFileSync(__dirname+'/app.js','utf8');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(html.indexOf('TRAINING PHASE') < html.indexOf("id=\"todaySessionHeading\""));
assert(html.indexOf("id=\"todaySessionHeading\"") < html.indexOf('This Week'));
assert(html.includes('id="weekPlan"') && html.includes('id="weekRange"'));
assert(sw.includes('groundwork-app-v17'));
assert(html.includes('id="workoutCalendar"'));
assert(html.includes('id="calendarPrev"') && html.includes('id="calendarNext"'));
assert(html.includes('id="workoutDetailModal"'));
assert(js.includes('function renderWorkoutCalendar()'));
assert(js.includes('function viewCompletedWorkout(id)'));
assert(js.includes('data-view-workout'));
assert(js.includes('function renderTodaySession(week)'));
assert(js.includes('function openScheduledDay(day,week)'));
assert(js.includes('data-weekday=\"${x.day}\"'));
assert(js.includes('logWorkout(workoutId,draft?.id||null)'));
assert(js.includes("showScreen(\'fixtures\')"));
assert(sw.includes('groundwork-app-v17'));
assert(js.includes('function saveDraft()'));
assert(js.includes('Exercise completed'));
assert(js.includes('exerciseCue(e[0])'));
assert(html.includes('id="saveSessionDraft"'));
assert(html.includes('Complete session'));
const makeWeekSrc=js.match(/function makeWeek\(\)\{[\s\S]*?\n\}/)[0];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function runWeek(phase,fixture=null){
  const ctx={data:{schedule:{gameDay:'Saturday',trainingDays:[],seasonStart:'',seasonEnd:''},fixtures:fixture?[fixture]:[]},phaseFor:()=>({phase}),DAYS,mondayOf:d=>new Date(2026,10,30),nextFixture:()=>fixture,fixtureDate:f=>new Date(f.date+'T12:00:00'),weekdayName:d=>DAYS[(d.getDay()+6)%7]};
  vm.runInNewContext(makeWeekSrc,ctx); return ctx.makeWeek().items;
}
const off=runWeek('off');
assert.deepStrictEqual(JSON.parse(JSON.stringify(off.map(x=>x.title))),['Recovery / rest','Gym · Lower-body strength','Recovery / rest','Gym · Upper-body strength','Gym · Full-body strength & power','Recovery / rest','Optional fitness']);
const season=runWeek('season');
assert.deepStrictEqual(JSON.parse(JSON.stringify(season.map(x=>x.title))),['Gym · Lower-body strength','Team training','Gym · Upper-body strength','Team training + Gym','Optional light primer','GAME DAY','Recovery / rest']);
console.log('Groundwork Home Screen weekly schedule checks passed.');

assert(js.includes("'Agility ladder – single steps'"));
assert(js.includes("'Football pick-up and carry – 20m'"));
assert(js.includes("'Band face pull'"));
assert(js.includes("'Bird dog'"));
console.log('Groundwork exercise video coverage checks passed.');

// Every exercise name used in the programmed sessions must have a video mapping.
const usedExerciseNames = [...new Set([...js.slice(js.indexOf('const workouts='), js.indexOf('const exerciseVideos=')).matchAll(/\['([^']+)',\s*'[^']*'\]/g)].map(m => m[1]))];
const videoMapSource = js.slice(js.indexOf('const exerciseVideos='), js.indexOf('function exerciseVideoLink'));
const mappedVideoNames = new Set([...videoMapSource.matchAll(/^\s*'([^']+)'\s*:\s*\{id:/gm)].map(m => m[1]));
const missingVideoNames = usedExerciseNames.filter(name => !mappedVideoNames.has(name));
assert.deepStrictEqual(missingVideoNames, [], `Exercises missing video mappings: ${missingVideoNames.join(', ')}`);
assert(sw.includes('groundwork-app-v17'));
console.log(`All ${usedExerciseNames.length} programmed exercise names have video mappings.`);
