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
export const adminLogin = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  console.log("ADMIN LOGIN UID:", result.user.uid);
  console.log("FIREBASE PROJECT:", firebaseConfig.projectId);
  return result;
};
export const adminLogout = () => signOut(auth);
export const watchAdmin = callback => onAuthStateChanged(auth, callback);

// Use a Firestore-generated document ID as the unique roll suffix. This avoids
// a publicly writable counter and remains safe when multiple students register together.
export async function registerStudent(data) {
  const studentRef = doc(collection(db, "students"));
  const roll = `NMA-${new Date().getFullYear()}-${studentRef.id.slice(0,8).toUpperCase()}`;
  await setDoc(studentRef, { ...data, roll, admissionStatus:"Pending", paymentStatus:"Unpaid", createdAt:serverTimestamp() });
  return { id: studentRef.id, roll };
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
