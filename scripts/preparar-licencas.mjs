import fs from 'node:fs';
import { PDFDocument, StandardFonts, PDFName, pushGraphicsState, popGraphicsState, drawObject, translate } from 'pdf-lib';
import { livrosPdf } from '../server/livros-catalogo.ts';
import { createHash } from 'node:crypto';
const dir=process.argv[2];
const itens=[];
for(const {id,bytes} of livrosPdf){
 const src=fs.readFileSync(dir+'/'+id+'.pdf');
 if(src.length!==bytes) throw Error(id);
 const doc=await PDFDocument.load(src,{updateMetadata:false});
 const font=await doc.embedFont(StandardFonts.Helvetica);
 const texto=id==='br'?'Licensed for personal use - Linvuu - ID ':'Exemplar licenciado para uso pessoal - Linvuu - ID ';
 const marker='LINVUU0000000000';
 const largura=font.widthOfTextAtSize(texto+'W'.repeat(16),7);
 const ctx=doc.context;
 const form=ctx.register(ctx.stream('BT /F 7 Tf 0.25 0.36 0.31 rg 0 2 Td ('+texto+marker+') Tj ET',{Type:'XObject',Subtype:'Form',BBox:[0,0,largura,12],Resources:{Font:{F:font.ref}}}));
 for(const pg of doc.getPages()){
  const box=pg.getCropBox();
  if(box.width<largura||pg.getRotation().angle)throw Error(id);
  const name=pg.node.newXObject('Licenca',form);
  pg.pushOperators(pushGraphicsState(),translate(box.x+(box.width-largura)/2,box.y+10),drawObject(name),popGraphicsState());
 }
 const buf=Buffer.from(await doc.save({useObjectStreams:false}));
 const offset=buf.indexOf(marker);
 if(offset<0||offset!==buf.lastIndexOf(marker))throw Error(id);
 const hash=createHash('sha256').update(buf).digest('hex').slice(0,16);
 fs.writeFileSync(dir+'/'+id+'-base.pdf',buf);
 itens.push({id,key:'licencas/'+id+'-'+hash+'.pdf',bytes:buf.length,offset});
 console.log(id,doc.getPageCount(),offset);
}
fs.writeFileSync('server/licencas-pdf.json',JSON.stringify(itens,null,2)+'\n');
