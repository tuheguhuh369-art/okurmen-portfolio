import { api } from "../server/core.js";
import { Redis } from "@upstash/redis";
import {get, put, BlobPreconditionFailedError} from "@vercel/blob";

// One store per request: the ETag must belong to the snapshot the request read.
export function privateStore(reader=get, writer=put) {
  const key="jol/data-v1.json";
  let etag, revision;
  return {
    async read(){
      const current=await reader(key,{access:"private",useCache:false});
      if (!current) {revision=0;return null;}
      if (!current.blob.etag || !current.stream) throw Error("Invalid store response");
      const snapshot=await new Response(current.stream).json();
      etag=current.blob.etag;
      revision=snapshot.rev;
      return snapshot;
    },
    async save(prev,d){
      if (prev!==revision) return false;
      try {
        await writer(key,JSON.stringify(d),{
          access:"private",addRandomSuffix:false,contentType:"application/json",
          ...(etag? {ifMatch:etag,allowOverwrite:true} : {allowOverwrite:false})
        });
        return true;
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message)) return false;
        throw e;
      }
    }
  }
}
// Never put secrets or database records inside public or dist.
export default async function handler(req, res) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const redis=!!(url && token);
  if (!redis && !process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({ error: "unavailable" });
    return;
  }
  const client = redis ? new Redis({url, token, automaticDeserialization:false}) : null;
  const key = "jol:shop:v1";
  const db = !redis ? privateStore() : {
    async read() {
      const raw = await client.get(key);
      return raw ? JSON.parse(raw) : null;
    },
    async save(prev, d) {
      const script =
        "local v=redis.call('GET',KEYS[1]); if (v and cjson.decode(v).rev~=tonumber(ARGV[1])) or (not v and ARGV[1]~='0') then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";
      return (
        Number(
          await client.eval(script, [key], [String(prev), JSON.stringify(d)]),
        ) === 1
      );
    },
  };
  const request = new Request("https://jol.local/api/shop", {
    method: req.method,
    headers: req.headers,
    body:
      req.method === "POST"
        ? typeof req.body === "string"
          ? req.body
          : JSON.stringify(req.body)
        : undefined,
  });
  const response = await api(request, db, {
    adminCode: process.env.JOL_ADMIN_CODE,
  });
  response.headers.forEach((v, k) => res.setHeader(k, v));
  res.status(response.status).send(await response.text());
}
