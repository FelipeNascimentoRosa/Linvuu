import {workshops} from './travelWorkshops';
export const daily=['Visiting family','A remote meeting','Rescheduling an appointment','Renting a home','A study deadline'];
// First five stops, then the five everyday scenarios. Stops 6–10 retain their original workshops.
const lessons:Record<string,number[]>={
 br:[34,34,34,33,11,7,35,9,37,4],
 es:[34,34,34,33,34,7,35,9,37,4],
 fr:[27,27,27,26,27,6,28,7,30,34],
 de:[19,19,19,43,19,5,16,6,17,37],
 ru:[38,38,38,34,38,6,35,17,36,13]
};
export function relatedLesson(id:string,i:number){
 return i>=5&&i<10?workshops[id][i-5][0]:lessons[id][i<5?i:i-5];
}
export const corrections=[
 'You work at the gate. A passenger heard gate 5. Correct it to 15.',
 'You are checking a booking. Correct the length of stay from two weeks to two days.',
 'You are at reception. A colleague booked two beds. Explain that the guests need two rooms.',
 'You are helping a customer. A colleague writes the price. Ask for the instructions instead.',
 'You are helping a passenger. Correct the stop from the first to the second.',
 'You are taking an order. The kitchen heard “no salt”. The guest asked for no onions.',
 'You are giving directions. The visitor turns left. Send them right instead.',
 'You are helping a shopper choose a shirt. Point out the green one instead of the blue one.',
 'You are at the returns desk. Correct the request from an exchange to a refund.',
 'You are taking a report. The item was left on the bus, not on the train.',
 'You are hosting. Your guest wrote down Sunday. Tell them dinner is on Saturday.',
 'You are troubleshooting the call. Your colleague checks the camera. Point to the microphone instead.',
 'You are booking a visit. Correct the time from two to three.',
 'You are showing the apartment. Clarify that the question was about heating, not electricity.',
 'You are teaching the class. Ask for the draft instead of the final version.'
];
export const twists=[
 'The gate changes again. Send a traveller to gate 8 instead of 18.',
 'Your stay is now three days instead of five. Correct the officer politely.',
 'A guest wants one room with two beds. Explain it to your colleague.',
 'The customer wants the price in writing this time. Make the new request clear.',
 'The visitor needs the third stop instead of the next one.',
 'Ask the kitchen to leave out salt this time, but keep the onions.',
 'Someone turned right too soon. Ask them to go straight ahead.',
 'Your friend wants the blue shirt in a larger size. Ask for both changes.',
 'The shopper now wants an exchange. Explain that the zipper is broken.',
 'The report says wallet. Correct it to keys and name the train.',
 'Change dinner to Sunday and ask your guest to bring fruit.',
 'The microphone works now. Tell the other person that the camera is off.',
 'Keep Friday and suggest a different time. Say both the day and time.',
 'Ask whether electricity is included. If it costs extra, ask how much.',
 'Offer to email the final version tomorrow instead of sending a draft today.'
];
