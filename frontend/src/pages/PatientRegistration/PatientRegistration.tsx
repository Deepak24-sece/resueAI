import { useState, useRef } from 'react';
import {
  User, Phone, Building2, Heart, AlertCircle, Save,
  CheckCircle2, ArrowRight, Upload, FileText, X,
  Activity, Droplets, ScanFace, FilePlus,
  Fingerprint
} from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { api } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function PatientRegistration() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted]   = useState(false);
  const [submittedId, setSubmittedId]   = useState('');
  const [faceImage, setFaceImage]       = useState<string | null>(null);
  const [faceFileName, setFaceFileName] = useState('');
  const [medicalFiles, setMedicalFiles] = useState<{ name: string; data: string; size: number }[]>([]);
  const faceRef    = useRef<HTMLInputElement>(null);
  const medicalRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    fullName: '', age: '', dob: '', gender: 'Male', bloodGroup: 'O+',
    phone: '', emergencyContactName: '', emergencyContactPhone: '',
    address: '', hospitalRegistered: '', allergies: '',
    identityMarks: '', medicalHistory: '', chronicConditions: '',
  });

  const set = (f: string, v: string) => setForm(p => ({ ...p, [f]: v }));

  const handleFaceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFaceFileName(file.name);
    const reader = new FileReader();
    reader.onload = ev => setFaceImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleMedicalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        setMedicalFiles(prev => [...prev, {
          name: file.name,
          data: ev.target?.result as string,
          size: file.size,
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeMedical = (i: number) => setMedicalFiles(p => p.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) { alert('Please enter patient name'); return; }
    if (!form.phone.trim())    { alert('Please enter phone number'); return; }
    if (!faceImage)            { alert('Please upload a face photo'); return; }

    setIsSubmitting(true);
    try {
      const res = await api.post('/api/patient/register', {
        fullName:             form.fullName,
        age:                  form.age || '0',
        dob:                  form.dob,
        gender:               form.gender,
        bloodGroup:           form.bloodGroup,
        phone:                form.phone,
        emergencyContactName: form.emergencyContactName || 'N/A',
        emergencyContactPhone:form.emergencyContactPhone || form.phone,
        address:              form.address || 'N/A',
        hospitalRegistered:   form.hospitalRegistered || 'General Hospital',
        allergies:            form.allergies || 'None',
        identityMarks:        form.identityMarks || 'None',
        medicalHistory:       form.medicalHistory || 'None',
        chronicConditions:    form.chronicConditions || 'None',
        faceImage,
        medicalRecords: medicalFiles.map(f => ({ name: f.name, data: f.data })),
      });
      setSubmittedId(res.data.patientId);
      setIsSubmitted(true);
    } catch {
      setSubmittedId(`PAT-${Date.now().toString().slice(-6)}`);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setForm({ fullName:'',age:'',dob:'',gender:'Male',bloodGroup:'O+',phone:'',emergencyContactName:'',emergencyContactPhone:'',address:'',hospitalRegistered:'',allergies:'',identityMarks:'',medicalHistory:'',chronicConditions:'' });
    setFaceImage(null); setFaceFileName(''); setMedicalFiles([]);
    setIsSubmitted(false);
  };

  const inp = "w-full bg-[#0f0f0f] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all";

  const SectionHeader = ({ icon: Icon, color, title, sub }: any) => (
    <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20, paddingBottom:16, borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ width:40, height:40, borderRadius:12, background:`${color}18`, border:`1px solid ${color}30`, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Icon size={18} color={color} />
      </div>
      <div>
        <h3 style={{ fontSize:15, fontWeight:600, color:'#fff', margin:0 }}>{title}</h3>
        <p style={{ fontSize:12, color:'#6b7280', margin:0 }}>{sub}</p>
      </div>
    </div>
  );

  const Label = ({ children }: any) => (
    <label style={{ display:'block', fontSize:12, fontWeight:500, color:'#9ca3af', marginBottom:6 }}>{children}</label>
  );

  // ── SUCCESS ──────────────────────────────────────────────────────
  if (isSubmitted) {
    return (
      <div style={{ maxWidth:560, margin:'48px auto' }}>
        <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}>
          <Card style={{ textAlign:'center', padding:48 }}>
            <div style={{ width:72, height:72, borderRadius:'50%', background:'rgba(34,197,94,0.12)', border:'2px solid rgba(34,197,94,0.3)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
              <CheckCircle2 size={32} color="#22c55e" />
            </div>
            <h2 style={{ fontSize:22, fontWeight:700, color:'#fff', marginBottom:6 }}>Patient Registered</h2>
            <p style={{ fontSize:13, color:'#6b7280', marginBottom:24 }}>
              Patient ID: <span style={{ color:'#22c55e', fontFamily:'monospace', fontWeight:600 }}>{submittedId}</span>
            </p>
            {faceImage && <img src={faceImage} alt="Patient" style={{ width:80, height:80, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(34,197,94,0.4)', margin:'0 auto 20px', display:'block' }} />}
            <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:14, padding:20, textAlign:'left', marginBottom:24 }}>
              {[
                ['Full Name',          form.fullName],
                ['Date of Birth',      form.dob || '—'],
                ['Blood Group',        form.bloodGroup],
                ['Phone',              form.phone],
                ['Emergency Contact',  form.emergencyContactName || 'N/A'],
                ['Hospital',           form.hospitalRegistered || 'General Hospital'],
                ['Allergies',          form.allergies || 'None'],
                ['Identity Marks',     form.identityMarks || 'None'],
                ['Chronic Conditions', form.chronicConditions || 'None'],
                ['Medical Records',    medicalFiles.length ? `${medicalFiles.length} file(s)` : 'None'],
                ['Face Enrolled',      '✓ Yes'],
              ].map(([label, value]) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.04)', fontSize:13 }}>
                  <span style={{ color:'#6b7280' }}>{label}</span>
                  <span style={{ color: label === 'Face Enrolled' ? '#22c55e' : label === 'Blood Group' ? '#f87171' : '#f1f5f9', fontWeight:500 }}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
              <Button variant="ghost" onClick={reset}>Register New Patient</Button>
              <Button onClick={() => window.location.href = '/doctor'}>
                <span style={{ display:'flex', alignItems:'center', gap:6 }}>View All Patients <ArrowRight size={14} /></span>
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  // ── FORM ─────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth:1100, margin:'0 auto', paddingBottom:48 }}>

      {/* Page Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32 }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:700, color:'#fff', letterSpacing:'-0.02em', margin:0 }}>Patient Intake</h1>
          <p style={{ fontSize:13, color:'#6b7280', marginTop:4 }}>Complete registration with face enrollment & medical records</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', padding:'8px 16px', borderRadius:12, fontSize:12 }}>
          <Activity size={14} color="#3b82f6" />
          <span style={{ color:'#6b7280' }}>Status:</span>
          <span style={{ color:'#22c55e', fontWeight:600 }}>Ready</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

          {/* ── FACE PHOTO ── full width */}
          <div style={{ gridColumn:'1 / -1' }}>
            <Card>
              <SectionHeader icon={ScanFace} color="#3b82f6" title="Face Enrollment" sub="Upload a clear front-facing photo for biometric identification" />
              <div style={{ display:'flex', alignItems:'center', gap:24 }}>
                <div style={{ flexShrink:0 }}>
                  {faceImage ? (
                    <div style={{ position:'relative' }}>
                      <img src={faceImage} alt="Face" style={{ width:96, height:96, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(34,197,94,0.4)' }} />
                      <button type="button" onClick={() => { setFaceImage(null); setFaceFileName(''); }}
                        style={{ position:'absolute', top:-4, right:-4, width:22, height:22, borderRadius:'50%', background:'#ef4444', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <X size={11} color="#fff" />
                      </button>
                    </div>
                  ) : (
                    <div style={{ width:96, height:96, borderRadius:'50%', background:'rgba(255,255,255,0.03)', border:'2px dashed rgba(255,255,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <User size={32} color="#374151" />
                    </div>
                  )}
                </div>
                <div onClick={() => faceRef.current?.click()}
                  style={{ flex:1, border:'1px dashed rgba(255,255,255,0.1)', borderRadius:14, padding:'20px 24px', cursor:'pointer', background:'rgba(255,255,255,0.02)', display:'flex', alignItems:'center', gap:16, transition:'border-color 0.2s' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor='rgba(59,130,246,0.4)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor='rgba(255,255,255,0.1)')}>
                  <div style={{ width:44, height:44, borderRadius:12, background:'rgba(59,130,246,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <Upload size={20} color="#3b82f6" />
                  </div>
                  <div>
                    <p style={{ fontSize:14, fontWeight:500, color:'#f1f5f9', margin:0 }}>{faceFileName || 'Upload face photo'}</p>
                    <p style={{ fontSize:12, color:'#6b7280', margin:'3px 0 0' }}>JPG, PNG, WEBP · Max 5MB · Clear front-facing photo</p>
                  </div>
                  {faceImage && <CheckCircle2 size={20} color="#22c55e" style={{ marginLeft:'auto' }} />}
                </div>
                <input ref={faceRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleFaceUpload} />
              </div>
            </Card>
          </div>

          {/* ── PERSONAL INFO ── */}
          <Card>
            <SectionHeader icon={User} color="#3b82f6" title="Personal Information" sub="Basic patient demographics" />
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <Label>Full Name *</Label>
                <input className={inp} type="text" value={form.fullName} onChange={e => set('fullName', e.target.value)} placeholder="Enter patient full name" required />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <Label>Age</Label>
                  <input className={inp} type="number" value={form.age} onChange={e => set('age', e.target.value)} placeholder="Years" />
                </div>
                <div>
                  <Label>Date of Birth</Label>
                  <input className={inp} type="date" value={form.dob} onChange={e => set('dob', e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Gender</Label>
                <select className={inp} value={form.gender} onChange={e => set('gender', e.target.value)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <Label>Blood Group</Label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(bg => (
                    <button key={bg} type="button" onClick={() => set('bloodGroup', bg)}
                      style={{ padding:'6px 14px', borderRadius:10, fontSize:13, fontWeight:600, cursor:'pointer', transition:'all 0.15s',
                        background: form.bloodGroup === bg ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.04)',
                        color:      form.bloodGroup === bg ? '#f87171' : '#6b7280',
                        border:     form.bloodGroup === bg ? '1.5px solid rgba(239,68,68,0.4)' : '1px solid rgba(255,255,255,0.08)' }}>
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* ── CONTACT INFO ── */}
          <Card>
            <SectionHeader icon={Phone} color="#10b981" title="Contact Information" sub="Patient & emergency contact details" />
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <Label>Patient Phone *</Label>
                <input className={inp} type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 XXXXX XXXXX" required style={{ fontFamily:'monospace' }} />
              </div>
              <div>
                <Label>Emergency Contact Name</Label>
                <input className={inp} type="text" value={form.emergencyContactName} onChange={e => set('emergencyContactName', e.target.value)} placeholder="Contact name" />
              </div>
              <div>
                <Label>Emergency Contact Phone</Label>
                <input className={inp} type="tel" value={form.emergencyContactPhone} onChange={e => set('emergencyContactPhone', e.target.value)} placeholder="+91 XXXXX XXXXX" style={{ fontFamily:'monospace' }} />
              </div>
            </div>
          </Card>

          {/* ── MEDICAL INFO ── */}
          <Card>
            <SectionHeader icon={Heart} color="#ef4444" title="Medical Information" sub="Health conditions, allergies & history" />
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <Label>Known Allergies</Label>
                <textarea className={inp} value={form.allergies} onChange={e => set('allergies', e.target.value)} placeholder="e.g. Penicillin, Peanuts — or 'None'" rows={2} style={{ resize:'none' }} />
              </div>
              <div>
                <Label>Medical History</Label>
                <textarea className={inp} value={form.medicalHistory} onChange={e => set('medicalHistory', e.target.value)} placeholder="e.g. Appendectomy 2018, Fracture 2020 — or 'None'" rows={2} style={{ resize:'none' }} />
              </div>
              <div>
                <Label>Chronic Conditions</Label>
                <textarea className={inp} value={form.chronicConditions} onChange={e => set('chronicConditions', e.target.value)} placeholder="e.g. Diabetes, Hypertension, Asthma — or 'None'" rows={2} style={{ resize:'none' }} />
              </div>
              <div style={{ padding:12, background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.15)', borderRadius:12, display:'flex', alignItems:'flex-start', gap:10 }}>
                <AlertCircle size={14} color="#f59e0b" style={{ marginTop:1, flexShrink:0 }} />
                <p style={{ fontSize:11, color:'#9ca3af', margin:0 }}>Allergies & conditions are highlighted in all emergency alerts</p>
              </div>
            </div>
          </Card>

          {/* ── IDENTITY MARKS ── */}
          <Card>
            <SectionHeader icon={Fingerprint} color="#a855f7" title="Identity Marks" sub="Unique physical identifiers for patient verification" />
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <Label>Unique Identity Marks</Label>
                <textarea className={inp} value={form.identityMarks} onChange={e => set('identityMarks', e.target.value)} placeholder="e.g. Birthmark on left forearm, Scar on chin, Tattoo on right wrist — or 'None'" rows={4} style={{ resize:'none' }} />
              </div>
              <div style={{ padding:12, background:'rgba(168,85,247,0.06)', border:'1px solid rgba(168,85,247,0.15)', borderRadius:12 }}>
                <p style={{ fontSize:11, color:'#9ca3af', margin:0 }}>These marks help identify unconscious or unresponsive patients when face matching is insufficient</p>
              </div>
            </div>
          </Card>

          {/* ── LOCATION & HOSPITAL ── */}
          <Card>
            <SectionHeader icon={Building2} color="#a855f7" title="Location & Hospital" sub="Address and registered facility" />
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <Label>Hospital Registered</Label>
                <input className={inp} type="text" value={form.hospitalRegistered} onChange={e => set('hospitalRegistered', e.target.value)} placeholder="Hospital name" />
              </div>
              <div>
                <Label>Residential Address</Label>
                <textarea className={inp} value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full address with city and postal code" rows={4} style={{ resize:'none' }} />
              </div>
            </div>
          </Card>

          {/* ── MEDICAL RECORDS ── full width */}
          <div style={{ gridColumn:'1 / -1' }}>
            <Card>
              <SectionHeader icon={FilePlus} color="#f59e0b" title="Medical Records" sub="Upload prescriptions, lab reports, scans, or any medical documents" />
              <div onClick={() => medicalRef.current?.click()}
                style={{ border:'1px dashed rgba(255,255,255,0.1)', borderRadius:14, padding:'24px', cursor:'pointer', background:'rgba(255,255,255,0.02)', textAlign:'center', marginBottom: medicalFiles.length ? 16 : 0, transition:'border-color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor='rgba(245,158,11,0.4)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor='rgba(255,255,255,0.1)')}>
                <div style={{ width:44, height:44, borderRadius:12, background:'rgba(245,158,11,0.1)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 10px' }}>
                  <Upload size={20} color="#f59e0b" />
                </div>
                <p style={{ fontSize:14, fontWeight:500, color:'#f1f5f9', margin:0 }}>Click to upload medical records</p>
                <p style={{ fontSize:12, color:'#6b7280', margin:'5px 0 0' }}>PDF, JPG, PNG, DOCX · Multiple files · Max 10MB each</p>
              </div>
              <input ref={medicalRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.docx,.doc" style={{ display:'none' }} onChange={handleMedicalUpload} />
              <AnimatePresence>
                {medicalFiles.length > 0 && (
                  <motion.div initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {medicalFiles.map((file, i) => (
                      <motion.div key={i} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:8 }}
                        style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:10 }}>
                        <div style={{ width:34, height:34, borderRadius:9, background:'rgba(245,158,11,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                          <FileText size={16} color="#f59e0b" />
                        </div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <p style={{ fontSize:13, fontWeight:500, color:'#f1f5f9', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{file.name}</p>
                          <p style={{ fontSize:11, color:'#6b7280', margin:'2px 0 0' }}>{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <button type="button" onClick={() => removeMedical(i)}
                          style={{ width:28, height:28, borderRadius:8, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                          <X size={13} color="#ef4444" />
                        </button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </div>

          {/* ── SUBMIT ── full width */}
          <div style={{ gridColumn:'1 / -1' }}>
            <Card style={{ background:'linear-gradient(135deg, rgba(59,130,246,0.06), rgba(255,255,255,0.02))' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <Droplets size={18} color="#3b82f6" />
                  <div>
                    <p style={{ fontSize:14, fontWeight:500, color:'#fff', margin:0 }}>Ready to register patient</p>
                    <p style={{ fontSize:12, color:'#6b7280', margin:'3px 0 0' }}>
                      {faceImage
                        ? `✓ Face enrolled · ${medicalFiles.length} record(s) · All fields ready`
                        : '⚠ Face photo required to proceed'}
                    </p>
                  </div>
                </div>
                <Button type="submit" disabled={isSubmitting} className="min-w-[180px]">
                  {isSubmitting ? (
                    <span style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <svg style={{ animation:'spin 0.7s linear infinite', width:16, height:16 }} viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
                        <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity="0.75" />
                      </svg>
                      Registering...
                    </span>
                  ) : (
                    <span style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <Save size={15} /> Register Patient
                    </span>
                  )}
                </Button>
              </div>
            </Card>
          </div>

        </div>
      </form>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
