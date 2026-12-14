// Local rehearsal only. No settings written to disk. Run on each PC.
import http from "node:http";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
const input = createInterface({input:process.stdin,output:process.stdout});
const url = (await input.question("検証用 Project URL > ")).trim().replace(/\/$/,"");
if(!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)||url.includes("oefjioqtxocyhjyfxmwl")) throw Error("検証専用URLを確認してください");
const key=(await input.question("検証用 Publishable key (sb_publishable_...) > ")).trim();
input.close();
if(!/^sb_publishable_[\w-]+$/.test(key)) throw Error("Publishable key のみ使用できます");
const bridge="/ui3/assets/index-CGcTZU8Z.js";
const read=p=>readFileSync(new URL(".."+p,import.meta.url));
const js=read(bridge).toString().replace(/https:\/\/oefjioqtxocyhjyfxmwl\.supabase\.co`,`eyJ[\w.-]+/,url+"`,`"+key);
if(!js.includes(key)||js.includes("oefjioq")) throw Error("接続先を置換できません");
const host="127.0.0.1";
http.createServer((req,res)=>{
  const p=req.url.split("?")[0];
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Content-Security-Policy", "connect-src 'self' "+url+" "+url.replace("https:","wss:")+"; frame-ancestors 'none'");
  try {
    if(req.headers.host!==host+":5175" || req.method!=="GET" || p.includes("..")) throw Error();
    if(p==="/"||p==="/admin/") {
      res.setHeader("Content-Type","text/html;charset=utf-8");
      return res.end(`<!doctype html><meta charset=utf-8><title>検証専用</title><h2>検証用の研究者ログイン</h2><p>${url}</p>
      <form><input type=email placeholder="検証用メール" required><input type=password placeholder="検証用パスワード" required><button>ログイン</button></form><p id=notice></p>
      <script type=module>import {db} from "${bridge}?v=bridge4";
      document.forms[0].onsubmit=async e=>{e.preventDefault();const f=e.target;
      const {error}=await db.auth.signInWithPassword({email:f[0].value,password:f[1].value});
      f.reset();if(error)document.querySelector('#notice').textContent='ログインできませんでした';else location.replace('/study5/?admin')};</script>`);
    }
    const file=p==="/study5/"?p+"index.html":p;
    if(!/^\/(study5\/[\w.-]+\.(html|js|css)|study\/forms.js|ui[123]\/assets\/[\w.-]+\.(css|webp|png|svg)|ui3\/quick.css)$/.test(file)&&file!==bridge) throw Error();
    res.setHeader("Content-Type",({html:"text/html;charset=utf-8",js:"text/javascript",css:"text/css",webp:"image/webp",png:"image/png",svg:"image/svg+xml"})[file.split(".").pop()]);
    res.end(file===bridge?js:read(file));
  } catch {res.writeHead(404);res.end();}
}).listen(5175,host,()=>console.log("研究者専用 http://127.0.0.1:5175/  参加者は発行された専用リンクを使用してください。"));
