import test from "node:test";
import assert from "node:assert/strict";
import {check,makeServer} from "./server.mjs";

const change = (before,after,reported,unit="percent") =>
  check({name:"check_change",arguments:{before,after,unit,reported}});
const quote = {name:"check_quote",arguments:{quote:"grew",excerpts:["The balance fell.","The balance grew."],citation:1}};
test("relative vs percentage points, reported precision, negative changes",()=>{
  assert.equal(change("20","25","5").expected,"25");
  assert.equal(change("20","25","5","percentage_points").status,"match");
  assert.equal(change("0","25","5").status,"undefined");
  assert.equal(change("-100","25","5").status,"undefined");
  assert.equal(change("0","-0.125","-0.13","percentage_points").status,"match");
  assert.equal(change("3","4","33.33").status,"match");
  assert.equal(change("3","4","33.33333333").status,"match");
  assert.equal(change("999999999999999999","999999999999999998.99","-0.01","percentage_points").status,"match");
  for(const x of [NaN,1,"1e50","1.345678902","invalid"]) assert.throws(()=>change(x,"0","0"));
});
test("exact case and position, no caller text or URLs reflected",()=>{
  const wrong=check(quote);
  assert.equal(wrong.quote_status,"wrong_passage");
  assert.deepEqual(wrong.matching_positions,[2]);
  assert.equal(JSON.stringify(wrong).includes("grew"),false);
  const ask = args=>check({...quote,arguments:{...quote.arguments,...args}});
  assert.equal(ask({citation:2}).hold_citation,false);
  assert.equal(ask({quote:"Grew"}).quote_status,"not_verbatim");
  assert.throws(()=>ask({citation:3}));
  assert.throws(()=>ask({quote:" "}));
  assert.throws(()=>ask({url:"https://example.org/"}));
  assert.throws(()=>ask({excerpts:Array(9).fill("one")}));
});
test("HTTP, MCP and REST share the same results and reject unsupported operations",async t=>{
  const s=makeServer();
  await new Promise(resolve=>s.listen(0,"127.0.0.1",resolve));
  t.after(()=>s.close());
  const base="http://127.0.0.1:"+s.address().port;
  const post=(path,body,headers={})=>fetch(base+path,{method:"POST",body:JSON.stringify(body),
    headers:{"Content-Type":"application/json",...headers}});
  const rpc=(method,params={})=>post("/mcp",{jsonrpc:"2.0",id:1,method,params}).then(r=>r.json());
  assert.equal((await rpc("initialize",{protocolVersion:"2025-11-25"})).result.protocolVersion,"2025-11-25");
  assert.equal((await post("/mcp",{jsonrpc:"2.0",method:"notifications/initialized"})).status,202);
  assert.deepEqual((await rpc("tools/list")).result.tools.map(t=>t.name),["check_quote","check_change","audit_response","assess_claim"]);
  const value=await (await post("/v1/verify",quote)).json();
  assert.deepEqual(value,check(quote));
  assert.deepEqual((await rpc("tools/call",quote)).result.structuredContent,value);
  assert.equal((await rpc("tools/call",{name:"check_quote",arguments:{}})).result.isError,true);
  assert.equal((await rpc("tools/call",{name:"checkout"})).error.code,-32602);
  assert.equal((await post("/mcp",{}, {origin:"https://example.org"})).status,403);
  assert.equal((await post("/mcp",{}, {authorization:"Bearer test-only"})).status,400);
  assert.equal((await post("/mcp",{data:"x".repeat(115000)})).status,413);
  assert.equal((await fetch(base+"/mcp")).status,405);
  for(const path of ["/","/style.css","/app.js","/ready","/health","/v1/tools"])
    assert.equal((await fetch(base+path)).status,200);
  assert.equal((await fetch(base+"/server.mjs")).status,404);
});

test("forward only validated arguments, never metadata, secrets or network errors",async t=>{
  let seen=[];
  const s=makeServer(async(url,opts)=>{
    assert.equal(url,"https://pressureml-reader-pilot.hcode.site/live/verify");
    assert.equal(opts.redirect,"error");
    assert.deepEqual(opts.headers,{"content-type":"application/json"});
    const body=JSON.parse(opts.body);
    seen.push(body);
    if(body.arguments.task==="unavailable") throw new Error("private diagnostics");
    return Response.json(body.name==="audit_response" ?
      {check:"REVIEW",engine:"visible_review_v1",claims:[],findings:[]} :
      {check:"REVIEW",engine:"claim_review_v1",candidate:"defer",evidence:[]});
  });
  await new Promise(resolve=>s.listen(0,"127.0.0.1",resolve));
  t.after(()=>s.close());
  const base="http://127.0.0.1:"+s.address().port;
  const post=(path,body)=>fetch(base+path,{method:"POST",body:JSON.stringify(body),
    headers:{"Content-Type":"application/json",Cookie:"never=forward"}});
  for(const path of ["/review.js","/pdf.mjs","/pdf.worker.mjs","/pdf-license.txt"]){
    const r=await fetch(base+path);assert.equal(r.status,200);await r.arrayBuffer();
  }
  const audit={name:"audit_response",arguments:{task:"Explain",response:"Value 9 [1]",sources:["Value 5"]}};
  const claim={name:"assess_claim",arguments:{claim:"Value 9",excerpts:["Value 5"]}};
  for(const record of [audit,claim]){
    const rpc=await (await post("/mcp",{jsonrpc:"2.0",id:2,method:"tools/call",params:{...record,_meta:{private:true}}})).json();
    assert.equal(rpc.result.structuredContent.check,"REVIEW");
    assert.deepEqual(seen.at(-1),record);
    const response=await post("/v1/verify",{...record,arguments:{...record.arguments,filename:"private.txt"}});
    assert.equal(response.status,422);
  }
  assert.equal(seen.length,2);
  const result=await post("/v1/verify",{...audit,arguments:{...audit.arguments,task:"unavailable"}});
  assert.equal(result.status,503);
  assert.doesNotMatch(await result.text(),/diagnostics/);
});

test("bounded reader pass uses Unicode ranges and preserves uncertain and unchecked claims",async t=>{
  const response="📚 Library opened in May [1]. Other. Third. Fourth.";
  const claims=[["R1",0,28],["R2",29,35],["R3",36,42],["R4",43,50]].map(([id,start,end])=>
    ({id,start,end,section:"response",issues:[],status:"review"}));
  const calls=[];
  const server=makeServer(async(url,options)=>{
    const request=JSON.parse(options.body);
    if (request.name==="audit_response") return Response.json({check:"REVIEW",engine:"visible_review_v1",claims,findings:[],summary:{}});
    calls.push(request.arguments.claim);
    return Response.json({check:"REVIEW",engine:"claim_review_v1",candidate:calls.length===1?"contradict":"defer",evidence:[]});
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  t.after(()=>server.close());
  const post=sources=>fetch("http://127.0.0.1:"+server.address().port+"/v1/verify",{method:"POST",
    headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"audit_response",arguments:{task:"When?",response,sources}})}).then(r=>r.json());
  const data=await post(["The library opened in March."]);
  assert.equal(calls[0],"📚 Library opened in May.");
  assert.equal(data.claims[0].status,"hold");
  assert.equal(data.summary.reader_checked,3);
  assert.equal(data.summary.reader_remaining,1);
  assert.equal(data.claims[3].assessment,undefined);
  const empty=await post([]);
  assert.equal(empty.summary.reader_checked,0);
  assert.equal(calls.length,3);
});

test("multiline PDF excerpts are valid and layout-only matches remain on hold",()=>{
  const passages=["The library opened in April.\nVisitors increased from 80 to 100.", "No causal test."];
  const verify=(q,citation=2)=>check({name:"check_quote",arguments:{quote:q,excerpts:passages,citation}});
  assert.equal(verify("Visitors increased from 80 to 100").quote_status,"wrong_passage");
  assert.equal(verify("April.\nVisitors",1).hold_citation,false);
  assert.equal(verify("April. Visitors",1).hold_citation,true);
  assert.deepEqual(verify("April. Visitors",1).possible_layout_matches,[1]);
  assert.throws(()=>verify("April.\x00Visitors",1));
});
