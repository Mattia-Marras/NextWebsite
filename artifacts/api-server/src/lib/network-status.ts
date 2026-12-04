import { createConnection } from "node:net";
import { resolveSrv } from "node:dns/promises";
import { Router } from "express";

// Fixed public host: no caller-supplied address or port (no arbitrary proxy/SSRF).
const HOST = "play.nextfootball.net";
const TTL = 60_000;
type Status = { online: number | null; checkedAt: string };
let cached: Status | undefined;
let cachedAt = 0;
let pending: Promise<Status> | undefined;

function varint(value: number): Buffer {
  const bytes: number[] = [];
  do { let byte = value & 127; value >>>= 7; if (value) byte |= 128; bytes.push(byte); } while (value);
  return Buffer.from(bytes);
}
function readVarint(data: Buffer, offset = 0): {value:number; next:number} | undefined {
  let value = 0;
  for (let i=0; i<5; i++) {
    if (offset+i >= data.length) return undefined;
    const byte = data[offset+i]!;
    value += (byte & 127) * 2 ** (i*7);
    if (!(byte & 128)) return {value,next:offset+i+1};
  }
  throw new Error("Invalid VarInt");
}
function packet(payload:Buffer) { return Buffer.concat([varint(payload.length),payload]); }
async function address() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const records = await Promise.race([resolveSrv(`_minecraft._tcp.${HOST}`),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error("DNS timeout")),1000);})]);
    const target = records.sort((a,b)=>a.priority-b.priority)[0];
    if (target?.name && target.port > 0 && target.port <= 65535) return {host:target.name,port:target.port};
  } catch { /* No SRV or DNS timeout: try the standard port. */ }
  finally { if(timer) clearTimeout(timer); }
  return {host:HOST,port:25565};
}
async function ping(): Promise<number> {
  const target=await address();
  return new Promise<number>((resolve,reject)=>{
    const socket=createConnection(target);
    let buffer=Buffer.alloc(0);
    let complete=false;
    const timer=setTimeout(()=>finish(new Error("Minecraft status timeout")),3000);
    function finish(error?:Error, online?:number) {
      if(complete) return; complete=true; clearTimeout(timer); socket.destroy();
      if(error || online===undefined) reject(error ?? new Error("Missing player count")); else resolve(online);
    }
    socket.on("connect",()=>{
      const host=Buffer.from(HOST,"utf8"),port=Buffer.alloc(2);port.writeUInt16BE(target.port);
      // Java status handshake; -1 protocol requests status independently of game version.
      socket.write(Buffer.concat([packet(Buffer.concat([varint(0),varint(-1),varint(host.length),host,port,varint(1)])),packet(varint(0))]));
    });
    socket.on("data",chunk=>{
      try {
        // Minecraft status uses binary packets; narrow the Node socket data type.
        if (typeof chunk === "string") throw new Error("Unexpected text status response");
        if(buffer.length+chunk.length>131072) throw new Error("Oversized status response");
        buffer=Buffer.concat([buffer,chunk]);
        const length=readVarint(buffer); if(!length) return;
        if(length.value>131072) throw new Error("Oversized status packet");
        if(buffer.length-length.next<length.value) return;
        const payload=buffer.subarray(length.next,length.next+length.value);
        const id=readVarint(payload); if(!id || id.value!==0) throw new Error("Invalid status packet");
        const size=readVarint(payload,id.next); if(!size || size.value>payload.length-size.next) throw new Error("Invalid JSON length");
        const data=JSON.parse(payload.subarray(size.next,size.next+size.value).toString("utf8"));
        const online=data?.players?.online;
        if(!Number.isSafeInteger(online)||online<0) throw new Error("Invalid player count");
        finish(undefined,online);
      } catch(error) { finish(error instanceof Error?error:new Error("Status unavailable")); }
    });
    socket.on("error",finish); socket.on("end",()=>finish(new Error("Connection ended")));
  });
}
async function getStatus():Promise<Status> {
  if(cached && Date.now()-cachedAt<TTL) return cached;
  if(!pending) pending=(async()=>{
    let online:number|null=null;
    try { online=await ping(); } catch { /* Unknown is never presented as zero or offline. */ }
    cached={online,checkedAt:new Date().toISOString()}; cachedAt=Date.now(); return cached;
  })().finally(()=>{pending=undefined;});
  return pending;
}
export const networkStatusRouter=Router();
networkStatusRouter.get("/public-network-status",async (_req,res)=>{
  const status=await getStatus();res.set("Cache-Control","public, max-age=30").json(status);
});
