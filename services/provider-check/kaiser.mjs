// Kaiser WA FHIR is a current directory. Do not infer an effective year or CMS plan ID.
import {validNpi} from './humana.mjs';
const base='https://kpx-service-bus.kp.org/service/hp/mhpo/healthplanproviderv1rc/';
const source='https://healthy.kaiserpermanente.org/washington/support/medicare-health-plans-2027';
const network='Kaiser Permanente · WA Individual HMO';
const isId=id=>typeof id==='string' && /^[a-zA-Z0-9.-]{1,64}$/.test(id);
const same=(a,b)=>a?.trim().toLowerCase()===b.trim().toLowerCase();
const visible=obj=>!obj.extension?.some(e=>e.url?.endsWith('/display-indicator') && e.valueBoolean===false);
const current=(obj,today)=>visible(obj) && obj.active===true &&
  (!obj.period?.start || obj.period.start.slice(0,10)<=today) &&
  (!obj.period?.end || obj.period.end.slice(0,10)>=today);

export async function kaiser(input, signal, get=fetch) {
  const start=Date.now();
  const checkedAt=new Date(start).toISOString();
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(start);
  const stop=AbortSignal.timeout(18000);
  async function read(path,params){
    const url=new URL(path,base);
    if (params) url.search=new URLSearchParams(params).toString();
    if (!url.href.startsWith(base)) throw new Error();
    const res=await get(url,{redirect:'error',signal:signal?AbortSignal.any([signal,stop]):stop,
      headers:{Accept:'application/fhir+json'}});
    if (!res.ok) throw new Error();
    return res.json();
  }
  const done=fields=>({source,network,checkedAt,elapsedMs:Date.now()-start,status:'needs-verification',...fields});
  const bundle=(data,roles=false)=>{
    // Some role bundles report more rows than they display. Use positive evidence only.
    if (data.resourceType!=='Bundle'||data.entry?.length>10||data.link?.some(l=>l.relation==='next') ||
        (!roles && data.total>data.entry?.length)) throw new Error();
    return (data.entry??[]).map(e=>e.resource);
  };
  try {
    const {family,given,npi,zip}=input;
    const all=bundle(await read('Practitioner',{family,...(given?{given}:{}),_count:'10'}));
    const idOf=p=>p.identifier?.find(v=>v.system==='http://hl7.org/fhir/sid/us-npi')?.value;
    const people=all.filter(p=>p.resourceType==='Practitioner' && isId(p.id) && current(p,today) &&
      validNpi(idOf(p)) && (!npi||npi===idOf(p)) && p.name?.some(n=>same(n.family,family) &&
        (!given||same(n.given?.[0]?.split(' ')[0],given))));
    if (people.length!==1) return done(people.length>1 ? {reason:'multiple-people'} : {});
    const person=people[0], practitioner='Practitioner/'+person.id;
    const roles=bundle(await read('PractitionerRole',{practitioner,_count:'10'}),true);
    const refs=new Set();
    for (const role of roles) {
      if (role.resourceType!=='PractitionerRole' || !current(role,today) ||
          role.practitioner?.reference!==practitioner) continue;
      if (!role.extension?.some(e=>e.url?.endsWith('/network-reference') &&
          e.valueReference?.identifier?.value==='Medicare_Adv._HMO_Individual_WA')) continue;
      for(const loc of role.location??[]) {
        if (/^Location\/[a-zA-Z0-9.-]{1,64}$/.test(loc.reference)) refs.add(loc.reference);
      }
    }
    if (!refs.size||refs.size>6) return done();
    const offices=new Set();
    for(const ref of refs){
      const location=await read(ref);
      const a=location.address;
      if (location.resourceType==='Location' && 'Location/'+location.id===ref &&
        visible(location) && location.status==='active' && a?.state==='WA' &&
        a.postalCode?.split('-')[0]===zip && a.line?.[0] && a.city) {
        offices.add([...a.line,a.city,'WA '+a.postalCode].join(', '));
      }
    }
    if (offices.size!==1) return done(offices.size > 1 ? {reason:"multiple-offices",offices:[...offices]} : {});
    const name=person.name.find(n=>same(n.family,family));
    return done({status:'current-directory',clinician:name.text||[...name.given,name.family].join(' '),
      npi:idOf(person),address:[...offices][0],availability:'Verify patient availability with the office'});
  } catch {return done();}
}
