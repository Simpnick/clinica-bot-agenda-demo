const fs=require('node:fs'),path=require('node:path');
const root=__dirname,read=name=>fs.readFileSync(path.join(root,name),'utf8');
let html=read('pagina.html');
for (const [marker,file] of [['AGENDA_MODULE','agenda.js'],['UI_MODULE','ui.js']]) {
  const code=read(file);
  if (/<\/script/i.test(code))throw new Error('Invalid inline code');
  html=html.replace('/* '+marker+' */',()=>code);
}
const target=path.join(root,'dist');
fs.mkdirSync(target,{recursive:true});
fs.writeFileSync(path.join(target,'index.html'),html);
