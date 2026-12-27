import {measure} from './global04-report.mjs';
import assert from 'node:assert/strict';
const events=['page_viewed','guide_attempt','guide_attempt','lesson_started','lesson_started','lesson_started'].map((event,i)=>({event,distinct_id:'test',timestamp:new Date(i*1000).toISOString(),properties:{platform:'web',environment:'production',domain:'linvuu.com',page:i<3?'home':'lesson',study_language:i===3?'ru':'de',lesson:1}}));
const result=measure([...events,{...events[0],distinct_id:'other'},{...events[0],timestamp:new Date(1800000).toISOString()}].reverse());
assert.deepEqual([result.visits,result.attempts,result.lessons,result.medianSeconds],[3,1,1,1]);
assert.equal(measure([]).attemptRate,null);
