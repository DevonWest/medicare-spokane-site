// Private, read-only acceptance check. Never expose this script as an HTTP route.
// Checking the plan and doctor independently does not establish network participation.
import {pathToFileURL} from 'node:url';

const root = 'https://apis.humana.com/v1/provider-directory-fhir/';
const planSystem = 'https://fhir.humana.com/documentation/glossary/PlanId';
const planNumber = 'H7617-016-000-2027';
const npi = '1295862159';
const npiSystem = 'http://hl7.org/fhir/sid/us-npi';

export async function probe(key, get=fetch) {
  if (typeof key!=='string'||!/^[\x21-\x7e]{12,512}$/.test(key)) throw Error('Missing or invalid server-side credential');
  const request = async (kind,query) => {
    const url=new URL(kind,root);
    for(const [k,v] of Object.entries(query)) url.searchParams.set(k,v);
    const res=await get(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),
      headers:{Accept:'application/json','X-APIKEY':key}});
    if (!res.ok) throw Error('Humana returned HTTP '+res.status);
    const body=await res.json();
    if (body.resourceType!=='Bundle' || body.type!=='searchset') throw Error('Unexpected directory response');
    return (body.entry??[]).map(e=>e.resource).filter(r=>r?.resourceType===kind);
  };
  // Use official FHIR identifiers, not a name comparison or the raw NPI as _id.
  const isTargetPlan=p=>p.identifier?.some(i=>i.system===planSystem && i.value===planNumber) &&
    p.period?.start?.slice(0,10)==='2027-01-01' &&
    p.coverageArea?.some(a=>/^Spokane, WA$/i.test(a.display)) && p.network?.some(n=>n.reference);
  const firstPage=await request('InsurancePlan',{});
  const plan=firstPage.some(isTargetPlan) ||
    (await request('InsurancePlan',{identifier:planSystem+'|'+planNumber,_count:'20'})).some(isTargetPlan);
  const people=await request('Practitioner',{identifier:npiSystem+'|'+npi,_count:'5'});
  const clinicians=people.filter(p=>p.active===true && p.identifier?.some(i=>i.system===npiSystem && i.value===npi)
    && p.name?.some(n=>/^Galvon$/i.test(n.family)&&n.given?.some(g=>/^Dennis(?:\s|$)/i.test(g))));
  return {spokane2027PlanFound:Boolean(plan),galvonIdentityFound:clinicians.length===1,
    planParticipation:'unverified'};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const result=await probe(process.env.HUMANA_DIRECTORY_API_KEY);
    console.log(JSON.stringify(result));
    if(!result.spokane2027PlanFound || !result.galvonIdentityFound)process.exitCode=1;
  } catch {
    // Responses and transport exceptions may contain headers. Never log them.
    console.error('Could not verify Humana directory access or query results.');
    process.exitCode=1;
  }
}
