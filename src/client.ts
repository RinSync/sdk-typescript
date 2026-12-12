import {parseEvent,validateOrigin,type EventEnvelope} from "./event.js";
export interface QueuedEvent { origin:string; id:string; envelope:EventEnvelope }
export interface SendMessage {installation_id:string;community_id:string;channel_id:string;epoch:number;request_id:string;body:string}
export type SendReceipt={status:"created";message_id:string}|{status:"queued";event_id:string};
export class BotClient {
 constructor(private readonly origin:string,private readonly token:string){
  if(!validateOrigin(origin)||!/^rsbot_[A-Za-z0-9_-]{43}$/.test(token))throw new Error("Invalid bot configuration");
 }
 private async request(path:string,body?:unknown):Promise<Response>{
  const headers=new Headers({Authorization:"Bearer "+this.token,Accept:"application/json"});
  if(body!==undefined)headers.set("Content-Type","application/json");
  const r=await fetch(this.origin+"/api/v1/bot/"+path,{method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:JSON.stringify(body),redirect:"error",cache:"no-store",credentials:"omit",signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw new Error("Bot API HTTP "+r.status);
  return r;
 }
 async events(limit=20):Promise<QueuedEvent[]>{
  if(!Number.isInteger(limit)||limit<1||limit>50)throw new Error("Invalid limit");
  const data:unknown=await (await this.request("events?limit="+limit)).json();
  if(!Array.isArray(data)||data.length>limit)throw new Error("Invalid event list");
  return data.map(item=>{
   const envelope=parseEvent(item.envelope);
   if(item.origin!==envelope.origin||item.id!==envelope.id||envelope.audience!==this.origin)throw new Error("Event identity mismatch");
   return {origin:envelope.origin,id:envelope.id,envelope};
  });
 }
 async ack(event:Pick<QueuedEvent,"origin"|"id">):Promise<void>{
  const r=await this.request("events/ack",{origin:event.origin,id:event.id});
  if(r.status!==204)throw new Error("Invalid acknowledgement");
 }
 async send(action:SendMessage):Promise<SendReceipt>{
  const r=await this.request("messages",action);
  const value=await r.json();
  if(r.status===201&&value.status==="created"&&typeof value.message_id==="string")return value;
  if(r.status===202&&value.status==="queued"&&typeof value.event_id==="string")return value;
  throw new Error("Invalid send receipt");
 }
}
