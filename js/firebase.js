// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDN9HeKmCKE20G5cB8CDVfvmZnSicHLTq8",
  authDomain: "catering-reservation-sys-ce0d2.firebaseapp.com",
  projectId: "catering-reservation-sys-ce0d2",
  storageBucket: "catering-reservation-sys-ce0d2.firebasestorage.app",
  messagingSenderId: "652032100114",
  appId: "1:652032100114:web:5abbae895a75bab64b95cb"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Auth
const auth = firebase.auth();

// Initialize Firestore
const db = firebase.firestore();

// Initialize Storage
const storage = firebase.storage();

