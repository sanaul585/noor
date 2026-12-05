import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, query, orderBy, serverTimestamp, runTransaction } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("PASTE_") || firebaseConfig.projectId === "YOUR_PROJECT_ID") {
  throw new Error("Firebase is not configured. Follow FIREBASE-SETUP.md and edit firebase-config.js.");
}
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const adminLogin = (email, password) => signInWithEmailAndPassword(auth, email, password);
export const adminLogout = () => signOut(auth);
export const watchAdmin = callback => onAuthStateChanged(auth, callback);

// Roll numbers are assigned transactionally by Firestore, avoiding duplicate IDs when two people register together.
export async function registerStudent(data) {
  const counter = doc(db, "counters", "studentRoll");
  return await runTransaction(db, async tx => {
    const snap = await tx.get(counter);
    const next = (snap.exists() ? snap.data().value : 0) + 1;
    tx.set(counter, { value: next, updatedAt: serverTimestamp() });
    const roll = `NMA-${new Date().getFullYear()}-${String(next).padStart(4,"0")}`;
    const studentRef = doc(collection(db, "students"));
    tx.set(studentRef, { ...data, roll, admissionStatus:"Pending", paymentStatus:"Unpaid", createdAt:serverTimestamp() });
    return { id: studentRef.id, roll };
  });
}
export async function getStudents() {
  const snap = await getDocs(query(collection(db,"students"),orderBy("createdAt","desc")));
  return snap.docs.map(d => ({ id:d.id, ...d.data() }));
}
export async function updateStudent(id, changes) {
  return updateDoc(doc(db,"students",id), { ...changes, updatedAt:serverTimestamp() });
}
export async function getCourses() {
  const snap = await getDocs(query(collection(db,"courses"),orderBy("sortOrder")));
  return snap.docs.map(d => ({id:d.id,...d.data()}));
}
export async function saveCourse(id, data) {
  return setDoc(doc(db,"courses",id),{...data,updatedAt:serverTimestamp()},{merge:true});
}
export async function addCourse(data) {
  return addDoc(collection(db,"courses"),{...data,active:true,createdAt:serverTimestamp()});
}
export async function getSettings() {
  const snap = await getDoc(doc(db,"settings","public"));
  return snap.exists() ? snap.data() : {};
}
export async function saveSettings(data) {
  return setDoc(doc(db,"settings","public"),{...data,updatedAt:serverTimestamp()},{merge:true});
}
export async function uploadBanner(file) {
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
  const objectRef = ref(storage,`banners/${safeName}`);
  await uploadBytes(objectRef,file,{contentType:file.type});
  const url = await getDownloadURL(objectRef);
  const record = await addDoc(collection(db,"banners"),{name:file.name,path:objectRef.fullPath,url,active:true,createdAt:serverTimestamp()});
  return {id:record.id,url,name:file.name,path:objectRef.fullPath};
}
export async function getBanners() {
  const snap = await getDocs(query(collection(db,"banners"),orderBy("createdAt","desc")));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function setBannerActive(id,active) {
  return updateDoc(doc(db,"banners",id),{active});
}
export async function addPayment(studentId,data) {
  return addDoc(collection(db,"payments"),{studentId,...data,status:"Pending Verification",createdAt:serverTimestamp()});
}
