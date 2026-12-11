import test from 'node:test';
import assert from 'node:assert/strict';
import {probe} from '../humana-api-check.mjs';

test('authenticated diagnostics contact only Humana and keep exact identities separate',async()=>{
  const key='synthetic-test-only', seen=[];
  const transport=async(url,opts)=>{
    const name=url.pathname.split('/').pop();seen.push(name);
    assert.equal(url.origin,'https://apis.humana.com');
    assert.equal(opts.redirect,'error');
    assert.equal(opts.headers['X-APIKEY'],key);
    assert(!url.toString().includes(key));
    const [system,value]=(url.searchParams.get('identifier') ??
      'https://fhir.humana.com/documentation/glossary/PlanId|H7617-016-000-2027').split('|');
    const details=name==='Practitioner'?{active:true,name:[{family:'Galvon',given:['Dennis J']}]}
      :{period:{start:'2027-01-01'},coverageArea:[{display:'Spokane, WA'}],network:[{reference:'Organization/one'}]};
    return Response.json({resourceType:'Bundle',type:'searchset',entry:[{resource:{
      resourceType:name,identifier:[{system,value}],...details}}]});
  };
  assert.deepEqual(await probe(key,transport),{spokane2027PlanFound:true,galvonIdentityFound:true,planParticipation:'unverified'});
  assert.deepEqual(seen,['InsurancePlan','Practitioner']);
});
test('ignores unrelated rows when a carrier ignores search parameters',async()=>{
  const result=await probe('synthetic-test-only',async()=>Response.json({resourceType:'Bundle',type:'searchset',
    entry:[{resource:{resourceType:'InsurancePlan',name:'HumanaChoice'}}]}));
  assert.equal(result.spokane2027PlanFound,false);
  assert.equal(result.galvonIdentityFound,false);
});
test('no retry or secret in errors on rejected credentials',async()=>{
  let hit=0;
  await assert.rejects(probe('synthetic-test-only',async()=>{hit++;return new Response(null,{status:403})}),/^Error: Humana returned HTTP 403$/);
  assert.equal(hit,1);
});
