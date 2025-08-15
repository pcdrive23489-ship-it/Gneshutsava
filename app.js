
// app.js — Vanilla JS single-page app using Firebase modular SDK (loaded via CDN imports)
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup, RecaptchaVerifier, signInWithPhoneNumber } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const firebaseConfig = {"apiKey": "AIzaSyCAshh9UE7Ce9KoAaV_dZktM7Ku7aatOMM", "authDomain": "utsavconnect.firebaseapp.com", "projectId": "utsavconnect", "storageBucket": "utsavconnect.firebasestorage.app", "messagingSenderId": "892064207607", "appId": "1:892064207607:web:f399d8c9a8f9d5bbdef9f2"};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

document.getElementById('authMsg').textContent = 'Firebase initialized';

// UI elements
const emailInput = document.getElementById('email');
const passInput = document.getElementById('password');
const signupBtn = document.getElementById('signup');
const signinBtn = document.getElementById('signin');
const googleBtn = document.getElementById('googleSignIn');
const phoneBtn = document.getElementById('phoneBtn');
const phoneSection = document.getElementById('phoneSection');
const phoneNumberInput = document.getElementById('phoneNumber');
const sendCodeBtn = document.getElementById('sendCode');
const verificationInput = document.getElementById('verificationCode');
const verifyCodeBtn = document.getElementById('verifyCode');
const authMsg = document.getElementById('authMsg');
const profileInfo = document.getElementById('profileInfo');
const signoutBtn = document.getElementById('signout');
const msgInput = document.getElementById('msgInput');
const sendMsgBtn = document.getElementById('sendMsg');
const messagesDiv = document.getElementById('messages');

// Email/password
signupBtn.addEventListener('click', async ()=>{
  try{
    const email = emailInput.value.trim();
    const pass = passInput.value;
    await createUserWithEmailAndPassword(auth, email, pass);
    authMsg.textContent = 'Signed up!';
  }catch(e){ authMsg.textContent = 'Sign up error: '+e.message; }
});

signinBtn.addEventListener('click', async ()=>{
  try{
    const email = emailInput.value.trim();
    const pass = passInput.value;
    await signInWithEmailAndPassword(auth, email, pass);
    authMsg.textContent = 'Signed in!';
  }catch(e){ authMsg.textContent = 'Sign in error: '+e.message; }
});

// Google
googleBtn.addEventListener('click', async ()=>{
  try{
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    authMsg.textContent = 'Google sign-in successful';
  }catch(e){ authMsg.textContent = 'Google error: '+e.message; }
});

// Phone auth UI toggles
phoneBtn.addEventListener('click', ()=>{ phoneSection.classList.toggle('hidden'); });

// set up reCAPTCHA verifier (invisible)
let recaptchaVerifier;
function ensureRecaptcha(){
  if(recaptchaVerifier) return recaptchaVerifier;
  recaptchaVerifier = new RecaptchaVerifier('recaptcha-container', {'size':'invisible'}, auth);
  return recaptchaVerifier;
}

// Send SMS
sendCodeBtn.addEventListener('click', async ()=>{
  try{
    const phoneNumber = phoneNumberInput.value.trim();
    const verifier = ensureRecaptcha();
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
    // store confirmationResult for verify step
    window._confirmationResult = confirmationResult;
    authMsg.textContent = 'Code sent. Enter it and press Verify.';
  }catch(e){ authMsg.textContent = 'Phone send error: '+e.message; }
});

// Verify code
verifyCodeBtn.addEventListener('click', async ()=>{
  try{
    const code = verificationInput.value.trim();
    if(!window._confirmationResult){ authMsg.textContent = 'No confirmation result. Send code first.'; return; }
    const result = await window._confirmationResult.confirm(code);
    authMsg.textContent = 'Phone sign-in successful';
  }catch(e){ authMsg.textContent = 'Verify error: '+e.message; }
});

// Sign out
signoutBtn.addEventListener('click', async ()=>{
  await signOut(auth);
});

onAuthStateChanged(auth, (user)=>{
  if(user){
    profileInfo.innerHTML = `Signed in as <strong>${user.phoneNumber || user.email || user.displayName || 'User'}</strong>`;
    signoutBtn.classList.remove('hidden');
  } else {
    profileInfo.textContent = 'Not signed in.';
    signoutBtn.classList.add('hidden');
  }
});

// Firestore — simple messages feed
sendMsgBtn.addEventListener('click', async ()=>{
  const txt = msgInput.value.trim();
  if(!txt) return;
  try{
    await addDoc(collection(db,'messages'), {{ text: txt, createdAt: serverTimestamp() }});
    msgInput.value = '';
  }catch(e){ alert('Write error: '+e.message); }
});

// Listen to messages (live)
const q = query(collection(db,'messages'), orderBy('createdAt','desc'));
onSnapshot(q, (snap)=>{
  messagesDiv.innerHTML = '';
  snap.forEach(doc=>{
    const d = doc.data();
    const el = document.createElement('div');
    el.className = 'message';
    el.textContent = (d.text || '') + (d.createdAt ? '' : ' (pending)');
    messagesDiv.appendChild(el);
  });
});
