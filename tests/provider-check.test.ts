import assert from "node:assert/strict";
import test from "node:test";
import { GET, POST } from "../app/provider-check/route";

test("pilot defaults closed and only forwards a minimal staff query to the fixed worker", async t => {
  const url = "https://example.org/provider-check";
  const secret = "a".repeat(40);
  const origin = "https://directory-pilot-123.us-west1.run.app";
  const body = JSON.stringify({family:"Galvon",zip:"98335",network:"home"});
  const make = (data=body,key=secret) => new Request(url,{method:"POST",body:data,headers:{
    "Content-Type":"application/json","X-Pilot-Key":key,"Content-Length":String(data.length),
    Cookie:"secret-cookie", "X-Forwarded-For":"192.0.2.1",
  }});
  const before = {...process.env};
  t.after(() => { process.env=before; });
  const fetchMock = t.mock.method(globalThis, "fetch", async (target: URL|string, options: RequestInit) => {
    const headers = new Headers(options.headers);
    assert.equal(headers.has("cookie"),false);
    assert.equal(headers.has("x-pilot-key"),false);
    assert.equal(headers.has("x-forwarded-for"),false);
    if (target instanceof URL) {
      assert.equal(target.searchParams.get("audience"),origin);
      return new Response("test-token");
    }
    assert.equal(target,origin+"/provider-check");
    assert.equal(headers.get("authorization"),"Bearer test-token");
    if (options.method==="GET") return new Response("<script>unreviewed</script>");
    assert.equal(options.body,body);
    return Response.json({status:"needs-verification"});
  });
  delete process.env.NEXT_PUBLIC_PROVIDER_PILOT;
  assert.equal((await GET(new Request(url))).status,404);
  Object.assign(process.env,{PROVIDER_WORKER_ORIGIN:origin,PROVIDER_PILOT_KEY:secret,NEXT_PUBLIC_PROVIDER_PILOT:"true"});
  assert.equal((await POST(make(body,"incorrect"))).status,403);
  assert.equal((await POST(make('{"memberId":"no"}'))).status,422);
  assert.equal((await POST(make("x".repeat(513)))).status,413);
  assert.equal(fetchMock.mock.callCount(),0);
  const response=await POST(make());
  assert.equal(response.status,200);
  assert.match(response.headers.get("cache-control")!,/no-store/);
  assert.deepEqual(await response.json(),{status:"needs-verification"});
  assert.equal((await GET(new Request(url))).status,503);
});
