
const http = require('node:http');
const path = require('node:path');
const { createStore } = require('./store.js');
const { HttpError, positiveId, object, string, integer, validateResource } = require('./validate.js');

function createApp(dataDir = path.join(__dirname, 'data')) {
  const stores = Object.fromEntries(['products','customers','reviews','orders','carts'].map(name =>
    [name,createStore(path.join(dataDir,`${name}.json`))]));

  function json(res, status, value) {
    res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Access-Control-Allow-Origin':'*',
      'Access-Control-Allow-Methods':'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers':'Content-Type'});
    res.end(status === 204 ? undefined : JSON.stringify(value));
  }

  async function body(req) {
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) throw new HttpError(415,'Content-Type must be application/json');
    let raw='', bytes=0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 65536) throw new HttpError(413,'Request body too large');
      raw+=chunk.toString('utf8');
    }
    try { return object(JSON.parse(raw)); }
    catch(e) { if(e instanceof HttpError) throw e; throw new HttpError(400,'Malformed JSON'); }
  }

  const read = name => stores[name].list();
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;

  async function requireProduct(id) {
    const product=(await read('products')).find(x=>x.id===id);
    if(!product) throw new HttpError(404,`Product ${id} not found`);
    return product;
  }

  async function requireCustomer(id) {
    const customer=(await read('customers')).find(x=>x.id===id);
    if(!customer) throw new HttpError(404,`Customer ${id} not found`);
    return customer;
  }

  async function priceItems(items) {
    if(!Array.isArray(items)||items.length===0) throw new HttpError(400,'items must be a non-empty array');
    const products=await read('products');
    const seen=new Set();

    const lines=items.map(entry=>{
      object(entry);
      const productId=positiveId(entry.productId);
      const quantity=integer(entry.quantity,'quantity',1,1000);

      if(seen.has(productId)) throw new HttpError(400,'Duplicate productId');
      seen.add(productId);

      const p=products.find(x=>x.id===productId);
      if(!p) throw new HttpError(404,`Product ${productId} not found`);
      if(quantity>p.stock) throw new HttpError(409,`Not enough stock for ${p.name}`);

      return {
        productId,
        name:p.name,
        quantity,
        unitPrice:p.price,
        lineTotal:round(p.price*quantity)
      };
    });

    const subtotal=round(lines.reduce((sum,x)=>sum+x.lineTotal,0));
    const shipping=subtotal>=50?0:5;

    return {items:lines,subtotal,shipping,total:round(subtotal+shipping)};
  }

  return http.createServer(async(req,res)=>{
    try {
      if(req.method==='OPTIONS') return json(res,204,null);

      const url = new URL(req.url,'http://localhost');
      const pieces=url.pathname.split('/').filter(Boolean);

      // NEW: HOMEPAGE ENDPOINT
      if(req.method==='GET' && url.pathname==='/') {
        return json(res,200,{
          message:'Welcome to wow by uswa E-Commerce API',
          status:'running',
          storage:'Persistent JSON files',
          endpoints:[
            '/products',
            '/customers',
            '/carts',
            '/orders',
            '/reviews',
            '/health'
          ]
        });
      }

      // HEALTH ENDPOINT
      if(req.method==='GET' && url.pathname==='/health') {
        return json(res,200,{status:'ok',persistent:true});
      }

      if(pieces.length===0 || pieces.length>2) {
        throw new HttpError(404,'Route not found');
      }

      const [resource,idText] = pieces;

      if(!Object.hasOwn(stores,resource)) {
        throw new HttpError(404,'Route not found');
      }

      const id=idText===undefined?null:positiveId(idText);

      // GET ALL / GET ONE
      if(req.method==='GET') {
        const items=await read(resource);

        if(id===null) return json(res,200,items);

        const found=items.find(x=>x.id===id);
        if(!found) throw new HttpError(404,'Record not found');

        return json(res,200,found);
      }

      // CART CREATE OR UPDATE
      if(resource==='carts' && req.method==='POST' && id===null) {
        const input=await body(req);

        if(Object.keys(input).some(k=>!['customerId','items'].includes(k))) {
          throw new HttpError(400,'Only customerId and items are accepted');
        }

        const customerId=positiveId(input.customerId);
        await requireCustomer(customerId);

        const priced=await priceItems(input.items);

        const cart=await stores.carts.edit(carts=>{
          let found=carts.find(x=>x.customerId===customerId);

          if(found) {
            Object.assign(found,{
              items:priced.items,
              subtotal:priced.subtotal,
              shipping:priced.shipping,
              total:priced.total
            });
          } else {
            found={
              id:carts.reduce((m,x)=>Math.max(m,x.id),0)+1,
              customerId,
              ...priced
            };
            carts.push(found);
          }

          return {changed:true,value:found};
        });

        return json(res,200,cart);
      }

      // PLACE AN ORDER
      if(resource==='orders' && req.method==='POST' && id===null) {
        const input=await body(req);

        if(Object.keys(input).some(k=>!['customerId','items','address'].includes(k))) {
          throw new HttpError(400,'Only customerId, items and address are accepted');
        }

        const customerId=positiveId(input.customerId);
        await requireCustomer(customerId);

        const address=string(input.address,'address',500);
        const priced=await priceItems(input.items);

        await stores.products.edit(products=>{
          for(const line of priced.items) {
            const product=products.find(p=>p.id===line.productId);

            if(!product || product.stock<line.quantity) {
              throw new HttpError(409,'Stock changed; try again');
            }
          }

          for(const line of priced.items) {
            products.find(p=>p.id===line.productId).stock-=line.quantity;
          }

          return {changed:true,value:null};
        });

        const order=await stores.orders.edit(orders=>{
          const value={
            id:orders.reduce((m,x)=>Math.max(m,x.id),0)+1,
            customerId,
            address,
            ...priced,
            status:'PLACED',
            createdAt:new Date().toISOString()
          };

          orders.push(value);
          return {changed:true,value};
        });

        return json(res,201,order);
      }

      // CREATE PRODUCTS, CUSTOMERS, REVIEWS
      if(['products','customers','reviews'].includes(resource) &&
         req.method==='POST' && id===null) {

        const record=validateResource(resource,await body(req));

        if(resource==='reviews') {
          await requireProduct(record.productId);
        }

        if(resource==='customers' &&
           (await read(resource)).some(x=>x.email===record.email)) {
          throw new HttpError(409,'Email already exists');
        }

        const created=await stores[resource].edit(items=>{
          if(resource==='customers' &&
             items.some(x=>x.email===record.email)) {
            throw new HttpError(409,'Email already exists');
          }

          const value={
            id:items.reduce((m,x)=>Math.max(m,x.id),0)+1,
            ...record
          };

          items.push(value);
          return {changed:true,value};
        });

        return json(res,201,created);
      }

      // UPDATE PRODUCTS, CUSTOMERS, REVIEWS
      if(['products','customers','reviews'].includes(resource) &&
         ['PUT','PATCH'].includes(req.method) && id!==null) {

        const input=await body(req);

        const saved=await stores[resource].edit(items=>{
          const idx=items.findIndex(x=>x.id===id);

          if(idx<0) throw new HttpError(404,'Record not found');

          const fields=validateResource(
            resource,input,items[idx],req.method==='PATCH'
          );

          if(resource==='customers' &&
             items.some(x=>x.id!==id&&x.email===fields.email)) {
            throw new HttpError(409,'Email already exists');
          }

          items[idx]={id,...fields};
          return {changed:true,value:items[idx]};
        });

        if(resource==='reviews') {
          await requireProduct(saved.productId);
        }

        return json(res,200,saved);
      }

      // DELETE RECORD
      if(req.method==='DELETE' && id!==null &&
         ['products','customers','reviews','carts'].includes(resource)) {

        if(resource==='products' &&
           (await read('orders')).some(o=>o.items.some(x=>x.productId===id))) {
          throw new HttpError(409,'Cannot delete a product with past orders');
        }

        if(resource==='customers' &&
           (await read('orders')).some(o=>o.customerId===id)) {
          throw new HttpError(409,'Cannot delete a customer with past orders');
        }

        await stores[resource].edit(items=>{
          const idx=items.findIndex(x=>x.id===id);

          if(idx<0) throw new HttpError(404,'Record not found');

          items.splice(idx,1);
          return {changed:true,value:null};
        });

        return json(res,204,null);
      }

      throw new HttpError(405,'Method not allowed');

    } catch(error) {
      if(res.headersSent) {
        res.destroy();
        return;
      }

      if(!(error instanceof HttpError)) {
        console.error('[unexpected]',error);
      }

      return json(
        res,
        error instanceof HttpError ? error.status : 500,
        {
          error:error instanceof HttpError
            ? error.message
            : 'Internal server error'
        }
      );
    }
  });
}

module.exports={createApp};
