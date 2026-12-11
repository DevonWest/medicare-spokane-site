import { chromium } from 'playwright-core';

export const source = 'https://findcare.humana.com/';
export const networks = Object.freeze({
  home: 'Gold Plus HMO - Home27',
  washington: 'Gold Plus HMO Washington -Home',
});
const clean = s => s.replace(/\s+/g, ' ').trim();
const same = (a,b) => clean(a).toLowerCase() === clean(b).toLowerCase();
const requireMatch = value => { if (!value) throw new Error('unverified'); };

export function validNpi(n) {
  if (!/^[12]\d{9}$/.test(n)) return false;
  let sum = 24;
  for (let i=0; i<10; i++) {
    const digit = Number(n[i]) * (i % 2 ? 1 : 2);
    sum += digit > 9 ? digit - 9 : digit;
  }
  return sum % 10 === 0;
}

// Explicit field list. Never accept a carrier URL, a client record or a member ID.
export function parseInput(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).some(k => !['family','given','zip','network','npi'].includes(k))) return null;
  const {family,given='',zip,network,npi=''} = data;
  const name = /^[\p{L}][\p{L}\p{M} '\u2019.-]{0,39}$/u;
  if (![family,given,zip,network,npi].every(x=>typeof x==='string') ||
      (network!=="kaiser" && !Object.hasOwn(networks,network)) || !/^98\d{3}$|^99[0-4]\d{2}$/.test(zip) ||
      !name.test(family.trim()) || family.trim().length<2 || (given && !name.test(given.trim())) ||
      (npi && !validNpi(npi))) return null;
  return {family:clean(family),given:clean(given),zip,network,npi};
}

// Use only the guest flow and its visible labels. One new browser per attempt.
// Restrict subrequests too, especially to keep metadata and local services unreachable.
export async function openBrowser() {
  return chromium.launch({
    executablePath:process.env.CHROMIUM_EXECUTABLE || undefined,
    timeout:12000,
  });
}
export async function limitDestinations(context) {
  await context.route('**/*', async route=>{
    const url = new URL(route.request().url());
    const allowed = ['humana.com','googleapis.com','gstatic.com','google.com','googleusercontent.com'];
    const ok = url.protocol==='https:' && !url.port &&
      allowed.some(domain=>url.hostname===domain || url.hostname.endsWith('.'+domain));
    return ok ? route.continue() : route.abort();
  });
  await context.routeWebSocket('**/*', socket=>socket.close());
}

const button = (page,name)=>page.getByRole('button',{name,exact:true});
const literal = (page,text)=>page.getByText(text,{exact:true});
const resultText = async page=>clean(await page.getByRole('main').innerText());
const cityPattern = zip=>new RegExp(',\\s*WA\\s+'+zip+'\\s*,\\s*USA','i');

function checkedRefreshDate(body) {
  const refresh=body.match(/Data refresh date:\s*(\d{2}\/\d{2}\/\d{4})/)?.[1];
  requireMatch(refresh);
  // Reject missing, stale, invalid or future-dated directory snapshots.
  const [month,day,yyyy]=refresh.split('/').map(Number);
  const updated=new Date(Date.UTC(yyyy,month-1,day));
  const age=Date.now()-updated.getTime();
  requireMatch(updated.getUTCMonth()===month-1 && updated.getUTCDate()===day &&
    age>=-86400000 && age<31*86400000 && new Date().getUTCFullYear()<=2027);
  return refresh;
}

export async function walk(page, input, setStage=()=>{}) {
  const {zip,family,given,network,npi} = input;
  const label = networks[network];
  page.setDefaultTimeout(12000);
  setStage('guest');
  await page.goto(source, {waitUntil:'domcontentloaded',timeout:20000});
  const location = page.locator('#findcare-domain__google-autocomplete-input');
  await location.waitFor();
  // The guest field can appear before Google's public Places library initializes.
  await page.waitForFunction(()=>typeof window.google?.maps?.places?.AutocompleteSessionToken === 'function',
    undefined,{timeout:18000});
  await location.click();
  await location.fill(zip);
  setStage('location');
  const option=page.getByText(cityPattern(zip)).first();
  await option.click();
  await page.waitForFunction(z=>document.querySelector('#findcare-domain__google-autocomplete-input')
    ?.value.includes('WA '+z), zip);
  // Google returns the formatted text before Humana finishes resolving the place.
  // Give the page a chance to finish those requests before it creates the guest session.
  await page.waitForLoadState('networkidle',{timeout:4500}).catch(()=>{});
  const go = button(page,'Continue');
  await go.click();
  const medical=page.getByTitle('Medical',{exact:true});
  // Address validation can finish after the location has painted.
  await medical.or(literal(page,'Your location is a required field.')).first().waitFor();
  if (!await medical.isVisible() && await go.isVisible()) await go.click();
  await medical.click();
  setStage('network');
  const targetYear=literal(page.getByRole('main'),'2027');
  const failed=page.getByText(/unable to load the member.s data/i);
  await targetYear.or(failed).first().waitFor({timeout:25000});
  if(await failed.count()) {setStage('guest-unavailable');throw new Error('unavailable');}
  setStage('year');
  await targetYear.click();
  const year=page.getByRole('radio',{name:'2027',exact:true});
  requireMatch(await year.isChecked());
  setStage('selector');
  const selector=page.locator('#findcare-domain__network-select-input');
  const networkControl=page.getByRole('combobox').filter({has:selector});
  await networkControl.click();
  setStage('network-option');
  await literal(page,label).click();
  await literal(networkControl,label).waitFor();
  requireMatch(await year.isChecked());
  setStage('confirm-network');
  await button(page,'Select').click();
  setStage('name');
  await button(page,'Name').click();
  let query=[given,family].filter(Boolean).join(' ');
  await page.getByRole('main').getByRole('textbox').fill(query);
  await button(page,'Search').click();
  setStage('results');
  const main=page.getByRole('main');
  const details=button(main,'View details');
  const expand=button(main,'Expand distance to 50 miles');
  await details.first().or(expand).first().waitFor();
  if (!await details.first().isVisible()) {
    const empty=await resultText(page);
    const search=empty.match(/No results in network for [“"]([^”"]+)[”"] within 15 miles/i);
    requireMatch(search && same(search[1],query) && cityPattern(zip).test(empty) &&
      empty.includes(label) && empty.includes('Plan Year 2027'));
    // Humana offers this once. The office still has to match the requested ZIP.
    setStage('expanded-results');
    await expand.click();
    const emptyAtFifty=main.getByText(/No results in network for .+ within 50 miles/i);
    await details.first().or(emptyAtFifty).first().waitFor();
    if (!await details.first().isVisible() && npi) {
      setStage('npi-search');
      await button(main,'More').click();
      await literal(page,'NPI').filter({visible:true}).click();
      const identifierInput=main.getByRole('textbox');
      await identifierInput.fill(npi);
      await button(main,'Update').click();
      query=npi;
      const noIdentifierMatch=main.getByText(new RegExp('No results in network for [“"]'+npi+'[”"] within','i'));
      await details.first().or(noIdentifierMatch).first().waitFor();
    }
    if (!await details.first().isVisible()) {
      // Only a completed, current search in the selected directory can return an empty result.
      const lines=(await main.innerText()).split('\n').map(clean);
      const emptyMessage=lines.find(line=>/^No results in network for /i.test(line));
      const echoed=emptyMessage?.match(/^No results in network for [“"]([^”"]+)[”"] within (15|50) miles[.]?$/i);
      requireMatch(echoed && same(echoed[1],query) && (npi || echoed[2]==='50'));
      requireMatch(lines.includes(label) && lines.includes('Plan Year 2027') &&
        lines.some(line=>cityPattern(zip).test(line)));
      const finalPage=lines.join(' ');
      requireMatch(!/\b[1-9]\d* in network results? for/i.test(finalPage));
      checkedRefreshDate(finalPage);
      return null;
    }
  }
  const body=await resultText(page);
  requireMatch(cityPattern(zip).test(body) && body.includes(label) && body.includes('Plan Year 2027'));
  const echo=body.match(/\b(\d+) in network results? for [“"]([^”"]+)[”"] for 2027/i);
  requireMatch(echo && echo[1]==='1' && same(echo[2],query) && await details.count()===1);
  const refresh=checkedRefreshDate(body);
  await details.click();
  setStage('office');
  const title=main.getByRole('heading',{level:1});
  await main.getByText(/NPI number/i).filter({visible:true}).first().waitFor();
  const clinician=clean(await title.innerText());
  const [last,...rest]=clinician.split(',');
  const firstPart=clean(rest.join(' ')).toLowerCase();
  requireMatch(rest.length && same(last,family) && (!given ||
    firstPart===given.toLowerCase() || firstPart.startsWith(given.toLowerCase()+' ')));
  const detail=await resultText(page);
  requireMatch(cityPattern(zip).test(detail) && detail.includes(label) && detail.includes('Plan Year 2027'));
  requireMatch(await literal(main,'In network').count()===1 && !/out of network/i.test(detail));
  const providerId=detail.match(/NPI number\s*(\d{10})\b/i)?.[1];
  requireMatch(providerId && validNpi(providerId) && (!npi || npi===providerId));
  const lines=(await main.innerText()).split('\n').map(clean).filter(Boolean);
  const officeEnd=new RegExp('\\bWA\\s+'+zip+'(?:-\\d{4})?$','i');
  const normalizeAddress=value=>value.toLowerCase().replace(/[,\s]+/g,' ');
  const resultAddressText=normalizeAddress(body);
  const offices=new Map();
  for (const [index,line] of lines.entries()) {
    if (!/^\d+[A-Z]?(?:-\d+)?\s+\S/i.test(line)) continue;
    let address=line;
    if (!officeEnd.test(address)) {
      let cityIndex=index+1;
      if (/^(?:ste\.?|suite|unit|floor|fl\.?|bldg\.?|building|#)\s*[-\w]+$/i.test(lines[cityIndex]||'')) cityIndex++;
      if (!officeEnd.test(lines[cityIndex]||'')) continue;
      address=lines.slice(index,cityIndex+1).join(' ');
    }
    const normalized=normalizeAddress(address);
    if (resultAddressText.includes(normalized)) offices.set(normalized,address);
  }
  requireMatch(offices.size===1);
  const [address]=offices.values();
  const restrictions=/Established patients only|Not accepting (?:new )?patients|Accepting new patients/i;
  const restriction=body.match(restrictions)?.[0] || detail.match(restrictions)?.[0];
  if (restriction) requireMatch(detail.toLowerCase().includes(restriction.toLowerCase()));
  return {clinician,address,npi:providerId,availability:restriction||'Verify with office',refresh};
}

export async function lookup(input, signal, run=walk) {
  const start=Date.now();
  let browser, stage='startup';
  const stop=()=>{ void browser?.close().catch(()=>{}); };
  const timer=setTimeout(stop,75000);
  signal?.addEventListener('abort',stop,{once:true});
  let answer;
  try {
    browser=await openBrowser();
    if (signal?.aborted) throw new Error('cancelled');
    const context=await browser.newContext({locale:'en-US',serviceWorkers:'block',acceptDownloads:false});
    await limitDestinations(context);
    const page=await context.newPage();
    const hit=await run(page,input,s=>{stage=s;});
    answer=hit===null
      ? {status:'needs-verification',stage:'no-directory-results'}
      : {status:'directory-listing',...hit};
  } catch {
    // No raw errors, screenshots, cookies, member information or search text in logs.
    answer={status:'needs-verification',stage};
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort',stop);
    await browser?.close().catch(()=>{});
  }
  return {...answer,network:networks[input.network],year:2027,source,
    checkedAt:new Date().toISOString(),elapsedMs:Date.now()-start};
}
