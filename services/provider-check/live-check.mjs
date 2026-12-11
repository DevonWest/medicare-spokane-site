// Live guest searches with a public provider example. The default is the pre-release check.
import {pathToFileURL} from 'node:url';
import {lookup, networks, parseInput, source} from './humana.mjs';

const npi = '1295862159';

export function assessResult(network, result, allowEmpty = false) {
  if (result.source !== source || result.year !== 2027 || result.network !== networks[network]) {
    return 'failed';
  }
  if (result.status === 'directory-listing') {
    const office = /^4423 Point Fosdick Dr[.,]? (?:Ste[.]?|Suite) 212[,]? Gig Harbor,? WA 98335(?:-\d{4})?$/i;
    return result.npi === npi && /^Galvon,\s*Dennis\b/i.test(result.clinician) &&
      office.test(result.address) && /^Established patients only$/i.test(result.availability)
      ? 'office-verified' : 'failed';
  }
  if (allowEmpty && result.status === 'needs-verification' && result.stage === 'no-directory-results' &&
      !('clinician' in result) && !('address' in result) && !('npi' in result) && !('availability' in result)) {
    return 'carrier-returned-no-listing';
  }
  return 'failed';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== '--check-search')) {
    throw new Error('Usage: node live-check.mjs [--check-search]');
  }
  for (const network of Object.keys(networks)) {
    const input = parseInput({family:'Galvon', zip:'98335', network, npi});
    const result = await lookup(input);
    const outcome = assessResult(network, result, args[0] === '--check-search');
    console.log(JSON.stringify({network, outcome, status:result.status, stage:result.stage,
      officeAndRestrictionVerified:outcome === 'office-verified', elapsedMs:result.elapsedMs}));
    if (outcome === 'failed') process.exitCode = 1;
  }
}
