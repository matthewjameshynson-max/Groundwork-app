const fs=require('fs'),vm=require('vm'),assert=require('assert');
const js=fs.readFileSync(__dirname+'/app.js','utf8');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(html.indexOf('Your weekly training schedule') < html.indexOf('TRAINING PHASE'));
assert(html.includes('id="weekPlan"') && html.includes('id="weekRange"'));
assert(sw.includes('groundwork-app-v12'));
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
