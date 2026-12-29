import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
// One anonymous record per learner and course, complete history from first attempt.
export function measure(rows,cutoff){
 if(!Number.isSafeInteger(cutoff))throw Error('Expected UTC cutoff in milliseconds');
 const day=86400000;
 const ratio=(yes,total)=>({yes,total,share:total?yes/total:null});
 for(const r of rows){
 if(!Number.isSafeInteger(r.first)||r.first<=0||r.first>cutoff||!Array.isArray(r.reviews)||r.reviews.some(x=>!Number.isSafeInteger(x.at)||x.at<r.first||!['solo','help'].includes(x.rating)))throw Error('Invalid cohort');
 }
 function retention(n){
 const mature=rows.filter(r=>cutoff-r.first>=(n+1)*day);
 return ratio(mature.filter(r=>r.reviews.some(x=>Math.floor((x.at-r.first)/day)===n)).length,mature.length);
 }
 const attempts=rows.flatMap(r=>r.reviews.filter(x=>x.at<=cutoff));
 return {D1:retention(1),D7:retention(7),selfReportedIndependent:ratio(attempts.filter(x=>x.rating==='solo').length,attempts.length)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(measure(JSON.parse(readFileSync(process.argv[2],'utf8')),Number(process.argv[3])));
