import React, { useState, useEffect } from 'react';
import { UserProfile, ResumeData, CreditTransaction, PersonalInfo } from './types';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { ResumeEditor } from './components/ResumeEditor';
import { BillingModal } from './components/BillingModal';
import { ReauthPrompt } from './components/ReauthPrompt';
import { storage } from './utils/storage';
import { ImportedResumeData } from './utils/resumeImport';
import { fetchEntitlement, consumeCredit, apiConfigured, Entitlement } from './utils/api';

const emptyPersonalInfo = (email: string, name: string): PersonalInfo => ({
  fullName: name,
  dob: '',
  email,
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  website: '',
  jobTitle: '',
  summary: '',
});

const ID_TOKEN_KEY = 'zhynor_id_token';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);
  const [showBilling, setShowBilling] = useState(false);
  const [needsReauth, setNeedsReauth] = useState(false);

  useEffect(() => {
    const loadedUser = storage.read<UserProfile | null>(storage.keys.user, null);
    setUser(loadedUser);
    setResumes(storage.read(storage.keys.resumes, []));
    setTransactions(storage.read(storage.keys.transactions, []));

    const savedToken = storage.read<string | null>(ID_TOKEN_KEY, null);
    if (loadedUser && savedToken && apiConfigured()) {
      setIdToken(savedToken);
      syncEntitlementFromServer(loadedUser, savedToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncUser = (updatedUser: UserProfile | null) => {
    setUser(updatedUser);
    if (updatedUser) storage.write(storage.keys.user, updatedUser);
    else storage.remove(storage.keys.user);
  };
  const syncResumes = (updated: ResumeData[]) => {
    setResumes(updated);
    storage.write(storage.keys.resumes, updated);
  };
  const syncTransactions = (updated: CreditTransaction[]) => {
    setTransactions(updated);
    storage.write(storage.keys.transactions, updated);
  };

  // Credits/Premium shown in the UI always come from this — never from a
  // value the frontend invented itself. If the server can't be reached or
  // the token is stale, we fall back to the last-known server response
  // (cached in the user object) rather than trusting anything else.
  const syncEntitlementFromServer = async (forUser: UserProfile, token: string) => {
    try {
      const ent: Entitlement = await fetchEntitlement(token);
      syncUser({ ...forUser, isPremium: ent.premium, credits: ent.credits });
      setNeedsReauth(false);
    } catch (err: any) {
      if (err?.message === 'invalid-id-token' || err?.status === 401) {
        setIdToken(null);
        storage.remove(ID_TOKEN_KEY);
        setNeedsReauth(true);
      }
    }
  };

  // --- Auth ---
  const handleGoogleSignIn = (name: string, email: string, photoURL?: string, googleIdToken?: string) => {
    const allUsersRaw = storage.read<UserProfile[]>('zhynor_all_users', []);
    const existing = allUsersRaw.find((u) => u.email.toLowerCase() === email.toLowerCase());

    const profile: UserProfile = existing || {
      id: `user-${Math.random().toString(36).slice(2, 9)}`,
      name,
      email,
      photoURL,
      credits: 0,
      isPremium: false,
      isGoogleVerified: !!googleIdToken,
    };
    if (photoURL) profile.photoURL = photoURL;
    profile.name = name;
    profile.isGoogleVerified = !!googleIdToken;

    if (!existing) {
      storage.write('zhynor_all_users', [...allUsersRaw, profile]);
    } else {
      storage.write(
        'zhynor_all_users',
        allUsersRaw.map((u) => (u.email.toLowerCase() === email.toLowerCase() ? profile : u))
      );
    }

    syncUser(profile);
    setNeedsReauth(false);

    if (googleIdToken) {
      setIdToken(googleIdToken);
      storage.write(ID_TOKEN_KEY, googleIdToken);
      if (apiConfigured()) syncEntitlementFromServer(profile, googleIdToken);
    }
  };

  const handleSignOut = () => {
    syncUser(null);
    setIdToken(null);
    storage.remove(ID_TOKEN_KEY);
    setActiveResumeId(null);
  };

  // --- Limits ---
  const checkResumeLimit = (): boolean => {
    if (!user) return false;
    const userResumeCount = resumes.filter((r) => r.personalInfo.email.toLowerCase() === user.email.toLowerCase()).length;
    const maxAllowed = user.isPremium ? 4 * Math.max(1, transactions.filter((t) => t.status === 'success').length) : 1;

    if (userResumeCount >= maxAllowed) {
      alert(
        user.isPremium
          ? `You've reached your current limit of ${maxAllowed} resumes. Buy another ₹49 pack for 4 more.`
          : `Free accounts can build 1 resume. Downloading it (PDF or DOCX) requires a ₹49 Premium pack.`
      );
      setShowBilling(true);
      return false;
    }
    return true;
  };

  // The one gate that actually decides whether a download is allowed. This
  // is a server round-trip on every single export, not a local flag — a
  // user editing `isPremium` in devtools or localStorage changes nothing,
  // because this call re-checks (and atomically decrements) the real
  // server-side ledger every time.
  const handleConsumeCredit = async (): Promise<boolean> => {
    if (!user) return false;
    if (!apiConfigured()) {
      alert('Payments aren\u2019t connected on this deployment yet — see /worker/README.md to enable downloads.');
      return false;
    }
    if (!idToken) {
      setNeedsReauth(true);
      return false;
    }
    try {
      const res = await consumeCredit(idToken);
      if (res.success) {
        syncUser({ ...user, isPremium: res.premium, credits: res.credits });
        return true;
      }
      syncUser({ ...user, isPremium: res.premium, credits: res.credits });
      alert('Out of download credits. Buy another ₹49 pack for 4 more.');
      setShowBilling(true);
      return false;
    } catch (err: any) {
      if (err?.status === 401) {
        setIdToken(null);
        storage.remove(ID_TOKEN_KEY);
        setNeedsReauth(true);
      } else {
        alert('Could not verify your download credits right now. Please try again.');
      }
      return false;
    }
  };

  // --- Resume CRUD ---
  const handleCreateResume = (title: string, templateId: string, personalInfo: PersonalInfo) => {
    if (!checkResumeLimit()) return;
    const newResume: ResumeData = {
      id: Math.random().toString(36).slice(2, 9),
      title,
      templateId,
      personalInfo,
      experiences: [],
      educations: [],
      projects: [],
      skills: [],
      languages: [],
      leadershipActivities: [],
      customSections: [],
      sectionOrder: ['summary', 'experiences', 'educations', 'projects', 'skills', 'languages', 'leadershipActivities'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    syncResumes([...resumes, newResume]);
    setActiveResumeId(newResume.id);
  };

  const handleImportResume = (importedData: ImportedResumeData) => {
    if (!checkResumeLimit() || !user) return;
    const newResume: ResumeData = {
      id: Math.random().toString(36).slice(2, 9),
      title: 'Imported Resume',
      templateId: 'ats-pro',
      personalInfo: { ...emptyPersonalInfo(user.email, user.name), ...importedData.personalInfo },
      experiences: importedData.experiences || [],
      educations: [],
      projects: [],
      skills: importedData.skills || [],
      languages: [],
      leadershipActivities: [],
      customSections: [],
      sectionOrder: ['summary', 'experiences', 'educations', 'projects', 'skills', 'languages'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    syncResumes([...resumes, newResume]);
    setActiveResumeId(newResume.id);
  };

  const handleSaveResume = (updated: ResumeData) => {
    const withDate = { ...updated, updatedAt: new Date().toISOString() };
    syncResumes(resumes.map((r) => (r.id === updated.id ? withDate : r)));
  };

  const handleDuplicateResume = (toDuplicate: ResumeData) => {
    if (!checkResumeLimit()) return;
    const copy: ResumeData = {
      ...toDuplicate,
      id: Math.random().toString(36).slice(2, 9),
      title: `${toDuplicate.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    syncResumes([...resumes, copy]);
  };

  const handleDeleteResume = (resumeId: string) => {
    syncResumes(resumes.filter((r) => r.id !== resumeId));
    if (activeResumeId === resumeId) setActiveResumeId(null);
  };

  // --- Billing ---
  // `entitlement` here is exactly what the server returned after
  // re-verifying the Razorpay signature — this function never invents or
  // trusts a client-computed credits/premium value.
  const handleUpgradeSuccess = (entitlement: Entitlement, reference: string) => {
    if (!user) return;
    const newTrans: CreditTransaction = {
      id: `txn-${Math.random().toString(36).slice(2, 8)}`,
      userId: user.id,
      amount: 49,
      credits: 4,
      status: 'success',
      method: 'razorpay',
      reference,
      timestamp: new Date().toISOString(),
    };
    syncTransactions([...transactions, newTrans]);
    syncUser({ ...user, isPremium: entitlement.premium, credits: entitlement.credits });
    setShowBilling(false);
  };

  // --- Render ---
  const renderView = () => {
    if (!user) return <LandingPage onSignIn={handleGoogleSignIn} />;

    const userResumes = resumes.filter((r) => r.personalInfo.email.toLowerCase() === user.email.toLowerCase());

    if (activeResumeId) {
      const activeResume = resumes.find((r) => r.id === activeResumeId);
      if (activeResume) {
        return (
          <ResumeEditor
            initialResume={activeResume}
            isPremium={user.isPremium}
            credits={user.credits}
            onSave={handleSaveResume}
            onDuplicate={handleDuplicateResume}
            onClose={() => setActiveResumeId(null)}
            onTriggerPremium={() => setShowBilling(true)}
            onConsumeCredit={handleConsumeCredit}
          />
        );
      }
    }

    return (
      <Dashboard
        user={user}
        resumes={userResumes}
        onSelectResume={(id) => setActiveResumeId(id)}
        onCreateResume={handleCreateResume}
        onImportResume={handleImportResume}
        onDeleteResume={handleDeleteResume}
        onDuplicateResume={handleDuplicateResume}
        onSignOut={handleSignOut}
        onTriggerPremium={() => setShowBilling(true)}
      />
    );
  };

  return (
    <div className="w-full h-screen flex flex-col bg-slate-50">
      {renderView()}
      {showBilling && user && (
        <BillingModal
          user={user}
          idToken={idToken}
          onClose={() => setShowBilling(false)}
          onUpgradeSuccess={handleUpgradeSuccess}
        />
      )}
      {needsReauth && user && (
        <ReauthPrompt
          onSignedIn={(name, email, photoURL, token) => handleGoogleSignIn(name, email, photoURL, token)}
          onDismiss={() => setNeedsReauth(false)}
        />
      )}
    </div>
  );
}
