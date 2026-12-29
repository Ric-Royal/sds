// Stateless public checks. No tenant, account, payment, storage or network clients.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const release = "1.0.0";
const protocols = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const numberPattern = "^-?[0-9]{1,18}(?:[.][0-9]{1,8})?$";
const numeric = { type: "string", pattern: numberPattern, maxLength: 28 };
const passage = { type: "string", minLength: 1, maxLength: 450 };
const options = ["percent", "percentage_points"];
function tool(name, title, description, properties, optional = []) {
  const securitySchemes = [{ type: "noauth" }];
  return { name, title, description, securitySchemes, _meta: { securitySchemes },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: { type: "object", properties, additionalProperties: false,
      required: Object.keys(properties).filter(k => !optional.includes(k)) } };
}
const tools = [
  tool("check_quote", "Check an exact quotation",
    "Check a quotation against 1 to 8 supplied passages. Use the original one-based citation. Only send authorized, non-sensitive text. Does not establish truth or retrieve a source.",
    { quote: passage, excerpts: { type: "array", minItems: 1, maxItems: 8, items: passage },
      citation: { type: "integer", minimum: 1, maximum: 8, description: "Original passage number, starting at 1" } }),
  tool("check_change", "Recalculate a reported change",
    "Check a reported relative percentage change or difference in percentage points. Use decimal strings without percent symbols. For points use 20 for 20%. Compare at the reported decimal precision.",
    { before: numeric, after: numeric, reported: numeric, unit: { type: "string", enum: options } }),
];

const object = x => !!x && typeof x === "object" && !Array.isArray(x);
function shape(o, keys) {
  return object(o) && Object.keys(o).length === keys.length && keys.every(k => Object.hasOwn(o,k));
}
const validText = s => typeof s === "string" && s.trim() && s.length <= 900 && [...s].length <= 450 &&
  !/[\p{Cc}\p{Cs}]/u.test(s);
function checkQuote(a) {
  if (!shape(a, ["quote","excerpts","citation"]) || !validText(a.quote) || !Array.isArray(a.excerpts)
      || !a.excerpts.length || a.excerpts.length > 8 || !a.excerpts.every(validText)
      || !Number.isInteger(a.citation) || a.citation < 1 || a.citation > a.excerpts.length) {
    throw new Error("Supply one quote, 1–8 passages of at most 450 characters each and a valid citation number.");
  }
  const positions = a.excerpts.flatMap((s,i) => s.includes(a.quote) ? [i+1] : []);
  const found = positions.includes(a.citation);
  return { quote_status: found ? "exact" : positions.length ? "wrong_passage" : "not_verbatim",
    citation: a.citation, matching_positions: positions, hold_citation: !found,
    limit: "This checks exact wording only. Review the source, context and meaning separately." };
}

function fixed(s) {
  const [integer, fraction=""] = s.split(".");
  return BigInt(integer + fraction.padEnd(8,"0"));
}
const abs = n => n < 0n ? -n : n;
function formatted(top, bottom, digits) {
  const factor = 10n ** BigInt(digits);
  const rounded = (abs(top) * factor * 2n + bottom) / (bottom * 2n);
  const num = rounded.toString().padStart(digits+1,"0");
  const prefix = top < 0n && rounded !== 0n ? "-" : "";
  return prefix + (digits ? num.slice(0,-digits) + "." + num.slice(-digits) : num);
}
function checkChange(a) {
  if (!shape(a, ["before","after","unit","reported"]) || !options.includes(a.unit) ||
      ![a.before,a.after,a.reported].every(n => typeof n === "string" && n.length<=28 && new RegExp(numberPattern).test(n))) {
    throw new Error("Provide three decimal strings without symbols, up to 18 whole and 8 fractional digits, and choose a change unit.");
  }
  const { unit } = a;
  const start = fixed(a.before), delta = fixed(a.after) - start;
  const points = unit === "percentage_points";
  if (!points && start<=0n) {
    return { status: "undefined", expected: null, unit, reason: "A relative change needs a positive starting value here. Review the absolute change." };
  }
  const digits = (a.reported.split(".")[1] || "").length;
  const expected = formatted(points ? delta : delta*100n, points ? 100000000n : start, digits);
  return { status: fixed(expected)===fixed(a.reported) ? "match" : "revise", expected, unit,
    reason: (points ? "Subtract the starting rate from the ending rate." :
      "Divide the difference by the starting value and multiply by 100.") + " Rounded to the reported precision, ties away from zero." };
}
export function check({name, arguments: args}) {
  if (name==="check_quote") return checkQuote(args);
  if (name==="check_change") return checkChange(args);
  throw new Error("Choose check_quote or check_change.");
}
function mcp(msg) {
  const failure = (id,code,message) => [200,{jsonrpc:"2.0",id,error:{code,message}}];
  if (!object(msg) || msg.jsonrpc!=="2.0" || typeof msg.method!=="string") return failure(null,-32600,"Expected JSON-RPC 2.0.");
  const {method,id,params={}} = msg;
  if (id===undefined && method.startsWith("notifications/")) return [202];
  if (!(Number.isSafeInteger(id)||typeof id==="string")) return failure(null,-32600,"Request ID required.");
  if (!object(params)) return failure(id,-32602,"Expected an object.");
  let result;
  if (method==="initialize") {
    result = { protocolVersion:protocols.includes(params.protocolVersion)?params.protocolVersion:protocols[0],
      serverInfo:{name:"pressureml-verify-public",version:release}, capabilities:{tools:{listChanged:false}} };
  } else if (method==="ping") result={};
  else if (method==="tools/list") result={tools};
  else if (method==="tools/call") {
    if (!tools.some(t=>t.name===params.name)) return failure(id,-32602,"Unknown tool.");
    try {
      const value=check(params);
      result={isError:false,structuredContent:value,content:[{type:"text",text:JSON.stringify(value)}]};
    } catch(err) {
      result={isError:true,content:[{type:"text",text:err.message}]};
    }
  } else return failure(id,-32601,"Method unavailable.");
  return [200,{jsonrpc:"2.0",id,result}];
}

export function makeServer() {
  const pages = new Map([["/","index.html","text/html"],["/style.css","style.css","text/css"],
    ["/app.js","app.js","text/javascript"]].map(([path,file,mime])=>
      [path,[mime,readFileSync(new URL("./public/"+file,import.meta.url))]]));
  const clients = new Set(["https://chatgpt.com","https://claude.ai","https://datasds.org"]);
  let remaining=1800, reset=Date.now()+60000;
  const server=createServer({requestTimeout:15000,headersTimeout:10000,maxHeaderSize:16384},async(req,res)=>{
    res.setHeader("Cache-Control","no-store");
    res.setHeader("Content-Security-Policy","default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'none'");
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Referrer-Policy","no-referrer");
    const reply=(status,obj,mime="application/json")=>{
      res.writeHead(status,{"Content-Type":mime+"; charset=utf-8"});
      res.end(obj===undefined ? undefined : Buffer.isBuffer(obj) ? obj : JSON.stringify(obj));
    };
    const path=req.url.split("?")[0];
    if (req.method==="GET"||req.method==="HEAD") {
      if (path==="/health"||path==="/ready") return reply(200,{service:"PressureML Verify",version:release,tools:tools.map(t=>t.name)});
      if (path==="/v1/tools") return reply(200,{tools});
      if (pages.has(path)) {
        const [mime,file]=pages.get(path);
        return reply(200,file,mime);
      }
    }
    if (path!=="/mcp" && path!=="/v1/verify") return reply(404,{error:"Unknown route."});
    if (req.method!=="POST") {
      res.setHeader("Allow","POST");
      return reply(405,{error:"Use POST."});
    }
    const origin=req.headers.origin;
    if (origin && !clients.has(origin) && origin!=="https://"+req.headers.host) return reply(403,{error:"Origin denied."});
    if (req.headers.authorization) return reply(400,{error:"Use this free endpoint without credentials."});
    if (Date.now()>=reset) { reset=Date.now()+60000; remaining=1800; }
    if (--remaining<0) return reply(429,{error:"Try again in a minute."});
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase()!=="application/json") return reply(415,{error:"Use application/json."});
    const version=req.headers["mcp-protocol-version"];
    if (path==="/mcp" && version && !protocols.includes(version)) return reply(400,{error:"Unsupported MCP version."});
    const chunks=[];
    let size=0,msg;
    try {
      for await (const chunk of req) {
        size+=chunk.length;
        if (size>32768) return reply(413,{error:"Maximum 32 KiB."});
        chunks.push(chunk);
      }
      msg=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks)));
    } catch {
      return reply(400,{error:"Invalid JSON."});
    }
    if (path==="/mcp") return reply(...mcp(msg));
    if (!shape(msg,["name","arguments"])) return reply(422,{error:"Send a tool name and arguments."});
    try { return reply(200,check(msg)); } catch(err) { return reply(422,{error:err.message}); }
  });
  server.maxConnections=96;
  return server;
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  makeServer().listen(Number(process.env.PORT||8000),"0.0.0.0");
}
