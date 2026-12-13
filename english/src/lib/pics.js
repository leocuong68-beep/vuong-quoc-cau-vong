// Tranh 3D từ app Rainbow cho các từ có sẵn; từ khác dùng emoji trong vo-tieng-anh.json.
import { picOf } from './phonics.js';
const IMG = {
  sun: 'sun', dog: 'puppy', puppy: 'puppy', cat: 'kitten', kitten: 'kitten', hat: 'hat', cup: 'cup', apple: 'apple',
  bee: 'bee', boat: 'boat', book: 'book', cake: 'cake', egg: 'egg', ball: 'ball', bed: 'bed', moon: 'moon', pot: 'pot',
  lamp: 'lamp', whale: 'whale', spoon: 'spoon', bowl: 'bowl', plate: 'plate', brush: 'brush', soap: 'soap', teddy: 'teddy',
  basket: 'basket', can: 'can', table: 'table', banana: 'banana', carrot: 'carrot', corn: 'corn', grapes: 'grapes',
  orange: 'orange', pear: 'pear', strawberry: 'strawberry', tomato: 'tomato', watermelon: 'watermelon', flower: 'flower', crown: 'crown',
};
export const imgOf = (word) => (IMG[word] ? 'img/thing/' + IMG[word] + '.webp' : null);
const byEmoji = {};
export const indexEmoji = (words) => words.forEach((w) => picOf(w) && imgOf(w) && !byEmoji[picOf(w)] && (byEmoji[picOf(w)] = imgOf(w)));
export const imgOfEmoji = (e) => byEmoji[e] || null;
