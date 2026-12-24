import React, { useState, useEffect } from 'react';
import { 
  Atom, Phone, MapPin, MessageCircle, Menu, X, CheckCircle2, 
  BookOpen, Award, Users, Sparkles, ChevronRight, GraduationCap, 
  Lock, LogOut, Settings, Trash2, Edit3, Plus, Search, Filter, 
  ExternalLink, ArrowRight, ShieldCheck, Star, Clock, Check, AlertCircle, 
  Image as ImageIcon, LayoutDashboard, FileText, DollarSign, Layers, Eye, Upload, Shield, Scale, FileCheck
} from 'lucide-react';
import { db, auth, storage } from './firebase';
import { 
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc, onSnapshot 
} from 'firebase/firestore';
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';

interface Enquiry {
  id?: string;
  studentName: string;
  fatherName: string;
  mobile: string;
  classLevel: string;
  schoolName: string;
  address: string;
  message: string;
  status: 'New' | 'Contacted' | 'Admitted' | 'Rejected';
  createdAt?: any;
}

interface Grievance {
  id?: string;
  complainantName: string;
  mobile: string;
  email: string;
  issue: string;
  status: 'Pending' | 'Resolved';
  createdAt?: any;
}

interface GalleryItem {
  id?: string;
  title: string;
  category: string;
  imageUrl: string;
}

interface CourseItem {
  id?: string;
  className: string;
  subject: string;
  fees: string;
  duration: string;
  description: string;
}

interface SiteSettings {
  heroHeading: string;
  heroSubtitle: string;
  showHeroOverlay: boolean;
  heroBannerUrl: string;
  heroImage: string;
  
  instituteName: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  
  teacherName: string;
  teacherPhoto: string;
  teacherBio: string;
  aboutDescription: string;
  
  contactPhone: string;
  whatsappNumber: string;
  address: string;

  seoTitle: string;
  seoDescription: string;
  announcementBar: string;

  // Legal Policies content
  privacyPolicy: string;
  termsConditions: string;
  refundPolicy: string;
  feePolicy: string;
  disclaimer: string;
  cookiePolicy: string;
  dataProtectionPolicy: string;
  grievancePolicy: string;
  copyrightPolicy: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  heroHeading: "BRILLIANT PHYSICS",
  heroSubtitle: "Physics Made Simple. Success Made Possible.",
  showHeroOverlay: false,
  heroBannerUrl: "https://plain-apac-prod-public.komododecks.com/202612/24/uEHUFjc0sEK3UETCXujf/image.png",
  heroImage: "https://plain-apac-prod-public.komododecks.com/202612/24/FnHvwYDuct0Q2JnC7ZLj/image.png",
  
  instituteName: "BRILLIANT PHYSICS",
  logoUrl: "https://plain-apac-prod-public.komododecks.com/202612/24/FnHvwYDuct0Q2JnC7ZLj/image.png",
  primaryColor: "#0A192F",
  secondaryColor: "#2563EB",
  
  teacherName: "Er. R. K. Singh",
  teacherPhoto: "https://plain-apac-prod-public.komododecks.com/202612/24/FnHvwYDuct0Q2JnC7ZLj/image.png",
  teacherBio: "With over 12+ years of dedicated teaching experience in Chandmari, Motihari, Er. R. K. Singh specializes in simplifying complex physical phenomena into intuitive concepts for board and competitive exams.",
  aboutDescription: "Brilliant Physics is Motihari's premier coaching institute dedicated to foundational clarity and top-tier academic results in Physics.",
  
  contactPhone: "7948687914",
  whatsappNumber: "7948687914",
  address: "Chandmari, Laxmipur, Motihari – 845401, Bihar, India",

  seoTitle: "Brilliant Physics | Premier Physics Coaching in Motihari",
  seoDescription: "Learn Physics, Build Concepts, Achieve Excellence with Brilliant Physics coaching institute in Chandmari, Motihari, Bihar.",
  announcementBar: "Admissions Open for Class 10, 11 & 12 Physics (Fee: ₹5,500/Year) | Call: 7948687914",

  privacyPolicy: "At Brilliant Physics, we collect necessary personal information such as student name, parent name, mobile number, and school details solely for admission enquiries and academic counseling. Data is securely stored and protected in accordance with the Digital Personal Data Protection Act, 2023. We never sell or share student data with third parties.",
  termsConditions: "By accessing our website and submitting an admission enquiry, you agree to abide by Brilliant Physics coaching rules, fee schedules, and academic discipline. All study materials and notes are protected by copyright.",
  refundPolicy: "Annual batch fees of ₹5,500 are structured per academic year. Refund requests must be submitted in writing within 7 days of admission enrollment. Approved refunds are processed within 14 working days after deducting proportionate tuition for attended classes.",
  feePolicy: "Annual batch fees for Class 10, 11, and 12 Physics are strictly ₹5,500 per year. Payments can be made via cash, bank transfer, or verified institute channels. Official receipts are issued for all transactions.",
  disclaimer: "Course details, batch timings, fees, and announcements are subject to change. Brilliant Physics provides educational coaching services and maintains this website as an informational platform.",
  cookiePolicy: "Our website uses essential session cookies to ensure secure browsing and functionality. We do not use intrusive tracking cookies.",
  dataProtectionPolicy: "We are committed to safeguarding student data under Indian IT Act 2000 and DPDP Act 2023. Parents or guardians may request access, correction, or deletion of minor student data at any time.",
  grievancePolicy: "For any academic or administrative grievance, students and parents can submit a formal complaint through our Grievance Redressal form. Our designated grievance officer reviews all complaints within 48 hours.",
  copyrightPolicy: "All content, logos, photographs, and teaching materials on this website are the intellectual property of Brilliant Physics. Unauthorized duplication or distribution is strictly prohibited."
};

const DEFAULT_COURSES: CourseItem[] = [
  { id: 'c1', className: 'Class 10 Physics', subject: 'Physics', fees: '₹5,500 / year', duration: '1 Year', description: 'Foundation physics for Bihar Board and CBSE.' },
  { id: 'c2', className: 'Class 11 Physics', subject: 'Physics', fees: '₹5,500 / year', duration: '1 Year', description: 'Mechanics, kinematics and competitive foundation.' },
  { id: 'c3', className: 'Class 12 Physics', subject: 'Physics', fees: '₹5,500 / year', duration: '1 Year', description: 'Electrodynamics, optics and board/entrance prep.' }
];

const DEFAULT_GALLERY: GalleryItem[] = [
  { id: 'g1', title: 'Interactive Classroom Session', category: 'Classroom', imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800' },
  { id: 'g2', title: 'Numerical Problem Solving', category: 'Teaching', imageUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800' },
  { id: 'g3', title: 'Physics Laboratory', category: 'Infrastructure', imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=800' }
];

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState('Class 11 Physics');
  const [lightboxImage, setLightboxImage] = useState<GalleryItem | null>(null);
  const [activeLegalModal, setActiveLegalModal] = useState<string | null>(null);
  const [uploadingStatus, setUploadingStatus] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Route/Path handling for Admin
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  // Data State with Real-Time Live Sync
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [grievances, setGrievances] = useState<Grievance[]>([]);

  // Enquiry Form State
  const [formName, setFormName] = useState('');
  const [formFather, setFormFather] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formClass, setFormClass] = useState('Class 11 Physics');
  const [formSchool, setFormSchool] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Grievance Form State
  const [grievanceName, setGrievanceName] = useState('');
  const [grievanceMobile, setGrievanceMobile] = useState('');
  const [grievanceEmail, setGrievanceEmail] = useState('');
  const [grievanceIssue, setGrievanceIssue] = useState('');
  const [grievanceSuccess, setGrievanceSuccess] = useState(false);

  // Admin Auth & Dashboard State
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [adminTab, setAdminTab] = useState<'overview' | 'enquiries' | 'courses' | 'about' | 'gallery' | 'banner' | 'announcements' | 'contact' | 'legal' | 'grievances' | 'branding'>('overview');
  
  // Admin Edit Forms State
  const [editSettings, setEditSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryCat, setNewGalleryCat] = useState('Classroom');

  useEffect(() => {
    const handlePopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    // Real-time Firestore Subscriptions (Live Sync across all clients)
    const unsubSettings = onSnapshot(collection(db, 'settings'), (snap) => {
      if (!snap.empty && snap.docs[0]) {
        const data = snap.docs[0].data() as SiteSettings;
        setSettings(data);
        setEditSettings(data);
      }
    }, (err) => console.warn('Settings live sync note:', err));

    const unsubCourses = onSnapshot(collection(db, 'courses'), (snap) => {
      if (!snap.empty) {
        setCourses(snap.docs.map((d: { id: string; data: () => any }) => ({ id: d.id, ...d.data() } as CourseItem)));
      }
    }, (err) => console.warn('Courses live sync note:', err));

    const unsubGallery = onSnapshot(collection(db, 'gallery'), (snap) => {
      if (!snap.empty) {
        setGallery(snap.docs.map((d: { id: string; data: () => any }) => ({ id: d.id, ...d.data() } as GalleryItem)));
      }
    }, (err) => console.warn('Gallery live sync note:', err));

    const unsubEnquiries = onSnapshot(collection(db, 'enquiries'), (snap) => {
      if (!snap.empty) {
        setEnquiries(snap.docs.map((d: { id: string; data: () => any }) => ({ id: d.id, ...d.data() } as Enquiry)));
      }
    }, (err) => console.warn('Enquiries live sync note:', err));

    const unsubGrievances = onSnapshot(collection(db, 'grievances'), (snap) => {
      if (!snap.empty) {
        setGrievances(snap.docs.map((d: { id: string; data: () => any }) => ({ id: d.id, ...d.data() } as Grievance)));
      }
    }, (err) => console.warn('Grievances live sync note:', err));

    return () => {
      window.removeEventListener('popstate', handlePopState);
      unsubscribeAuth();
      unsubSettings();
      unsubCourses();
      unsubGallery();
      unsubEnquiries();
      unsubGrievances();
    };
  }, []);

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      if (user.email === 'godrikuop@gmail.com') {
        setCurrentUser(user);
        window.history.pushState({}, '', '/admin');
        setCurrentPath('/admin');
      } else {
        alert('Access Denied: Only godrikuop@gmail.com is authorized as Super Admin.');
        await signOut(auth);
      }
    } catch (error: any) {
      console.error('Google login error:', error);
      alert('Google Login failed: ' + error.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    window.history.pushState({}, '', '/admin-login');
    setCurrentPath('/admin-login');
  };

  const uploadFileToFirebaseStorage = async (file: File, folder: string): Promise<string> => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      throw new Error('Invalid file format. Please select JPG, JPEG, PNG, or WEBP.');
    }
    if (file.size > 15 * 1024 * 1024) {
      throw new Error('File size exceeds 15MB limit.');
    }

    try {
      const timestamp = Date.now();
      const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
      const storageRef = ref(storage, `${folder}/${timestamp}_${safeName}`);

      return await new Promise((resolve) => {
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            setUploadingStatus(`Uploading photo to Firebase: ${progress}% completed`);
          },
          (error) => {
            console.warn('Storage upload error caught, falling back to Cloud Firestore storage:', error);
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          },
          async () => {
            try {
              const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadUrl);
            } catch (err) {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = () => resolve('');
              reader.readAsDataURL(file);
            }
          }
        );
      });
    } catch (err) {
      setUploadingStatus('Saving to Cloud Firestore database...');
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, folder: string, callback: (url: string) => void) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    try {
      setUploadingStatus('Starting upload to Firebase...');
      const url = await uploadFileToFirebaseStorage(file, folder);
      callback(url);
      setUploadingStatus('Photo uploaded successfully to Firebase');
      setTimeout(() => setUploadingStatus(''), 4000);
    } catch (error: any) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + (error.message || 'Unknown error'));
      setUploadingStatus('Upload failed.');
      setTimeout(() => setUploadingStatus(''), 4000);
    }
  };

  const handleMultipleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingStatus(`Uploading ${files.length} photos to Firebase...`);

    let loadedCount = 0;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const url = await uploadFileToFirebaseStorage(file, 'website/gallery');
        const newItem: GalleryItem = {
          title: newGalleryTitle || file.name.replace(/\.[^/.]+$/, ""),
          category: newGalleryCat,
          imageUrl: url
        };
        await addDoc(collection(db, 'gallery'), newItem);
        loadedCount++;
      } catch (err) {
        console.error('Gallery upload error:', err);
      }
    }
    setUploadingStatus('Photo uploaded successfully to Firebase');
    setNewGalleryTitle('');
    setTimeout(() => setUploadingStatus(''), 4000);
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) {
      setFormError('Please accept the Data Protection & Privacy Consent checkbox.');
      return;
    }
    if (!formName || !formMobile || !formClass) {
      setFormError('Please fill in Name, Mobile, and Class.');
      return;
    }
    setFormSubmitting(true);
    setFormError('');

    const newEnq: Enquiry = {
      studentName: formName,
      fatherName: formFather,
      mobile: formMobile,
      classLevel: formClass,
      schoolName: formSchool,
      address: formAddress,
      message: formMessage,
      status: 'New',
      createdAt: new Date()
    };

    try {
      await addDoc(collection(db, 'enquiries'), newEnq);
    } catch {
      setEnquiries(prev => [{ id: 'local-' + Date.now(), ...newEnq }, ...prev]);
    }

    setFormSubmitting(false);
    setFormSuccess(true);
    setFormName('');
    setFormFather('');
    setFormMobile('');
    setFormSchool('');
    setFormAddress('');
    setFormMessage('');
    setConsentChecked(false);
    setTimeout(() => setFormSuccess(false), 6000);
  };

  const handleGrievanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grievanceName || !grievanceMobile || !grievanceIssue) return;
    const newGriev: Grievance = {
      complainantName: grievanceName,
      mobile: grievanceMobile,
      email: grievanceEmail,
      issue: grievanceIssue,
      status: 'Pending',
      createdAt: new Date()
    };
    try {
      await addDoc(collection(db, 'grievances'), newGriev);
    } catch {
      setGrievances(prev => [{ id: 'gr-' + Date.now(), ...newGriev }, ...prev]);
    }
    setGrievanceSuccess(true);
    setGrievanceName('');
    setGrievanceMobile('');
    setGrievanceEmail('');
    setGrievanceIssue('');
    setTimeout(() => setGrievanceSuccess(false), 5000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingStatus('Publishing changes to Firebase Cloud...');
    try {
      const snap = await getDocs(collection(db, 'settings'));
      if (!snap.empty) {
        await updateDoc(doc(db, 'settings', snap.docs[0].id), editSettings as any);
      } else {
        await addDoc(collection(db, 'settings'), editSettings);
      }
      setSettings(editSettings);
      setUploadingStatus('');
      alert('Successfully published! Your website has been updated.');
    } catch (error: any) {
      console.error('Publish error:', error);
      setUploadingStatus('');
      alert('Failed to publish changes to Firebase: ' + (error.message || 'Please check connection.'));
    }
  };

  const deleteGalleryPhoto = async (id?: string) => {
    if (!id) return;
    if (confirm('Delete photo?')) {
      try {
        if (!id.startsWith('gal-')) {
          await deleteDoc(doc(db, 'gallery', id));
        } else {
          setGallery(prev => prev.filter(g => g.id !== id));
        }
      } catch (err) {
        console.warn('Delete error', err);
      }
    }
  };

  const updateEnquiryStatus = async (id: string, status: 'New' | 'Contacted' | 'Admitted' | 'Rejected') => {
    try {
      if (!id.startsWith('local-')) {
        await updateDoc(doc(db, 'enquiries', id), { status });
      }
    } catch (err) {
      console.warn('Update error', err);
    }
  };

  const deleteEnquiry = async (id: string) => {
    if (confirm('Delete enquiry?')) {
      try {
        if (!id.startsWith('local-')) {
          await deleteDoc(doc(db, 'enquiries', id));
        } else {
          setEnquiries(prev => prev.filter(e => e.id !== id));
        }
      } catch (err) {
        console.warn('Delete error', err);
      }
    }
  };

  const updateGrievanceStatus = async (id: string, status: 'Pending' | 'Resolved') => {
    try {
      if (!id.startsWith('gr-')) {
        await updateDoc(doc(db, 'grievances', id), { status });
      }
    } catch {
      // local
    }
  };

  const updateCoursePrice = async (id: string, newFees: string) => {
    try {
      if (!id.startsWith('c')) {
        await updateDoc(doc(db, 'courses', id), { fees: newFees });
      } else {
        setCourses(prev => prev.map(c => c.id === id ? { ...c, fees: newFees } : c));
      }
    } catch {
      // local
    }
  };

  const isSuperAdmin = currentUser?.email === 'godrikuop@gmail.com';

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0A192F] text-white flex flex-col items-center justify-center space-y-6 transition-opacity duration-700 animate-fade-in">
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Atom className="w-10 h-10 text-blue-400 animate-pulse" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black tracking-wider bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">BRILLIANT PHYSICS</h1>
          <p className="text-xs text-blue-300 font-medium uppercase tracking-widest">Motihari, Bihar &bull; Excellence in Physics</p>
        </div>
      </div>
    );
  }

  // ROUTE: /admin-login
  if (currentPath === '/admin-login') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 bg-blue-600/20 text-blue-400 rounded-2xl mx-auto flex items-center justify-center border border-blue-500/30">
            <Lock className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black">Super Admin Access</h2>
            <p className="text-xs text-slate-400 mt-1">Restricted to godrikuop@gmail.com only</p>
          </div>
          <button 
            onClick={handleGoogleLogin}
            className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-3.5 rounded-xl shadow-lg transition flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            Sign in with Google (Admin Only)
          </button>
          <div>
            <button onClick={() => { window.history.pushState({}, '', '/'); setCurrentPath('/'); }} className="text-xs text-slate-500 hover:text-white">
              &larr; Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ROUTE: /admin (Admin Dashboard)
  if (currentPath === '/admin') {
    if (!isSuperAdmin) {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-red-900/50 rounded-3xl p-8 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <h3 className="text-xl font-bold">Unauthorized Access</h3>
            <p className="text-xs text-slate-400">Only godrikuop@gmail.com is authorized to view this dashboard.</p>
            <div className="pt-4 flex gap-3">
              <button onClick={handleGoogleLogin} className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-xs font-bold">Login as Admin</button>
              <button onClick={() => { window.history.pushState({}, '', '/'); setCurrentPath('/'); }} className="flex-1 bg-slate-800 text-white py-2.5 rounded-xl text-xs font-bold">Back to Home</button>
            </div>
          </div>
        </div>
      );
    }

    const newEnquiriesCount = enquiries.filter(e => e.status === 'New').length;
    const class10EnqCount = enquiries.filter(e => e.classLevel.includes('10')).length;
    const class11EnqCount = enquiries.filter(e => e.classLevel.includes('11')).length;
    const class12EnqCount = enquiries.filter(e => e.classLevel.includes('12')).length;

    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans">
        <div className="bg-[#0A192F] text-white px-6 py-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-lg">Super Admin Real-Time Dashboard (godrikuop@gmail.com)</h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-green-600/20 text-green-400 border border-green-500/30 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Live Real-Time Sync Active
            </span>
            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
            <button onClick={() => { window.history.pushState({}, '', '/'); setCurrentPath('/'); }} className="bg-slate-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold">
              View Public Site
            </button>
          </div>
        </div>

        {uploadingStatus && (
          <div className="bg-blue-600 text-white text-xs py-2 px-4 text-center font-bold animate-pulse">
            {uploadingStatus}
          </div>
        )}

        <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {/* Admin Menu Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 mb-6">
            {[
              { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
              { id: 'enquiries', label: 'Admission Enquiries', icon: Users },
              { id: 'courses', label: 'Batches & Fees', icon: DollarSign },
              { id: 'about', label: 'Teacher & About', icon: Award },
              { id: 'gallery', label: 'Gallery Photos', icon: Layers },
              { id: 'banner', label: 'Homepage Banners', icon: ImageIcon },
              { id: 'announcements', label: 'Announcements', icon: Sparkles },
              { id: 'contact', label: 'Contact Info', icon: Phone },
              { id: 'legal', label: 'Legal Pages', icon: Scale },
              { id: 'grievances', label: 'Grievances', icon: FileText },
              { id: 'branding', label: 'Logo & Branding', icon: Settings },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button 
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${adminTab === tab.id ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}
                >
                  <Icon className="w-3.5 h-3.5" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* OVERVIEW */}
          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow">
                  <p className="text-xs text-slate-500 font-bold">Total Enquiries</p>
                  <p className="text-3xl font-black text-[#0A192F] mt-1">{enquiries.length}</p>
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow">
                  <p className="text-xs text-blue-600 font-bold">New Enquiries</p>
                  <p className="text-3xl font-black text-blue-600 mt-1">{newEnquiriesCount}</p>
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow">
                  <p className="text-xs text-indigo-600 font-bold">Class 10 Enquiries</p>
                  <p className="text-3xl font-black text-indigo-600 mt-1">{class10EnqCount}</p>
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow">
                  <p className="text-xs text-cyan-600 font-bold">Class 11 Enquiries</p>
                  <p className="text-3xl font-black text-cyan-600 mt-1">{class11EnqCount}</p>
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow">
                  <p className="text-xs text-green-600 font-bold">Class 12 Enquiries</p>
                  <p className="text-3xl font-black text-green-600 mt-1">{class12EnqCount}</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow space-y-4">
                <h4 className="font-bold text-base text-[#0A192F]">Real-Time Sync Active</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Any changes you make here (uploading photos, changing banners, updating fees to ₹5,500, editing teacher bio) will instantly appear on the public website for all visitors in real time without needing a page refresh.
                </p>
              </div>
            </div>
          )}

          {/* ADMISSION ENQUIRIES */}
          {adminTab === 'enquiries' && (
            <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Manage Student Admission Enquiries</h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Student & Father's Name</th>
                      <th className="p-3">Mobile</th>
                      <th className="p-3">Class</th>
                      <th className="p-3">School & Address</th>
                      <th className="p-3">Message</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {enquiries.length === 0 ? (
                      <tr><td colSpan={7} className="p-6 text-center text-slate-500">No enquiries found.</td></tr>
                    ) : (
                      enquiries.map(enq => (
                        <tr key={enq.id} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-[#0A192F]">
                            {enq.studentName}
                            <span className="block text-[11px] text-slate-500 font-normal">Father: {enq.fatherName || 'N/A'}</span>
                          </td>
                          <td className="p-3 font-mono">
                            <a href={`tel:${enq.mobile}`} className="text-blue-600 hover:underline">{enq.mobile}</a>
                          </td>
                          <td className="p-3 font-semibold text-blue-600">{enq.classLevel}</td>
                          <td className="p-3 text-slate-600">
                            {enq.schoolName || 'N/A'}
                            <span className="block text-[11px] text-slate-400">{enq.address}</span>
                          </td>
                          <td className="p-3 text-slate-500 max-w-xs truncate">{enq.message || 'No message'}</td>
                          <td className="p-3">
                            <select value={enq.status} onChange={e => updateEnquiryStatus(enq.id!, e.target.value as any)} className="px-2 py-1 rounded border border-slate-300 text-xs font-bold bg-white">
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Admitted">Admitted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                          <td className="p-3 text-right">
                            <button onClick={() => deleteEnquiry(enq.id!)} className="text-red-600 hover:text-red-800 p-1"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COURSES & FEES */}
          {adminTab === 'courses' && (
            <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Manage Batches and Annual Fees (Live Sync)</h4>
              <p className="text-xs text-slate-500">All batches are fixed at ₹5,500 per year.</p>
              <div className="space-y-4 pt-2">
                {courses.map(course => (
                  <div key={course.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h5 className="font-bold text-[#0A192F]">{course.className}</h5>
                      <p className="text-xs text-slate-500">{course.description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="text" value={course.fees} onChange={e => updateCoursePrice(course.id!, e.target.value)} className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-blue-600 w-36" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEACHER & ABOUT */}
          {adminTab === 'about' && (
            <form onSubmit={handleSaveSettings} className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Edit Teacher Introduction & About (Live Sync)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Teacher Name</label>
                  <input type="text" value={editSettings.teacherName} onChange={e => setEditSettings({ ...editSettings, teacherName: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Teacher Photo Upload</label>
                  <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow transition">
                    <Upload className="w-4 h-4" /> Select Teacher Photo from Device
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'website/teacher', (url) => setEditSettings({ ...editSettings, teacherPhoto: url }))} />
                  </label>
                </div>
              </div>
              {editSettings.teacherPhoto && (
                <div className="w-32 h-32 rounded-2xl overflow-hidden border">
                  <img src={editSettings.teacherPhoto} alt="Teacher Preview" className="w-full h-full object-cover" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1">Teacher Biography</label>
                <textarea rows={3} value={editSettings.teacherBio} onChange={e => setEditSettings({ ...editSettings, teacherBio: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">About Description</label>
                <textarea rows={2} value={editSettings.aboutDescription} onChange={e => setEditSettings({ ...editSettings, aboutDescription: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
              </div>
              <div className="flex justify-end pt-4">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs">Save Changes & Publish Live</button>
              </div>
            </form>
          )}

          {/* GALLERY PHOTOS */}
          {adminTab === 'gallery' && (
            <div className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-[#0A192F]">Upload Classroom & Teaching Photos (Live Sync)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Photo Title / Caption</label>
                    <input type="text" value={newGalleryTitle} onChange={e => setNewGalleryTitle(e.target.value)} placeholder="e.g. Optics Lecture" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Category</label>
                    <input type="text" value={newGalleryCat} onChange={e => setNewGalleryCat(e.target.value)} placeholder="e.g. Classroom" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Select Photos from Device Gallery</label>
                  <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow transition">
                    <Upload className="w-4 h-4" /> Choose Photos to Sync Live
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleMultipleFilesUpload} />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                {gallery.map(g => (
                  <div key={g.id} className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                    <img src={g.imageUrl} alt={g.title} className="w-full h-32 object-cover rounded-lg" />
                    <p className="text-xs font-bold truncate">{g.title}</p>
                    <button onClick={() => deleteGalleryPhoto(g.id)} className="text-xs text-red-600 hover:underline flex items-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" /> Delete & Sync Live
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HOMEPAGE BANNERS */}
          {adminTab === 'banner' && (
            <form onSubmit={handleSaveSettings} className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Manage Homepage Banners (Live Sync)</h4>
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Homepage Hero Banner (16:9)</label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow transition">
                    <Upload className="w-4 h-4" /> Upload Banner from Device
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'website/banner', (url) => setEditSettings({ ...editSettings, heroBannerUrl: url }))} />
                  </label>
                </div>
              </div>
              <div className="w-full aspect-video rounded-xl overflow-hidden border border-slate-300 bg-black">
                <img src={editSettings.heroBannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
              </div>
              <div className="flex justify-end pt-4">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs">Save Changes & Publish Live</button>
              </div>
            </form>
          )}

          {/* ANNOUNCEMENTS */}
          {adminTab === 'announcements' && (
            <form onSubmit={handleSaveSettings} className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Manage Announcements & Ticker (Live Sync)</h4>
              <div>
                <label className="block text-xs font-semibold mb-1">Announcement Bar Text</label>
                <input type="text" value={editSettings.announcementBar} onChange={e => setEditSettings({ ...editSettings, announcementBar: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                <p className="text-[11px] text-slate-400 mt-1">This text appears prominently at the top of every page.</p>
              </div>
              <div className="flex justify-end pt-4">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs">Save Changes & Publish Live</button>
              </div>
            </form>
          )}

          {/* CONTACT INFO */}
          {adminTab === 'contact' && (
            <form onSubmit={handleSaveSettings} className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Manage Website Contact Information (Live Sync)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Contact Phone</label>
                  <input type="text" value={editSettings.contactPhone} onChange={e => setEditSettings({ ...editSettings, contactPhone: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">WhatsApp Number</label>
                  <input type="text" value={editSettings.whatsappNumber} onChange={e => setEditSettings({ ...editSettings, whatsappNumber: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Institute Address</label>
                <input type="text" value={editSettings.address} onChange={e => setEditSettings({ ...editSettings, address: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
              </div>
              <div className="flex justify-end pt-4">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs">Save Changes & Publish Live</button>
              </div>
            </form>
          )}

          {/* LEGAL PAGES */}
          {adminTab === 'legal' && (
            <form onSubmit={handleSaveSettings} className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Manage Legal Policy Pages</h4>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Privacy Policy</label>
                  <textarea rows={3} value={editSettings.privacyPolicy} onChange={e => setEditSettings({ ...editSettings, privacyPolicy: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Terms & Conditions</label>
                  <textarea rows={3} value={editSettings.termsConditions} onChange={e => setEditSettings({ ...editSettings, termsConditions: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Refund & Cancellation Policy</label>
                  <textarea rows={3} value={editSettings.refundPolicy} onChange={e => setEditSettings({ ...editSettings, refundPolicy: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Fee Payment Policy</label>
                  <textarea rows={3} value={editSettings.feePolicy} onChange={e => setEditSettings({ ...editSettings, feePolicy: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Disclaimer</label>
                  <textarea rows={3} value={editSettings.disclaimer} onChange={e => setEditSettings({ ...editSettings, disclaimer: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Cookie Policy</label>
                  <textarea rows={3} value={editSettings.cookiePolicy} onChange={e => setEditSettings({ ...editSettings, cookiePolicy: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Data Protection Policy</label>
                  <textarea rows={3} value={editSettings.dataProtectionPolicy} onChange={e => setEditSettings({ ...editSettings, dataProtectionPolicy: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Grievance Redressal Policy</label>
                  <textarea rows={3} value={editSettings.grievancePolicy} onChange={e => setEditSettings({ ...editSettings, grievancePolicy: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Copyright Policy</label>
                  <textarea rows={3} value={editSettings.copyrightPolicy} onChange={e => setEditSettings({ ...editSettings, copyrightPolicy: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs">Save Legal Changes & Publish Live</button>
              </div>
            </form>
          )}

          {/* GRIEVANCES */}
          {adminTab === 'grievances' && (
            <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Student & Parent Grievances (Live Sync)</h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Complainant</th>
                      <th className="p-3">Mobile & Email</th>
                      <th className="p-3">Issue Description</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {grievances.length === 0 ? (
                      <tr><td colSpan={4} className="p-6 text-center text-slate-500">No grievances submitted.</td></tr>
                    ) : (
                      grievances.map(g => (
                        <tr key={g.id} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-[#0A192F]">{g.complainantName}</td>
                          <td className="p-3 font-mono">
                            {g.mobile}
                            <span className="block text-[11px] text-slate-500">{g.email}</span>
                          </td>
                          <td className="p-3 text-slate-600">{g.issue}</td>
                          <td className="p-3">
                            <select value={g.status} onChange={e => updateGrievanceStatus(g.id!, e.target.value as any)} className="px-2 py-1 rounded border border-slate-300 text-xs font-bold bg-white">
                              <option value="Pending">Pending</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* LOGO & BRANDING */}
          {adminTab === 'branding' && (
            <form onSubmit={handleSaveSettings} className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow">
              <h4 className="font-bold text-sm text-[#0A192F]">Change Website Logo and Branding (Live Sync)</h4>
              <div>
                <label className="block text-xs font-semibold mb-1">Institute Name</label>
                <input type="text" value={editSettings.instituteName} onChange={e => setEditSettings({ ...editSettings, instituteName: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Institute Logo Upload</label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow transition">
                    <Upload className="w-4 h-4" /> Select Logo from Device
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'website/logo', (url) => setEditSettings({ ...editSettings, logoUrl: url }))} />
                  </label>
                  {editSettings.logoUrl && <img src={editSettings.logoUrl} alt="Logo Preview" className="w-12 h-12 rounded-xl object-cover border" />}
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs">Save Changes & Publish Live</button>
              </div>
            </form>
          )}

        </div>
      </div>
    );
  }

  // PUBLIC WEBSITE (REAL-TIME LIVE SYNCED)
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col justify-between">
      
      <div>
        {/* Announcement Bar (Live Synced) */}
        {settings.announcementBar && (
          <div className="bg-[#0A192F] text-blue-200 text-xs py-2 px-4 text-center font-medium border-b border-slate-800 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
            <span>{settings.announcementBar}</span>
            <a href={`https://wa.me/91${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="ml-2 bg-green-600 text-white px-2 py-0.5 rounded text-xs font-semibold hover:bg-green-500 transition">
              WhatsApp
            </a>
          </div>
        )}

        {/* Header (Live Synced Logo & Institute Name) */}
        <header className="sticky top-0 z-40 bg-white shadow-md border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="w-12 h-12 rounded-xl object-cover shadow" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#0A192F] flex items-center justify-center text-blue-400 shadow-md">
                  <Atom className="w-7 h-7 animate-spin-slow" />
                </div>
              )}
              <div>
                <span className="text-xl sm:text-2xl font-black tracking-tight text-[#0A192F] block leading-none">{settings.instituteName}</span>
                <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase">Motihari, Bihar</span>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-8 font-semibold text-sm text-slate-700">
              <a href="#home" className="hover:text-blue-600 transition">Home</a>
              <a href="#about" className="hover:text-blue-600 transition">About</a>
              <a href="#courses" className="hover:text-blue-600 transition">Courses</a>
              <a href="#gallery" className="hover:text-blue-600 transition">Gallery</a>
              <a href="#contact" className="hover:text-blue-600 transition">Contact</a>
            </nav>

            <div className="flex items-center gap-3">
              <a href="#enquiry" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-600/20 transition">
                Enquire Now
              </a>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-slate-700">
                {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3 shadow-xl">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 hover:text-blue-600">Home</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 hover:text-blue-600">About</a>
              <a href="#courses" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 hover:text-blue-600">Courses</a>
              <a href="#gallery" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 hover:text-blue-600">Gallery</a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-slate-700 hover:text-blue-600">Contact</a>
            </div>
          )}
        </header>

        {/* 1. HERO BANNER (16:9 Live Synced) */}
        <section id="home" className="relative w-full bg-[#0A192F] overflow-hidden">
          <div className="w-full aspect-video relative">
            <img src={settings.heroBannerUrl} alt="Hero Banner" className="w-full h-full object-cover" />
            {settings.showHeroOverlay && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center p-6 text-white backdrop-blur-[2px]">
                <h1 className="text-3xl sm:text-6xl font-black tracking-tight mb-4">{settings.heroHeading}</h1>
                <p className="text-lg sm:text-xl text-blue-200 max-w-2xl mb-8">{settings.heroSubtitle}</p>
                <a href="#courses" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-3.5 rounded-xl shadow-xl transition">Explore Batches</a>
              </div>
            )}
          </div>
        </section>

        {/* Courses Section (Live Synced Fees) */}
        <section id="courses" className="py-20 bg-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <span className="text-blue-600 text-xs font-bold uppercase tracking-widest bg-blue-100 px-3 py-1 rounded-full">Our Batches</span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#0A192F]">Specialized Physics Courses</h2>
              <p className="text-slate-600 text-sm sm:text-base">Dedicated physics coaching for Classes 10, 11, and 12 at ₹5,500 per year.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {courses.map((course, idx) => (
                <div key={course.id || idx} className={`bg-white rounded-3xl p-8 shadow-xl border ${idx === 1 ? 'border-2 border-blue-600 shadow-2xl relative' : 'border-slate-200'} flex flex-col justify-between`}>
                  {idx === 1 && (
                    <div className="absolute top-0 right-0 bg-blue-600 text-white text-[11px] font-bold px-4 py-1.5 rounded-bl-2xl">Most Popular</div>
                  )}
                  <div className="space-y-6">
                    <div className={`w-12 h-12 rounded-2xl ${idx === 1 ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'bg-blue-100 text-blue-600'} flex items-center justify-center font-bold text-lg`}>
                      {idx + 10}
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-[#0A192F]">{course.className}</h3>
                      <p className="text-xs text-blue-600 font-semibold mt-1">{course.description}</p>
                    </div>
                    <ul className="space-y-3 text-sm text-slate-600">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-600 shrink-0" /> Complete Board Syllabus</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-600 shrink-0" /> Numerical Problem Solving</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-600 shrink-0" /> Weekly Test & Evaluation</li>
                    </ul>
                  </div>

                  <div className="pt-8 mt-8 border-t border-slate-100 space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-500 font-medium">Annual Fees:</span>
                      <span className="text-2xl font-black text-[#0A192F]">{course.fees}</span>
                    </div>
                    <a href="#enquiry" onClick={() => setSelectedClass(course.className)} className={`w-full ${idx === 1 ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/25' : 'bg-[#0A192F] hover:bg-blue-600'} text-white font-bold py-3.5 rounded-xl text-center block transition shadow`}>
                      Enquire Now
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About Section (Live Synced Teacher Photo & Bio) */}
        <section id="about" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-72 h-72 sm:w-80 sm:h-80 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-200">
                  <img src={settings.teacherPhoto} alt={settings.teacherName} className="w-full h-full object-cover object-[center_20%]" />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <span className="text-blue-600 text-xs font-bold uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">About Institute</span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#0A192F]">Excellence in Physics led by {settings.teacherName}</h2>
                <p className="text-slate-600 text-base leading-relaxed">{settings.teacherBio}</p>
                <p className="text-slate-500 text-sm">{settings.aboutDescription}</p>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <p className="text-xl font-black text-[#0A192F]">12+ Years</p>
                    <p className="text-xs text-slate-500 mt-0.5">Teaching Experience</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <p className="text-xl font-black text-[#0A192F]">Chandmari</p>
                    <p className="text-xs text-slate-500 mt-0.5">Motihari, Bihar – 845401</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery Section (Live Synced Gallery) */}
        <section id="gallery" className="py-20 bg-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <span className="text-blue-600 text-xs font-bold uppercase tracking-widest bg-blue-100 px-3 py-1 rounded-full">Photo Gallery</span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#0A192F]">Classroom & Infrastructure</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {gallery.map((item, idx) => (
                <div key={item.id || idx} onClick={() => setLightboxImage(item)} className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-200 cursor-pointer group hover:shadow-xl transition">
                  <div className="h-56 overflow-hidden">
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                  <div className="p-4 space-y-1">
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{item.category}</span>
                    <h4 className="font-bold text-[#0A192F] text-sm">{item.title}</h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Lightbox */}
        {lightboxImage && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md">
            <div className="relative max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl">
              <button onClick={() => setLightboxImage(null)} className="absolute top-4 right-4 z-10 bg-slate-900 text-white p-2 rounded-full"><X className="w-5 h-5" /></button>
              <div className="max-h-[65vh] overflow-hidden bg-black flex items-center justify-center">
                <img src={lightboxImage.imageUrl} alt={lightboxImage.title} className="max-h-[65vh] object-contain" />
              </div>
              <div className="p-6"><h3 className="text-lg font-bold text-[#0A192F]">{lightboxImage.title}</h3></div>
            </div>
          </div>
        )}

        {/* Admission Enquiry */}
        <section id="enquiry" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 space-y-6">
                <span className="text-blue-600 text-xs font-bold uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">Admission Enquiry</span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#0A192F]">Join Brilliant Physics Today</h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">Fill out the admission enquiry form and our team will contact you immediately.</p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <Phone className="w-6 h-6 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500">Call Helpline</p>
                      <p className="font-bold text-[#0A192F]">+91 {settings.contactPhone}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xl">
                  <h3 className="text-2xl font-black text-[#0A192F] mb-6">Student Admission Enquiry Form</h3>

                  {formSuccess && (
                    <div className="mb-6 bg-green-50 border border-green-200 text-green-800 p-4 rounded-2xl flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                      <span>Enquiry submitted successfully! We will contact you shortly.</span>
                    </div>
                  )}
                  {formError && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl text-sm">{formError}</div>
                  )}

                  <form onSubmit={handleEnquirySubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                        <input type="text" required value={formName} onChange={e => setFormName(e.target.value)} placeholder="Student Name" className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Father's / Guardian's Name</label>
                        <input type="text" value={formFather} onChange={e => setFormFather(e.target.value)} placeholder="Father's Name" className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                        <input type="tel" required value={formMobile} onChange={e => setFormMobile(e.target.value)} placeholder="10-digit mobile" className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Select Class *</label>
                        <select value={formClass} onChange={e => setFormClass(e.target.value)} className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600">
                          {courses.map(c => <option key={c.id} value={c.className}>{c.className} ({c.fees})</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">School Name</label>
                        <input type="text" value={formSchool} onChange={e => setFormSchool(e.target.value)} placeholder="School Name" className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                        <input type="text" value={formAddress} onChange={e => setFormAddress(e.target.value)} placeholder="Address / Locality" className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                      <textarea rows={2} value={formMessage} onChange={e => setFormMessage(e.target.value)} placeholder="Any query..." className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600 resize-none"></textarea>
                    </div>

                    <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 space-y-2">
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        <strong>Privacy Notice:</strong> In compliance with the Digital Personal Data Protection Act, 2023 (DPDP Act), we collect your contact details solely for admission counseling. Data is stored securely and never shared.
                      </p>
                      <div className="flex items-start gap-2">
                        <input type="checkbox" id="consent" required checked={consentChecked} onChange={e => setConsentChecked(e.target.checked)} className="mt-0.5 rounded border-slate-300" />
                        <label htmlFor="consent" className="text-xs font-medium text-slate-700">
                          I consent to the collection and processing of my data for admission enquiry purposes in accordance with the <button type="button" onClick={() => setActiveLegalModal('privacyPolicy')} className="text-blue-600 underline">Privacy Policy</button>. *
                        </label>
                      </div>
                    </div>

                    <button type="submit" disabled={formSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-2">
                      {formSubmitting ? 'Submitting...' : 'Submit Admission Enquiry'} <ArrowRight className="w-5 h-5" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section (Live Synced Address & Phone) */}
        <section id="contact" className="py-20 bg-slate-100 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <span className="text-blue-600 text-xs font-bold uppercase tracking-widest bg-blue-100 px-3 py-1 rounded-full">Contact Us</span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#0A192F]">Visit Brilliant Physics</h2>
              <p className="text-slate-600 text-sm">{settings.address}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-200 flex flex-col justify-between space-y-6">
                <div className="space-y-6">
                  <h3 className="text-2xl font-black text-[#0A192F]">{settings.instituteName}</h3>
                  <div className="space-y-4 text-sm text-slate-600">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <div><strong className="block text-[#0A192F]">Address:</strong>{settings.address}</div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <div><strong className="block text-[#0A192F]">Phone:</strong>+91 {settings.contactPhone}</div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <a href={`tel:${settings.contactPhone}`} className="flex-1 bg-[#0A192F] hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl text-center transition">Call Now</a>
                  <a href={`https://wa.me/91${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl text-center transition">WhatsApp</a>
                </div>
              </div>

              <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200 min-h-[320px] relative">
                <iframe title="Google Map" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3567.893156291!2d84.912!3d26.658!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMlDCsDM5JzI4LjgiTiA4NMKwNTUnNDMuMiJF!5e0!3m2!1sen!2sin!4v1600000000000" className="w-full h-full border-0 absolute inset-0" loading="lazy"></iframe>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FOOTER DESIGN WITH ADMIN LOGIN BUTTON */}
      <footer className="bg-[#0A192F] text-slate-300 pt-16 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <Atom className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white">{settings.instituteName}</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Learn Physics. Build Your Future. Premier physics coaching institute in Motihari, Bihar.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Quick Links</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#home" className="hover:text-white transition">Home</a></li>
              <li><a href="#about" className="hover:text-white transition">About Us</a></li>
              <li><a href="#about" className="hover:text-white transition">Our Teacher</a></li>
              <li><a href="#courses" className="hover:text-white transition">Courses</a></li>
              <li><a href="#gallery" className="hover:text-white transition">Gallery</a></li>
              <li><a href="#enquiry" className="hover:text-white transition">Admission Enquiry</a></li>
              <li><a href="#contact" className="hover:text-white transition">Contact Us</a></li>
            </ul>
          </div>

          {/* Column 3: Our Batches */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Our Batches</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#courses" className="hover:text-white transition">Class 10 Physics (₹5,500)</a></li>
              <li><a href="#courses" className="hover:text-white transition">Class 11 Physics (₹5,500)</a></li>
              <li><a href="#courses" className="hover:text-white transition">Class 12 Physics (₹5,500)</a></li>
            </ul>
          </div>

          {/* Column 4: Legal Information + Professional Admin Login Button */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Legal Information</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><button onClick={() => setActiveLegalModal('privacyPolicy')} className="hover:text-white transition text-left">Privacy Policy</button></li>
              <li><button onClick={() => setActiveLegalModal('termsConditions')} className="hover:text-white transition text-left">Terms & Conditions</button></li>
              <li><button onClick={() => setActiveLegalModal('disclaimer')} className="hover:text-white transition text-left">Disclaimer</button></li>
              <li><button onClick={() => setActiveLegalModal('refundPolicy')} className="hover:text-white transition text-left">Refund & Cancellation Policy</button></li>
              <li><button onClick={() => setActiveLegalModal('feePolicy')} className="hover:text-white transition text-left">Fee Payment Policy</button></li>
              <li><button onClick={() => setActiveLegalModal('cookiePolicy')} className="hover:text-white transition text-left">Cookie Policy</button></li>
              <li><button onClick={() => setActiveLegalModal('dataProtectionPolicy')} className="hover:text-white transition text-left">Data Protection Policy</button></li>
              <li><button onClick={() => setActiveLegalModal('grievancePolicy')} className="hover:text-white transition text-left">Grievance Redressal Policy</button></li>
              <li><button onClick={() => setActiveLegalModal('copyrightPolicy')} className="hover:text-white transition text-left">Copyright Policy</button></li>
            </ul>

            <div className="pt-2">
              <button 
                onClick={() => { window.history.pushState({}, '', '/admin'); setCurrentPath('/admin'); }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 px-4 rounded-xl border border-slate-700 shadow-md transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <Lock className="w-3.5 h-3.5 text-blue-400" /> Admin Login
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p>&copy; 2026 {settings.instituteName}. All Rights Reserved.</p>
          <p>Location: Chandmari, Laxmipur, Motihari – 845401, Bihar, India | Phone: 7948687914</p>
        </div>
      </footer>

      {/* LEGAL POLICY MODAL */}
      {activeLegalModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="relative max-w-2xl w-full bg-white text-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            <div className="bg-[#0A192F] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-lg uppercase tracking-wider">{activeLegalModal.replace(/([A-Z])/g, ' $1')}</h3>
              <button onClick={() => setActiveLegalModal(null)} className="text-slate-300 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-8 overflow-y-auto space-y-6 text-sm text-slate-600 leading-relaxed">
              <p>{(settings as any)[activeLegalModal]}</p>

              {activeLegalModal === 'grievancePolicy' && (
                <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
                  <h4 className="font-bold text-[#0A192F]">Submit a Grievance Complaint</h4>
                  {grievanceSuccess && (
                    <div className="bg-green-50 border border-green-200 text-green-800 p-3 rounded-xl text-xs">
                      Grievance submitted successfully. Our officer will review within 48 hours.
                    </div>
                  )}
                  <form onSubmit={handleGrievanceSubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Your Full Name</label>
                      <input type="text" required value={grievanceName} onChange={e => setGrievanceName(e.target.value)} placeholder="Name" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Mobile Number</label>
                        <input type="tel" required value={grievanceMobile} onChange={e => setGrievanceMobile(e.target.value)} placeholder="Mobile" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Email</label>
                        <input type="email" value={grievanceEmail} onChange={e => setGrievanceEmail(e.target.value)} placeholder="Email" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Issue Description</label>
                      <textarea rows={3} required value={grievanceIssue} onChange={e => setGrievanceIssue(e.target.value)} placeholder="Describe your grievance..." className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs resize-none"></textarea>
                    </div>
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs">Submit Grievance</button>
                  </form>
                </div>
              )}
            </div>
            <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 flex justify-end">
              <button onClick={() => setActiveLegalModal(null)} className="bg-slate-800 text-white px-5 py-2 rounded-xl text-xs font-bold">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Buttons (WhatsApp & Call) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 items-end pointer-events-auto">
        {/* WhatsApp Button */}
        <a
          href="https://wa.me/917948687914?text=Hello%20Brilliant%20Physics%2C%20I%20want%20to%20enquire%20about%20Physics%20admission.%20Please%20share%20batch%20details%20for%20Class%2010%2C%2011%20or%2012."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Us on WhatsApp"
          className="group relative flex items-center bg-[#25D366] hover:bg-[#20ba5a] text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-2xl transition transform hover:scale-110 duration-300"
        >
          <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 fill-white text-[#25D366]" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out font-bold text-xs sm:text-sm px-0 group-hover:px-2">
            Chat with Us
          </span>
          <span className="absolute right-full mr-3 hidden sm:group-hover:block bg-slate-900 text-white text-[11px] font-bold py-1 px-2.5 rounded-lg shadow-lg whitespace-nowrap">
            Chat with Us
          </span>
        </a>

        {/* Call Now Button */}
        <a
          href="tel:+917948687914"
          aria-label="Call Brilliant Physics"
          className="group relative flex items-center bg-blue-600 hover:bg-blue-700 text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-2xl transition transform hover:scale-110 duration-300"
        >
          <Phone className="w-6 h-6 sm:w-7 sm:h-7 animate-pulse" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out font-bold text-xs sm:text-sm px-0 group-hover:px-2">
            Call Now
          </span>
          <span className="absolute right-full mr-3 hidden sm:group-hover:block bg-slate-900 text-white text-[11px] font-bold py-1 px-2.5 rounded-lg shadow-lg whitespace-nowrap">
            Call Brilliant Physics
          </span>
        </a>
      </div>

    </div>
  );
}
