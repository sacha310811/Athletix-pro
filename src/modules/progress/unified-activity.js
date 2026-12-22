(function(){
 'use strict';
 const DAY=86400000;
 function dateKey(value){if(!value)return '';const d=new Date(value);return Number.isNaN(d.getTime())?'':d.toISOString().slice(0,10)}
 function ageOf(value,now){const key=dateKey(value);if(!key)return Infinity;return Math.floor((new Date(now+'T12:00:00')-new Date(key+'T12:00:00'))/DAY)}
 function build(input={}){
  const rows=[];
  const setsBySession=new Map();
  (input.strengthEntries||[]).forEach(entry=>{const key=String(entry.sessionId);setsBySession.set(key,(setsBySession.get(key)||0)+(Number(entry.sets)||0))});
  (input.strengthSessions||[]).forEach(s=>rows.push({id:'strength:'+s.id,sportId:'strength',sportName:'Musculation',date:dateKey(s.date),title:s.type||'Séance de renforcement',durationSeconds:Math.max(0,Number(s.durationSeconds)||0),sets:setsBySession.get(String(s.id))||0,source:'local'}));
  (input.runningSessions||[]).forEach(s=>rows.push({id:'running:'+s.id,sportId:'running',sportName:'Course',date:dateKey(s.date),title:'Sortie course',durationSeconds:Math.max(0,Number(s.minutes)||0)*60,distanceKm:Math.max(0,Number(s.distance)||0),source:'local'}));
  (input.hockeySessions||[]).forEach(s=>rows.push({id:'hockey:'+s.id,sportId:'hockey',sportName:'Hockey',date:dateKey(s.date),title:s.category||'Activité hockey',durationSeconds:Math.max(0,Number(s.duration)||0)*60,feeling:Number(s.feeling)||null,source:'local'}));
  (input.cloudSessions||[]).forEach(s=>{
   const sportId=String(s.sport_id||'other');
   if(['strength','running','hockey'].includes(sportId))return;
   rows.push({id:'cloud:'+s.id,sportId,sportName:sportId,title:s.title||s.session_type||'Séance',date:dateKey(s.started_at),durationSeconds:Math.max(0,Number(s.duration_seconds)||0),distanceKm:Math.max(0,Number(s.session_data?.metrics?.distance_km)||0),distanceM:Math.max(0,Number(s.session_data?.metrics?.distance_m)||0),source:'cloud'});
  });
  const seen=new Set();
  return rows.filter(r=>r.date&&r.date<=dateKey(input.now||new Date())&&!seen.has(r.id)&&seen.add(r.id)).sort((a,b)=>b.date.localeCompare(a.date));
 }
 function summarizeRange(rows,minAge,maxAge,nowValue){
  const now=dateKey(nowValue||new Date()),selected=rows.filter(r=>ageOf(r.date,now)>=minAge&&ageOf(r.date,now)<maxAge),bySport={};
  selected.forEach(r=>{const key=r.sportId;if(!bySport[key])bySport[key]={sportId:key,sportName:r.sportName,sessions:0,minutes:0,days:new Set(),distanceKm:0,distanceM:0,sets:0};const s=bySport[key];s.sessions++;s.minutes+=Math.round((Number(r.durationSeconds)||0)/60);s.days.add(r.date);s.distanceKm+=Number(r.distanceKm)||0;s.distanceM+=Number(r.distanceM)||0;s.sets+=Number(r.sets)||0});
  const sports=Object.values(bySport).map(s=>({...s,days:s.days.size,distanceKm:Number(s.distanceKm.toFixed(1)),distanceM:Math.round(s.distanceM)})).sort((a,b)=>b.sessions-a.sessions||a.sportName.localeCompare(b.sportName,'fr'));
  return {sessions:selected.length,minutes:selected.reduce((n,r)=>n+Math.round((Number(r.durationSeconds)||0)/60),0),days:new Set(selected.map(r=>r.date)).size,sports,rows:selected};
 }
 function summarize(rows,days,nowValue){return summarizeRange(rows,0,days,nowValue)}
 window.AthletixUnifiedActivity={build,summarize,summarizeRange};
})();