import test from 'node:test';
import assert from 'node:assert/strict';
import {lookup,walk,source} from '../humana.mjs';
import {kaiser} from '../kaiser.mjs';
import {assessResult} from '../live-check.mjs';

// A deliberately small local DOM fixture. Exercises the real selectors without
// sending a search or claiming that a carrier has been reached.
const input={family:'Galvon',given:'',zip:'98335',npi:'1295862159',network:'home'};
function fixture(count=1,year=2027,suite='Ste 212',expandFirst=false,npiHit=false,editEmpty=page=>page) {
  const city='Gig Harbor, WA 98335, USA';
  const label='Gold Plus HMO - Home27';
  const office='4423 Point Fosdick Dr Ste 212, Gig Harbor, WA 98335';
  const header='<div>'+city+'</div><div>'+label+'</div><div>Plan Year '+year+'</div>';
  const date=new Date().toLocaleDateString('en-US',{month:'2-digit',day:'2-digit',year:'numeric'});
  const refresh='<p>Data refresh date: '+date+'</p>';
  const listing=(term,matches)=>header+'<p>'+matches+' in network result for “'+term+'” for 2027</p><p>'+office+'</p><p>Established patients only</p><button>View details</button><p>Data refresh date: '+new Date().toLocaleDateString("en-US",{month:"2-digit",day:"2-digit",year:"numeric"})+'</p>';
  const pages=[
    '<input id="findcare-domain__google-autocomplete-input"><button>'+city+'</button><button>Continue</button>',
    '<div title="Medical">Medical</div>',
    '<label><input type="radio" name="year">2027</label><div role="combobox"><input id="findcare-domain__network-select-input" style="pointer-events:none"><span></span></div><div hidden id="network-option">'+label+'</div><button>Select</button>',
    '<button>Name</button><input><button>Search</button>',
    ...(expandFirst?[header+'<p>No results in network for “Galvon” within 15 miles</p><button>Expand distance to 50 miles</button>']:[]),
    ...(count===0 ? [
      header+'<p>No results in network for “Galvon” within 50 miles</p><button>More</button>'+refresh,
      '<button>NPI</button>',
      '<input><button>Update</button>',
      npiHit ? listing('1295862159',1) : editEmpty(header+'<p>No results in network for “1295862159” within 50 miles</p>'+refresh),
    ] : [listing('Galvon',count)]),
    header+'<h1>'+(npiHit==='different clinician'?'Peterson, Dennis MD':'Galvon, Dennis J MD')+'</h1><div>In network</div><p>4423 Point Fosdick Dr<br>'+suite+'<br>Gig Harbor, WA 98335</p><p>Established patients only</p><div>NPI number 1295862159</div>'
  ];
  return '<!doctype html><meta charset="utf-8"><main></main><script>window.google={maps:{places:{AutocompleteSessionToken:class {}}}};'+
    'const pages='+JSON.stringify(pages)+';let n=0;const main=document.querySelector("main");main.innerHTML=pages[n];'+
    'main.onclick=e=>{const s=e.target.textContent;if(e.target.closest("[role=combobox]"))document.getElementById("network-option").hidden=false;'+
    'else if(e.target.id==="network-option"){main.querySelector("[role=combobox] span").textContent=s;e.target.hidden=true;}'+
    'else if(s.startsWith("Gig Harbor"))main.querySelector("input:not([type])").value=s;'+
    'else if(["Continue","Medical","Select","Search","Expand distance to 50 miles","More","NPI","Update","View details"].includes(s))main.innerHTML=pages[++n]}</script>';
}
async function replay(changes={},count=1,year=2027,suite,expandFirst,npiHit,editEmpty){
  return lookup({...input,...changes},undefined,async(page,args,stage)=>{
    await page.route(source,r=>r.fulfill({contentType:'text/html',body:fixture(count,year,suite,expandFirst,npiHit,editEmpty)}));
    return walk(page,args,stage);
  });
}
test('browser carries office, NPI and patient restriction through a single-match result',async()=>{
  const result=await replay();
  assert.equal(result.status,'directory-listing',result.stage);
  assert.equal(result.availability,'Established patients only');
  assert.equal(result.npi,input.npi);
  assert.equal(result.year,2027);
  assert.match(result.address,/4423 Point Fosdick Dr Ste 212/);
  assert.equal(assessResult('home',result),'office-verified');
  assert.equal(assessResult('home',{...result,availability:'Accepting new patients'},true),'failed');
});
test('uses the offered wider search only with matching local office evidence',async()=>{
  const result=await replay({},1,2027,'Ste 212',true);
  assert.equal(result.status,'directory-listing',result.stage);
  const differentOffice=await replay({},1,2027,'Ste 300',true);
  assert.equal(differentOffice.status,'needs-verification');
  const empty=await replay({},0,2027,'Ste 212',true);
  assert.equal(empty.status,'needs-verification');
  assert.equal(empty.stage,'no-directory-results');
  assert.equal(empty.clinician,undefined);
  assert.equal(assessResult('home',empty,true),'carrier-returned-no-listing');
  assert.equal(assessResult('home',empty),'failed');
  assert.equal(assessResult('washington',empty,true),'failed');
  assert.equal(assessResult('home',{...empty,stage:'guest-unavailable'},true),'failed');
  assert.equal(assessResult('home',{...empty,address:'unverified address'},true),'failed');
});
test('rejects an empty NPI result from a different directory or a stale snapshot',async()=>{
  const edits=[
    page=>page.replace('Home27','Home26'),
    page=>page.replace('Year 2027','Year 2026'),
    page=>page.replace('WA 98335','WA 99201'),
    page=>page.replace(/Data refresh date: [^<]+/,'Data refresh date: 01/01/2000'),
    page=>page.replace('within 50 miles','within 100 miles'),
    page=>page+'<p>1 in network result for “1295862159” for 2027</p>',
  ];
  for(const edit of edits){
    const result=await replay({},0,2027,'Ste 212',true,false,edit);
    assert.equal(result.status,'needs-verification');
    assert.equal(assessResult('home',result,true),'failed');
  }
});
test('uses an available NPI to recover an empty name search and verifies the clinician',async()=>{
  const result=await replay({},0,2027,'Ste 212',true,true);
  assert.equal(result.status,'directory-listing',result.stage);
  const wrongName=await replay({},0,2027,'Ste 212',true,'different clinician');
  assert.equal(wrongName.status,'needs-verification');
  const noNpi=await replay({npi:''},0,2027,'Ste 212',true,true);
  assert.equal(noNpi.stage,'no-directory-results');
});
test('reject wrong year, another NPI and multiple results',async()=>{
  for (const args of [[{},1,2026],[{npi:'1861757346'}],[{},2],[{},1,2027,'Ste 200']]) {
    const result=await replay(...args);
    assert.equal(result.status,'needs-verification');
    assert.equal(result.clinician,undefined);
  }
});
test('Kaiser requires an active individual role with the exact office and never promises a year',async()=>{
  const zip='99204';
  const person={resourceType:'Practitioner',active:true,id:'one',name:[{given:['Kevin T'],family:'Bauerle'}],
    identifier:[{system:'http://hl7.org/fhir/sid/us-npi',value:'1861757346'}]};
  const role={resourceType:'PractitionerRole',active:true,practitioner:{reference:'Practitioner/one'},
    location:[{reference:'Location/office'}],extension:[{url:'schema/network-reference',valueReference:{
      identifier:{value:'Medicare_Adv._HMO_Individual_WA'}}}]};
  const office={resourceType:'Location',status:'active',id:'office',
    address:{state:'WA',postalCode:zip,line:['105 W 8th Ave Ste 7010'],city:'Spokane'}};
  const run=()=>kaiser({given:'Kevin',family:'Bauerle',zip},undefined,async url=>{
    const entry=url.pathname.endsWith('/Practitioner')?person:role;
    return Response.json(url.pathname.endsWith('/office')?office:{resourceType:'Bundle',entry:[{resource:entry}]});
  });
  const result=await run();
  assert.equal(result.status,'current-directory');
  assert.equal(result.year,undefined);
  office.address.postalCode='99203';
  assert.equal((await run()).status,'needs-verification');
  office.address.postalCode=zip;
  role.extension[0].valueReference.identifier.value='Medicare_Adv._HMO_Group_WA';
  assert.equal((await run()).status,'needs-verification');
});
