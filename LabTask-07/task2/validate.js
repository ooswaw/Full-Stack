class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function positiveId(text) {
  if (!/^[1-9]\d*$/.test(String(text)) || !Number.isSafeInteger(Number(text))) {
    throw new HttpError(400, 'ID must be a positive safe integer');
  }
  return Number(text);
}
function object(value) {
  if (!value || Array.isArray(value) || typeof value !== 'object') throw new HttpError(400, 'JSON object required');
  return value;
}
function string(value, name, max = 250) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw new HttpError(400, `${name} must be a non-empty string (max ${max})`);
  return value.trim();
}
function number(value, name, min = 0, max = 10000000) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new HttpError(400, `${name} must be a number between ${min} and ${max}`);
  return value;
}
function integer(value, name, min = 0, max = 1000000) {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new HttpError(400, `${name} must be an integer between ${min} and ${max}`);
  return value;
}
function allowed(data, fields) {
  for (const key of Object.keys(data)) if (!fields.includes(key)) throw new HttpError(400, `Unexpected field: ${key}`);
}
const specs = {
  products: {fields:['name','desc','price','tag','stock','imageUrl'], required:['name','desc','price'], validate(d) {
    const out={name:string(d.name,'name'),desc:string(d.desc,'desc',1000),price:number(d.price,'price',0),stock:integer(d.stock??0,'stock')};
    if(d.tag!==undefined) out.tag=string(d.tag,'tag',50);
    if(d.imageUrl!==undefined) out.imageUrl=string(d.imageUrl,'imageUrl',2000);
    return out;
  }},
  customers: {fields:['name','email'], required:['name','email'],validate(d) {
    const name=string(d.name,'name'); const email=string(d.email,'email',254).toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400,'Invalid email');
    return {name,email};
  }},
  reviews: {fields:['productId','customerName','rating','text'],required:['productId','customerName','rating','text'],validate(d) {
    return {productId:positiveId(d.productId),customerName:string(d.customerName,'customerName'),rating:integer(d.rating,'rating',1,5),text:string(d.text,'text',2000)};
  }}
};
function validateResource(resource, payload, previous=null, partial=false) {
  const spec=specs[resource]; const data=object(payload);
  allowed(data,spec.fields);
  if(partial && Object.keys(data).length===0) throw new HttpError(400,'At least one field required');
  if(!partial && previous===null && spec.required.some(k=>data[k]===undefined)) throw new HttpError(400,`Required fields: ${spec.required.join(', ')}`);
  // Build a complete validated record; do not allow clients to supply IDs.
  return spec.validate({...previous,...data});
}
module.exports={HttpError,positiveId,object,string,number,integer,validateResource};
