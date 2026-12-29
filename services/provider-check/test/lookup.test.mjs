import test from 'node:test';
import assert from 'node:assert/strict';
import {openBrowser,parseInput,walk,lookup,networks,source} from '../humana.mjs';
import {createWorker} from '../server.mjs';

const input={family:'Galvon',given:'',zip:'98335',npi:'1295862159',network:'home'};
test('only public search fields, valid WA ZIP patterns, NPIs and known networks',()=>{
  assert.deepEqual(parseInput(input),input);
  for(const bad of [{member:'none'},{url:'https://example.com'},{zip:'12345'},{network:'constructor'},
    {npi:'1295862158'},{family:'123'},{family:''},{given:{}}]) assert.equal(parseInput({...input,...bad}),null);
});

async function serve(t,fn){
  const server=createWorker(fn);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>{server.closeAllConnections();server.close();});
  return 'http://127.0.0.1:'+server.address().port+'/provider-check';
}
test('parallel work is bounded and errors cannot leak',async t=>{
  let release,ready;
  const arrived=new Promise(resolve=>{ready=resolve;});
  const url=await serve(t,()=>new Promise((_,reject)=>{release=()=>reject(new Error('private'));ready();}));
  const post=()=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});
  const pending=post();
  await arrived;
  assert.equal((await post()).status,429);
  release();
  const reply=await pending;
  assert.equal(reply.status,503);
  assert.equal(await reply.text(),'{}');
  assert.equal((await fetch(url+'?q=secret')).status,404);
});
test('mobile staff form can check all networks, clear results and avoid client storage',async t=>{
  const requests=[];
  let offline=false;
  const url=await serve(t,async data=>{
    requests.push(data);
    if(offline && data.network!=='kaiser') return {status:"needs-verification",stage:"guest-unavailable"};
    return data.network==='home'?{network:networks.home,status:'directory-listing',year:2027,
      clinician:'Galvon, Dennis J MD',address:'4423 Point Fosdick Dr Ste 212 Gig Harbor, WA 98335',
      npi:input.npi,availability:'Established patients only',refresh:'12/10/2026'}:{status:'needs-verification'};
  });
  const browser=await openBrowser();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:375,height:820}});
  await page.goto(url);
  await page.fill('#family',input.family);
  await page.fill('#zip',input.zip);
  await page.locator('#code').evaluate(input=>{input.value='mock-key';});
  await page.click('#submit');
  await page.getByText('Directory check complete').waitFor({timeout:5000});
  assert.equal(requests.length,3);
  assert.deepEqual(requests.map(d=>d.network),['kaiser','home','washington']);
  assert.equal(JSON.stringify(requests).includes('mock-key'),false);
  assert.equal(page.url(),url);
  assert.equal(await page.locator('article').count(),3);
  assert.match(await page.locator('article').nth(1).innerText(),/Established patients only/);
  assert.match(await page.locator('article').last().innerText(),/Needs verification/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && !localStorage.length && !sessionStorage.length),true);
  await page.fill('#zip','99204');
  assert.equal(await page.locator('article').count(),0);
  offline=true;
  requests.length=0;
  await page.click('#submit');
  await page.getByText(/Humana is unavailable/).waitFor({timeout:5000});
  assert.deepEqual(requests.map(d=>d.network),['kaiser','home']);
  assert.equal(await page.getByText(/Humana could not open/).count(),2);
  await page.click('#reset');
  assert.equal(await page.inputValue('#code'),'');
});
