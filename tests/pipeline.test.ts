import { test } from "node:test";
import assert from "node:assert/strict";
import { clientProfiles, column } from "@/lib/pipeline";
import { editSchema } from "@/lib/leads";
import type { Lead } from "@/lib/leadTypes";
import { randomUUID } from "node:crypto";
import sitemap from "@/app/sitemap";
import { brandSchema, site } from "@/lib/seo";

const row:Lead = {
  id:randomUUID(), revision:randomUUID(), name:"Test Client", phone:"+919000000000",
  created:new Date().toISOString(), preferred:"Morning", source:"Home", interest:"Motor",
  notes:"First call", followup:"", stage:"Converted",
};
test("Won profiles group matching enquiries and exclude unrelated contacts",()=>{
  const second:Lead = {...row,id:randomUUID(),interest:"Health",name:"TEST  CLIENT"};
  const active:Lead = {...row,id:randomUUID(),stage:"Qualified"};
  const other:Lead = {...active,id:randomUUID(),name:"Other Client"};
  const profiles = clientProfiles([active,other,row,second],[]);
  assert.equal(profiles.length,1);
  assert.deepEqual(profiles[0].leads,[active,row,second]);
  assert.deepEqual(clientProfiles([active,other],[]),[]);
  assert.equal(column("Follow-up"),"Contacted");
});
test("Open stages support reminders and wins clear them",()=>{
  const edit = {id:row.id,revision:row.revision,action:"update",notes:"",followup:"2027-04-10"};
  for(const stage of ["New","Contacted","Qualified","Quoted"]) {
    assert.ok(editSchema.safeParse({...edit,stage}).success);
  }
  assert.ok(!editSchema.safeParse({...edit,stage:"Converted"}).success);
  assert.ok(editSchema.safeParse({...edit,stage:"Converted",followup:""}).success);
});
test("Sitemap and brand schema use the same domain and exclude private URLs",()=>{
  const urls=sitemap().map(r=>r.url);
  assert.equal(new Set(urls).size,15);
  assert.ok(urls.includes(site+"/services/motor"));
  assert.ok(!urls.some(url=>/\/(admin|pay|api)\b/.test(url)));
  assert.equal(JSON.parse(brandSchema())["@graph"][0].url,site+"/");
});
