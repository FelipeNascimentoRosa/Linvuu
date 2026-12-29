import {build} from 'esbuild';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import {createRoot} from 'react-dom/client';
import {FirstReply} from './src/components/aula/FirstReply';
const root=createRoot(document.body);
window.login=uid=>root.render(<FirstReply key={String(uid)} id="ru" uid={uid} rate={1}/>);
`},plugins:[{name:'isolated',setup(b){b.onResolve({filter:/lib\/AuthContext$/},()=>({path:"auth",namespace:"fake"}));b.onLoad({filter:/.*/,namespace:"fake"},()=>({contents:"export const useAuth=()=>({usuario:null,carregando:false})"}));b.onResolve({filter:/lib\/analytics$/},()=>({path:'analytics',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const analytics={capture(){}}'}))}}],write:false,bundle:true,jsx:'automatic',loader:{'.css':'empty'},outdir:'out'});
const b=await chromium.launch();
try{
const p=await b.newPage();p.setDefaultTimeout(3000);
await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));
await p.goto('https://localhost/');
await p.addScriptTag({content:outputFiles.find(f=>f.path.endsWith('.js')).text});
for(const [uid,n] of [[null,1],['A',1],['B',1],['A',3],[null,2]]){
 await p.evaluate(u=>window.login(u),uid);
 await p.getByText(new RegExp(n+' of 3')).waitFor();
 assert.equal(await p.locator('input').inputValue(),'');
 if(n===1&&uid!=='B'){
 await p.getByText(/Change the situation/).click();
 if(uid)await p.getByText(/Try a new context/).click();
 }
 await p.locator('input').fill('private');
 await p.getByText('Show examples').click();
 assert.ok(!await p.evaluate(()=>JSON.stringify(sessionStorage).includes('private')));
}
console.log('Account switch OK');
}finally{await b.close()}
