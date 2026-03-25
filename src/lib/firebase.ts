import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, set, push, remove, onValue } from 'firebase/database';

const firebaseConfig = {
  databaseURL: "https://dinnerbox-b90cc-default-rtdb.asia-southeast1.firebasedatabase.app/",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db, ref, get, set, push, remove, onValue };
