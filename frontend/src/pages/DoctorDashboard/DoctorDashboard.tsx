import { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import {
  Camera, Upload, ScanFace, CheckCircle2, XCircle,
  User, Phone, Send, RefreshCw, X, AlertCircle,
  FileText, Shield, MapPin, Loader, Fingerprint, Search, FolderOpen,
  Smartphone, MessageSquare
} from 'lucide-react';

import Card from '../../components/Card';
import { api } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

type MatchedPatient = {
  patientId: string;
  fullName: string;
  age: string;
  gender: string;
  bloodGroup: string;
  emergencyContact1Name: string;
  emergencyContact1Phone: string;
  hospitalRegistered: string;
  address: string;
  allergies: string;
  identityMarks?: string;
  chronicConditions?: string;
  medicalHistory?: string;
};

type RecordFile = { name: string; type: string; sizeKB: number; uploaded: string };

type ScanState = 'idle' | 'camera' | 'scanning' | 'matched' | 'not_found';
type AlertState = 'idle' | 'locating' | 'sending' | 'sent' | 'failed';
type ActiveTab = 'face' | 'identity';

export default function DoctorDashboard() {
  const [activeTab, setActiveTab]       = useState<ActiveTab>('face');
  const [scanState, setScanState]       = useState<ScanState>('idle');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [matchedPatient, setMatchedPatient] = useState<MatchedPatient | null>(null);
  const [errorMsg, setErrorMsg]         = useState('');
  const [alertState, setAlertState]     = useState<AlertState>('idle');
  const [alertResult, setAlertResult]   = useState<any>(null);
  const [channel, setChannel]           = useState<'telegram' | 'sms' | 'auto' | 'whatsapp'>('telegram');
  const [gpsCoords, setGpsCoords]       = useState<{lat:number,lng:number}|null>(null);

  const [recordFiles, setRecordFiles]   = useState<RecordFile[] | null>(null);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  // ── Fetch records summary whenever a patient is identified ───────
  useEffect(() => {
    if (!matchedPatient) { setRecordFiles(null); return; }
    setRecordsLoading(true);
    api.get(`/api/patient/${matchedPatient.patientId}/records/summary`)
      .then(r => setRecordFiles(r.data.records))
      .catch(() => setRecordFiles([]))
      .finally(() => setRecordsLoading(false));
  }, [matchedPatient]);

  // ── Identity Marks Search ────────────────────────────────────────
  const [identityQuery, setIdentityQuery] = useState('');
  const [identitySearching, setIdentitySearching] = useState(false);
  const [identityMatches, setIdentityMatches] = useState<MatchedPatient[]>([]);
  const [identityError, setIdentityError] = useState('');

  const searchByIdentityMarks = async () => {
    if (!identityQuery.trim()) return;
    setIdentitySearching(true);
    setIdentityMatches([]);
    setIdentityError('');
    setMatchedPatient(null);
    try {
      const res = await api.get('/api/patient/search', { params: { q: identityQuery, field: 'identityMarks' } });
      const patients: MatchedPatient[] = res.data.patients || [];
      if (patients.length === 0) {
        setIdentityError('No patients found matching those identity marks.');
      } else if (patients.length === 1) {
        setMatchedPatient(patients[0]);
      } else {
        setIdentityMatches(patients);
      }
    } catch {
      setIdentityError('Search failed. Please try again.');
    } finally {
      setIdentitySearching(false);
    }
  };

  const resetIdentity = () => {
    setIdentityQuery(''); setIdentityMatches([]); setIdentityError('');
    setMatchedPatient(null); setAlertState('idle'); setAlertResult(null); setGpsCoords(null);
    setRecordFiles(null);
  };

  // ── Webcam capture ───────────────────────────────────────────────
  const captureFromCamera = useCallback(() => {
    const img = webcamRef.current?.getScreenshot();
    if (img) { setCapturedImage(img); setScanState('scanning'); runFaceMatch(img); }
  }, [webcamRef]);

  // ── File upload ──────────────────────────────────────────────────
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = ev.target?.result as string;
      setCapturedImage(img); setScanState('scanning'); runFaceMatch(img);
    };
    reader.readAsDataURL(file);
  };

  // ── Face match ───────────────────────────────────────────────────
  const runFaceMatch = async (imageB64: string) => {
    setErrorMsg('');
    try {
      const res = await api.post('/api/face/recognition', { faceImage: imageB64 });
      if (res.data.status === 'matched' && res.data.patient) {
        setMatchedPatient(res.data.patient);
        setScanState('matched');
      } else {
        setScanState('not_found');
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Face match failed');
      setScanState('not_found');
    }
  };

  // ── Send live location alert ─────────────────────────────────────
  const sendLiveAlert = () => {
    if (!matchedPatient) return;
    setAlertState('locating');
    setAlertResult(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGpsCoords({ lat, lng });
        setAlertState('sending');

        try {
          const res = await api.post('/send-alert', {
            patientId:  matchedPatient.patientId,
            latitude:   lat,
            longitude:  lng,
            staffName:  'On-Duty Doctor',
            staffPhone: 'N/A',
            channel:    channel,
          });
          setAlertResult(res.data);
          setAlertState('sent');
        } catch (err: any) {

          setAlertResult({ error: err?.response?.data?.message || 'Failed to send alert' });
          setAlertState('failed');
        }
      },
      (err) => {
        setAlertResult({ error: 'GPS access denied: ' + err.message });
        setAlertState('failed');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const reset = () => {
    setScanState('idle'); setCapturedImage(null);
    setMatchedPatient(null); setErrorMsg('');
    setAlertState('idle'); setAlertResult(null); setGpsCoords(null);
    setRecordFiles(null);
  };

  const resetAll = () => { reset(); resetIdentity(); };

  const row = (label: string, value: string, color?: string) => (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.05)', fontSize:13 }}>
      <span style={{ color:'#6b7280' }}>{label}</span>
      <span style={{ color: color || '#f1f5f9', fontWeight:500, textAlign:'right', maxWidth:'60%' }}>{value || '—'}</span>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24, paddingBottom:48 }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ margin:0, fontSize:26, fontWeight:700, color:'#fff', letterSpacing:'-0.02em' }}>Doctor Workspace</h1>
          <p style={{ margin:'5px 0 0', fontSize:13, color:'#6b7280' }}>Identify patients via face scan or identity marks → retrieve records → send live alert</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 14px', borderRadius:12, background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.2)', fontSize:12, color:'#22c55e' }}>
          <span style={{ width:7, height:7, borderRadius:'50%', background:'#22c55e', boxShadow:'0 0 6px #22c55e', display:'inline-block', animation:'pulse 1.2s infinite' }} />
          Patient ID System Active
        </div>
      </div>

      {/* ── TABS ── */}
      <div style={{ display:'flex', gap:8 }}>
        {([['face', ScanFace, 'Face Scan'], ['identity', Fingerprint, 'Identity Marks']] as const).map(([tab, Icon, label]) => (
          <button key={tab} onClick={() => { setActiveTab(tab); resetAll(); }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 20px', borderRadius:12, cursor:'pointer', fontSize:13, fontWeight:600, transition:'all 0.2s',
              background: activeTab === tab ? (tab === 'face' ? 'rgba(59,130,246,0.15)' : 'rgba(168,85,247,0.15)') : 'rgba(255,255,255,0.04)',
              color: activeTab === tab ? (tab === 'face' ? '#60a5fa' : '#c084fc') : '#6b7280',
              border: `1px solid ${activeTab === tab ? (tab === 'face' ? 'rgba(59,130,246,0.3)' : 'rgba(168,85,247,0.3)') : 'rgba(255,255,255,0.06)'}`,
            }}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

        {/* ── LEFT: SCANNER / IDENTITY SEARCH ── */}
        <Card>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20, paddingBottom:16, borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ width:40, height:40, borderRadius:12, background: activeTab === 'face' ? 'rgba(59,130,246,0.1)' : 'rgba(168,85,247,0.1)', border: activeTab === 'face' ? '1px solid rgba(59,130,246,0.2)' : '1px solid rgba(168,85,247,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              {activeTab === 'face' ? <ScanFace size={18} color="#3b82f6" /> : <Fingerprint size={18} color="#a855f7" />}
            </div>
            <div>
              <h3 style={{ fontSize:15, fontWeight:600, color:'#fff', margin:0 }}>{activeTab === 'face' ? 'Patient Face Scanner' : 'Search by Identity Marks'}</h3>
              <p style={{ fontSize:12, color:'#6b7280', margin:0 }}>{activeTab === 'face' ? 'Camera or upload to identify patient' : 'Search by scars, moles, tattoos, birthmarks…'}</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {activeTab === 'face' && scanState === 'idle' && (
              <motion.div key="idle" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <div style={{ height:200, borderRadius:16, background:'rgba(255,255,255,0.02)', border:'1px dashed rgba(255,255,255,0.08)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10 }}>
                  <div style={{ width:60, height:60, borderRadius:'50%', background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <ScanFace size={26} color="#3b82f6" />
                  </div>
                  <p style={{ fontSize:13, color:'#6b7280', margin:0 }}>No scan active</p>
                </div>
                <button onClick={() => setScanState('camera')}
                  style={{ width:'100%', padding:'12px', borderRadius:12, background:'linear-gradient(135deg,#3b82f6,#2563eb)', border:'none', color:'#fff', fontSize:14, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                  <Camera size={16} /> Open Camera
                </button>
                <button onClick={() => uploadRef.current?.click()}
                  style={{ width:'100%', padding:'12px', borderRadius:12, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#9ca3af', fontSize:14, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                  <Upload size={16} /> Upload Photo
                </button>
                <input ref={uploadRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleFileUpload} />
              </motion.div>
            )}

            {activeTab === 'face' && scanState === 'camera' && (
              <motion.div key="camera" initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }} style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <div style={{ position:'relative', borderRadius:16, overflow:'hidden', border:'1px solid rgba(255,255,255,0.08)' }}>
                  <Webcam ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={{ facingMode:'user', width:480, height:300 }} style={{ width:'100%', display:'block' }} />
                  <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
                    <div style={{ width:130, height:160, border:'2px solid rgba(59,130,246,0.7)', borderRadius:'50%', boxShadow:'0 0 0 9999px rgba(0,0,0,0.35)' }} />
                  </div>
                  <button onClick={() => setScanState('idle')} style={{ position:'absolute', top:10, right:10, width:28, height:28, borderRadius:'50%', background:'rgba(0,0,0,0.6)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <X size={13} color="#fff" />
                  </button>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  <button onClick={() => setScanState('idle')} style={{ padding:'11px', borderRadius:11, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#9ca3af', fontSize:13, fontWeight:600, cursor:'pointer' }}>Cancel</button>
                  <button onClick={captureFromCamera} style={{ padding:'11px', borderRadius:11, background:'linear-gradient(135deg,#3b82f6,#2563eb)', border:'none', color:'#fff', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                    <Camera size={14} /> Capture & Scan
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'face' && scanState === 'scanning' && (
              <motion.div key="scanning" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16, padding:'40px 0' }}>
                {capturedImage && <img src={capturedImage} alt="Scanning" style={{ width:90, height:90, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(59,130,246,0.4)', opacity:0.7 }} />}
                <div style={{ width:36, height:36, border:'3px solid rgba(59,130,246,0.2)', borderTop:'3px solid #3b82f6', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
                <p style={{ fontSize:13, color:'#9ca3af', margin:0 }}>Matching face against database...</p>
              </motion.div>
            )}

            {activeTab === 'face' && scanState === 'not_found' && (
              <motion.div key="notfound" initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:14, padding:'32px 0' }}>
                {capturedImage && <img src={capturedImage} alt="Not found" style={{ width:80, height:80, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(239,68,68,0.4)' }} />}
                <div style={{ width:48, height:48, borderRadius:'50%', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <XCircle size={24} color="#ef4444" />
                </div>
                <div style={{ textAlign:'center' }}>
                  <p style={{ fontSize:14, fontWeight:600, color:'#f87171', margin:0 }}>No Match Found</p>
                  <p style={{ fontSize:12, color:'#6b7280', margin:'5px 0 0' }}>{errorMsg || 'Patient not registered in the system'}</p>
                </div>
                <button onClick={reset} style={{ padding:'9px 22px', borderRadius:10, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#9ca3af', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
                  <RefreshCw size={13} /> Try Again
                </button>
              </motion.div>
            )}

            {activeTab === 'face' && scanState === 'matched' && capturedImage && (
              <motion.div key="matched" initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:14 }}>
                <div style={{ position:'relative' }}>
                  <img src={capturedImage} alt="Matched" style={{ width:96, height:96, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(34,197,94,0.5)' }} />
                  <div style={{ position:'absolute', bottom:2, right:2, width:26, height:26, borderRadius:'50%', background:'#22c55e', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <CheckCircle2 size={15} color="#fff" />
                  </div>
                </div>
                <div style={{ textAlign:'center' }}>
                  <p style={{ fontSize:14, fontWeight:700, color:'#22c55e', margin:0 }}>Patient Identified</p>
                  <p style={{ fontSize:12, color:'#6b7280', margin:'4px 0 0' }}>Records loaded on the right</p>
                </div>
                <button onClick={reset} style={{ padding:'8px 20px', borderRadius:10, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#9ca3af', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
                  <RefreshCw size={12} /> Scan New Patient
                </button>
              </motion.div>
            )}

            {/* ── IDENTITY MARKS TAB ── */}
            {activeTab === 'identity' && (
              <motion.div key="identity" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} style={{ display:'flex', flexDirection:'column', gap:14 }}>
                <div style={{ display:'flex', gap:8 }}>
                  <input
                    value={identityQuery}
                    onChange={e => setIdentityQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && searchByIdentityMarks()}
                    placeholder="e.g. scar on left chin, mole, tattoo…"
                    style={{ flex:1, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 14px', fontSize:13, color:'#f1f5f9', outline:'none' }}
                  />
                  <button onClick={searchByIdentityMarks} disabled={identitySearching}
                    style={{ padding:'10px 16px', borderRadius:10, background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.3)', color:'#c084fc', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
                    {identitySearching ? <Loader size={14} style={{ animation:'spin 0.8s linear infinite' }} /> : <Search size={14} />}
                    Search
                  </button>
                </div>

                {identityError && (
                  <div style={{ padding:12, borderRadius:10, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', fontSize:13, color:'#f87171', display:'flex', alignItems:'center', gap:8 }}>
                    <XCircle size={14} /> {identityError}
                  </div>
                )}

                {/* Multi-match list */}
                {identityMatches.length > 1 && (
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    <p style={{ fontSize:12, color:'#6b7280', margin:0 }}>{identityMatches.length} patients matched — select one to view full record:</p>
                    {identityMatches.map(p => (
                      <button key={p.patientId} onClick={() => { setMatchedPatient(p); setIdentityMatches([]); setAlertState('idle'); setAlertResult(null); setGpsCoords(null); }}
                        style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderRadius:12, background:'rgba(168,85,247,0.06)', border:'1px solid rgba(168,85,247,0.15)', cursor:'pointer', textAlign:'left', transition:'background 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(168,85,247,0.12)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(168,85,247,0.06)')}>
                        <div style={{ width:36, height:36, borderRadius:'50%', background:'rgba(168,85,247,0.15)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                          <User size={16} color="#a855f7" />
                        </div>
                        <div style={{ flex:1 }}>
                          <p style={{ fontSize:13, fontWeight:600, color:'#f1f5f9', margin:0 }}>{p.fullName}</p>
                          <p style={{ fontSize:11, color:'#6b7280', margin:'2px 0 0' }}>{p.patientId} · {p.identityMarks}</p>
                        </div>
                        <span style={{ padding:'3px 10px', borderRadius:6, background:'rgba(239,68,68,0.15)', fontSize:12, fontWeight:700, color:'#f87171' }}>{p.bloodGroup}</span>
                      </button>
                    ))}
                  </div>
                )}

                {matchedPatient && activeTab === 'identity' && (
                  <div style={{ padding:12, borderRadius:10, background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.2)', display:'flex', alignItems:'center', gap:8, fontSize:13, color:'#22c55e' }}>
                    <CheckCircle2 size={14} /> Patient record loaded on the right
                    <button onClick={resetIdentity} style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', color:'#6b7280', display:'flex', alignItems:'center', gap:4, fontSize:12 }}>
                      <RefreshCw size={11} /> New Search
                    </button>
                  </div>
                )}

                {!identityError && identityMatches.length === 0 && !matchedPatient && !identitySearching && (
                  <div style={{ height:140, borderRadius:14, background:'rgba(255,255,255,0.02)', border:'1px dashed rgba(255,255,255,0.07)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8 }}>
                    <Fingerprint size={28} color="#374151" />
                    <p style={{ fontSize:12, color:'#4b5563', margin:0 }}>Enter identity marks to search</p>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </Card>

        {/* ── RIGHT: PATIENT RECORD + ALERT ── */}
        <Card>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20, paddingBottom:16, borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ width:40, height:40, borderRadius:12, background:'rgba(34,197,94,0.1)', border:'1px solid rgba(34,197,94,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <User size={18} color="#22c55e" />
            </div>
            <div>
              <h3 style={{ fontSize:15, fontWeight:600, color:'#fff', margin:0 }}>Patient Medical Record</h3>
              <p style={{ fontSize:12, color:'#6b7280', margin:0 }}>Retrieved via face identification</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!matchedPatient ? (
              <motion.div key="empty" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'48px 0', gap:12 }}>
                <div style={{ width:52, height:52, borderRadius:'50%', background:'rgba(255,255,255,0.03)', border:'1px dashed rgba(255,255,255,0.08)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <FileText size={22} color="#374151" />
                </div>
                <p style={{ fontSize:13, color:'#4b5563', margin:0 }}>{activeTab === 'face' ? 'Scan a patient face to retrieve records' : 'Search by identity marks to retrieve records'}</p>
              </motion.div>
            ) : (
              <motion.div key="patient" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>

                {/* Name + ID + Blood */}
                <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16, padding:14, background:'rgba(34,197,94,0.06)', border:'1px solid rgba(34,197,94,0.15)', borderRadius:14 }}>
                  <div style={{ width:44, height:44, borderRadius:'50%', background:'rgba(34,197,94,0.15)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <User size={20} color="#22c55e" />
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ fontSize:17, fontWeight:700, color:'#fff', margin:0 }}>{matchedPatient.fullName}</p>
                    <p style={{ fontSize:11, color:'#6b7280', margin:'3px 0 0', fontFamily:'monospace' }}>{matchedPatient.patientId}</p>
                  </div>
                  <div style={{ padding:'4px 12px', borderRadius:8, background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', fontSize:13, fontWeight:700, color:'#f87171' }}>
                    {matchedPatient.bloodGroup}
                  </div>
                </div>

                {row('Age / Gender', `${matchedPatient.age} yrs / ${matchedPatient.gender}`)}
                {row('Allergies', matchedPatient.allergies || 'None', matchedPatient.allergies && matchedPatient.allergies !== 'None' ? '#fbbf24' : '#22c55e')}
                {row('Hospital', matchedPatient.hospitalRegistered)}
                {row('Address', matchedPatient.address)}

                {/* Emergency Contact */}
                <div style={{ marginTop:14, padding:14, background:'rgba(59,130,246,0.06)', border:'1px solid rgba(59,130,246,0.15)', borderRadius:12 }}>
                  <p style={{ fontSize:11, fontWeight:600, color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.08em', margin:'0 0 8px' }}>Emergency Contact</p>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <Phone size={13} color="#3b82f6" />
                      <span style={{ fontSize:13, fontWeight:600, color:'#f1f5f9' }}>{matchedPatient.emergencyContact1Name}</span>
                    </div>
                    <span style={{ fontSize:13, color:'#9ca3af', fontFamily:'monospace' }}>{matchedPatient.emergencyContact1Phone}</span>
                  </div>
                </div>

                {/* Allergy warning */}
                {matchedPatient.allergies && matchedPatient.allergies !== 'None' && (
                  <div style={{ marginTop:10, padding:12, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)', borderRadius:12, display:'flex', alignItems:'flex-start', gap:10 }}>
                    <AlertCircle size={14} color="#f59e0b" style={{ marginTop:1, flexShrink:0 }} />
                    <div>
                      <p style={{ fontSize:12, fontWeight:600, color:'#fbbf24', margin:0 }}>Allergy Alert</p>
                      <p style={{ fontSize:12, color:'#9ca3af', margin:'2px 0 0' }}>{matchedPatient.allergies}</p>
                    </div>
                  </div>
                )}

                {/* ── Uploaded Reports Summary ── */}
                <div style={{ marginTop:14, padding:14, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                    <FolderOpen size={13} color="#6b7280" />
                    <p style={{ fontSize:11, fontWeight:600, color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.08em', margin:0 }}>Uploaded Reports</p>
                    {recordsLoading && <Loader size={11} color="#6b7280" style={{ animation:'spin 0.8s linear infinite', marginLeft:'auto' }} />}
                  </div>

                  {!recordsLoading && recordFiles !== null && recordFiles.length === 0 && (
                    <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 0', fontSize:12, color:'#4b5563' }}>
                      <FileText size={14} color="#374151" />
                      No records uploaded for this patient
                    </div>
                  )}

                  {!recordsLoading && recordFiles && recordFiles.length > 0 && (
                    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                      {recordFiles.map(f => (
                        <div key={f.name} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.05)' }}>
                          <div style={{ width:28, height:28, borderRadius:7, background:'rgba(59,130,246,0.12)', border:'1px solid rgba(59,130,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <FileText size={13} color="#60a5fa" />
                          </div>
                          <div style={{ flex:1, minWidth:0 }}>
                            <p style={{ fontSize:12, fontWeight:500, color:'#e2e8f0', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{f.name}</p>
                            <p style={{ fontSize:10, color:'#6b7280', margin:'2px 0 0' }}>{f.uploaded} · {f.sizeKB} KB</p>
                          </div>
                          <span style={{ padding:'2px 8px', borderRadius:5, background:'rgba(99,102,241,0.12)', border:'1px solid rgba(99,102,241,0.2)', fontSize:10, fontWeight:600, color:'#818cf8', flexShrink:0 }}>{f.type}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* GPS coords if acquired */}
                {gpsCoords && (
                  <div style={{ marginTop:10, padding:12, background:'rgba(59,130,246,0.06)', border:'1px solid rgba(59,130,246,0.15)', borderRadius:12, display:'flex', alignItems:'center', gap:10 }}>
                    <MapPin size={14} color="#3b82f6" />
                    <span style={{ fontSize:12, color:'#9ca3af', fontFamily:'monospace' }}>{gpsCoords.lat.toFixed(6)}, {gpsCoords.lng.toFixed(6)}</span>
                    <a href={`https://maps.google.com/?q=${gpsCoords.lat},${gpsCoords.lng}`} target="_blank" rel="noreferrer"
                      style={{ marginLeft:'auto', fontSize:12, color:'#3b82f6', textDecoration:'none', fontWeight:500 }}>View ↗</a>
                  </div>
                )}

                {/* Alert result */}
                {alertResult && (
                  <div style={{ marginTop:10, padding:12, background: alertState === 'sent' ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${alertState === 'sent' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`, borderRadius:12 }}>
                    <p style={{ fontSize:12, fontWeight:600, color: alertState === 'sent' ? '#22c55e' : '#f87171', margin:0 }}>
                      {alertState === 'sent'
                        ? `✓ Alert + Live Location sent via ${alertResult.channel || 'Channel'} to ${matchedPatient.emergencyContact1Name} (${matchedPatient.emergencyContact1Phone})`
                        : `✗ ${alertResult.error}`}
                    </p>
                    {alertResult.fallbackTriggered && (
                      <p style={{ fontSize:11, color:'#f59e0b', margin:'4px 0 0', fontWeight:500 }}>
                        ⚠️ {alertResult.fallbackReason || 'WhatsApp token expired/failed — automatically fell back to SMS!'}
                      </p>
                    )}
                    {alertState === 'sent' && alertResult.locationMessageId && (
                      <p style={{ fontSize:10, color:'#6b7280', margin:'4px 0 0', fontFamily:'monospace' }}>
                        📍 Location ID: {alertResult.locationMessageId}
                      </p>
                    )}
                    {alertState === 'sent' && alertResult.messageId && (
                      <p style={{ fontSize:10, color:'#6b7280', margin:'2px 0 0', fontFamily:'monospace' }}>
                        💬 Message ID: {alertResult.messageId}
                      </p>
                    )}
                  </div>
                )}

                {/* Channel Selector */}
                <div style={{ marginTop:14, padding:12, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:12 }}>
                  <p style={{ fontSize:11, fontWeight:600, color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.08em', margin:'0 0 8px' }}>Notification Channel</p>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:8 }}>
                    <button onClick={() => setChannel('telegram')}
                      style={{ padding:'6px 8px', borderRadius:8, fontSize:11, fontWeight:600, border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4,
                        background: channel === 'telegram' ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.03)',
                        color: channel === 'telegram' ? '#38bdf8' : '#9ca3af',
                        outline: channel === 'telegram' ? '1px solid rgba(56,189,248,0.4)' : '1px solid rgba(255,255,255,0.06)' }}>
                      <Send size={11} /> Telegram
                    </button>
                    <button onClick={() => setChannel('sms')}
                      style={{ padding:'6px 8px', borderRadius:8, fontSize:11, fontWeight:500, border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4,
                        background: channel === 'sms' ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.03)',
                        color: channel === 'sms' ? '#c084fc' : '#9ca3af',
                        outline: channel === 'sms' ? '1px solid rgba(168,85,247,0.4)' : '1px solid rgba(255,255,255,0.06)' }}>
                      <Smartphone size={11} /> SMS Direct
                    </button>
                    <button onClick={() => setChannel('auto')}
                      style={{ padding:'6px 8px', borderRadius:8, fontSize:11, fontWeight:500, border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4,
                        background: channel === 'auto' ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.03)',
                        color: channel === 'auto' ? '#60a5fa' : '#9ca3af',
                        outline: channel === 'auto' ? '1px solid rgba(59,130,246,0.4)' : '1px solid rgba(255,255,255,0.06)' }}>
                      <RefreshCw size={11} /> Auto
                    </button>
                    <button onClick={() => setChannel('whatsapp')}
                      style={{ padding:'6px 8px', borderRadius:8, fontSize:11, fontWeight:500, border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4,
                        background: channel === 'whatsapp' ? 'rgba(37,211,102,0.2)' : 'rgba(255,255,255,0.03)',
                        color: channel === 'whatsapp' ? '#25d366' : '#9ca3af',
                        outline: channel === 'whatsapp' ? '1px solid rgba(37,211,102,0.4)' : '1px solid rgba(255,255,255,0.06)' }}>
                      <MessageSquare size={11} /> WhatsApp
                    </button>
                  </div>
                </div>



                {/* Send Alert Button */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:16 }}>
                  <button onClick={sendLiveAlert} disabled={alertState === 'locating' || alertState === 'sending'}
                    style={{ padding:'12px', borderRadius:11, background: alertState === 'sent' ? 'rgba(34,197,94,0.15)' : 'rgba(37,211,102,0.1)', border: `1px solid ${alertState === 'sent' ? 'rgba(34,197,94,0.4)' : 'rgba(37,211,102,0.25)'}`, color: alertState === 'sent' ? '#22c55e' : '#25d366', fontSize:13, fontWeight:600, cursor: alertState === 'locating' || alertState === 'sending' ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all 0.2s', opacity: alertState === 'locating' || alertState === 'sending' ? 0.7 : 1 }}>
                    {alertState === 'locating' && <><Loader size={13} style={{ animation:'spin 0.8s linear infinite' }} /> Getting GPS...</>}
                    {alertState === 'sending'  && <><Loader size={13} style={{ animation:'spin 0.8s linear infinite' }} /> Sending...</>}
                    {alertState === 'sent'     && <><CheckCircle2 size={13} /> Alert Sent!</>}
                    {alertState === 'failed'   && <><XCircle size={13} /> Retry Alert</>}
                    {alertState === 'idle'     && <><Send size={13} /> Send Live Alert</>}
                  </button>
                  <button style={{ padding:'12px', borderRadius:11, background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.25)', color:'#60a5fa', fontSize:13, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                    <Shield size={13} /> Initiate Protocol
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </Card>

      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes spin  { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
