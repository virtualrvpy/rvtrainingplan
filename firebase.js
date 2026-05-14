import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, onValue, get } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDzb18JhhO-HVfmjUyV0A2Zqgfhe6W7B_Y",
  authDomain: "rv-training-plan.firebaseapp.com",
  databaseURL: "https://rv-training-plan-default-rtdb.firebaseio.com",
  projectId: "rv-training-plan",
  storageBucket: "rv-training-plan.firebasestorage.app",
  messagingSenderId: "105619892497",
  appId: "1:105619892497:web:50249428cd007361d044b0",
  measurementId: "G-CLGSR1P1QH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db, ref, set, onValue, get };
