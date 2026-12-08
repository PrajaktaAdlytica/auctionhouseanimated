import assert from "node:assert/strict";
import test from "node:test";
import {existsSync} from "node:fs";
import {pages,nav,photo} from "../lib/content";
import {validate} from "../lib/validation";
import {upcoming} from "../lib/auctions";
import {POST} from "../app/api/contact/route";

test("all provided links and media are available",()=>{
  const routes=new Set(pages.map(p=>p.route));
  assert.equal(routes.size,10);
  for(const item of nav) assert.ok(routes.has(item.href));
  for(const page of pages) {
    for(const link of Object.values(page.cta_routes)) {
      if(link.startsWith("/")) assert.ok(routes.has(link.split("?")[0]));
    }
    for(const id of page.asset_ids) {
      const image=photo(id);
      assert.ok(image.alt);
      for(const src of image.srcSet.split(", ")) assert.ok(existsSync("public"+src.split(" ")[0]));
    }
  }
});

const data={name:"",phone:"",email:"test@example.com",topic:"aukcje",message:"Pytanie do domu aukcyjnego",hp:""};
test("filter invalid contact and auction data",()=>{
  assert.deepEqual(validate(data),{});
  for(const invalid of [{message:"abc"},{topic:"__proto__"},{hp:"spam"},{email:"a@b.c\nBcc: spam"},{message:"x".repeat(3001)}]) {
    assert.ok(Object.keys(validate({...data,...invalid})).length);
  }
  const draft={status:"draft"};
  const sale={status:"published",title:"Test",startsAt:"2030-12-02T13:00:00+01:00",description:"Test",venue:"Warszawa",alt:"Test",image:"/images/test.webp",terms:"/warunki-aukcji",topic:"aukcje"};
  assert.equal(upcoming([sale,draft],Date.parse("2030-12-02T11:59:00Z")).length,1);
  assert.equal(upcoming([sale,draft],Date.parse("2030-12-02T12:00:00Z")).length,0);
});
test("preview endpoint rejects bad requests and fails closed without delivery", async()=>{
  function send(body:string, origin="https://test.local") {
    return POST(new Request("https://test.local/api/contact",{method:"POST",headers:{"Content-Type":"application/json",origin},body}));
  }
  assert.equal((await send("x".repeat(17000))).status,413);
  assert.equal((await send("bad")).status,400);
  assert.equal((await send(JSON.stringify(data),"https://external.local")).status,403);
  assert.equal((await send(JSON.stringify({...data,topic:"bad"}))).status,400);
  assert.equal((await send(JSON.stringify(data))).status,503);
});
