const path=require('node:path');
const fs=require('node:fs/promises');
const file=path.join(__dirname,'data','products.json');
const products=[
  {id:1,name:'Jelly Candle',desc:'Cold brew coffee with jelly cubes',price:18,tag:'Bestseller',stock:30},
  {id:2,name:'Strawberry Matcha',desc:'Layered strawberry and matcha latte',price:16,tag:'New',stock:30},
  {id:3,name:'Simple Matcha',desc:'Iced matcha latte, fresh and green',price:15,stock:30},
  {id:4,name:'Heart Shaped',desc:'Travel tin with a lid, perfect gift',price:12,tag:'Gift pick',stock:30},
  {id:5,name:'Cinnamon Roll',desc:'Warm bakery scent with frosting top',price:20,tag:'Cozy',stock:30},
  {id:6,name:'Rose Teddy Bear',desc:'Sculpted rose bear holding a heart',price:14,stock:30}
];
async function main(){
  await fs.mkdir(path.dirname(file),{recursive:true});
  try{await fs.writeFile(file,JSON.stringify(products,null,2),{flag:'wx'});console.log('Seeded 6 candle products');}
  catch(e){if(e.code==='EEXIST') console.log('Products already exist; not overwritten'); else throw e;}
}
main().catch(console.error);
