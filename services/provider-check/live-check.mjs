// Explicit smoke test using a public physician example. No client or member data.
import {lookup,parseInput} from './humana.mjs';
for (const network of ['home','washington']) {
  const result=await lookup(parseInput({family:'Galvon',zip:'98335',network,npi:'1295862159'}));
  const verified=result.status==='directory-listing' &&
    /4423 Point Fosdick Dr.*212/i.test(result.address) &&
    /established patients only/i.test(result.availability);
  console.log(JSON.stringify({network,status:result.status,stage:result.stage,
    officeAndRestrictionVerified:verified,elapsedMs:result.elapsedMs}));
  if (!verified) {
    process.exitCode=1;
    break;
  }
}
