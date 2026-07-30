import { useState } from 'react';
import { PhoneCall, MapPin, Cpu, Save, UserCheck } from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { usePatientStore } from '../../store/patientStore';

export default function Settings() {
  const { doctorName, setDoctorName } = usePatientStore();
  const [localDoctorName, setLocalDoctorName] = useState(doctorName);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setDoctorName(localDoctorName);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Settings & Doctor Profile</h1>
          <p className="text-[#A0A0A0] text-sm mt-1">Configure attending physician details, AI triage threshold, and API keys</p>
        </div>
        <Button onClick={handleSave} className="flex items-center gap-2 text-xs">
          <Save className="w-3.5 h-3.5" />
          <span>{saved ? 'Settings Saved!' : 'Save Changes'}</span>
        </Button>
      </div>

      {/* Doctor Profile Config */}
      <Card style={{ background: '#181818', border: '1px solid #2A2A2A' }} className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#2A2A2A] pb-3 text-white font-medium text-base">
          <UserCheck className="w-4 h-4 text-[#F5C542]" />
          <span>Active Attending Physician Profile</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A0A0A0] mb-1.5">Attending Doctor Name</label>
            <input
              type="text"
              value={localDoctorName}
              onChange={(e) => setLocalDoctorName(e.target.value)}
              placeholder="e.g. Dr. Alex Morgan"
              className="w-full bg-[#111111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C542]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A0A0A0] mb-1.5">Hospital Role / Title</label>
            <input
              type="text"
              defaultValue="Chief Emergency Physician"
              className="w-full bg-[#111111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C542]"
            />
          </div>
        </div>
      </Card>

      {/* WhatsApp Gateway Config */}
      <Card style={{ background: '#181818', border: '1px solid #2A2A2A' }} className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#2A2A2A] pb-3 text-white font-medium text-base">
          <PhoneCall className="w-4 h-4 text-[#F5C542]" />
          <span>WhatsApp Notification Gateway (Emergency Alert Pipeline)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A0A0A0] mb-1.5">Twilio / WhatsApp Account SID</label>
            <input
              type="password"
              defaultValue="AC_8819203948572019284729"
              className="w-full bg-[#111111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[#F5C542]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A0A0A0] mb-1.5">WhatsApp Auth Token</label>
            <input
              type="password"
              defaultValue="********************************"
              className="w-full bg-[#111111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[#F5C542]"
            />
          </div>
        </div>
      </Card>

      {/* Google Maps Config */}
      <Card style={{ background: '#181818', border: '1px solid #2A2A2A' }} className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#2A2A2A] pb-3 text-white font-medium text-base">
          <MapPin className="w-4 h-4 text-[#E53935]" />
          <span>Google Maps API Configuration</span>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A0A0A0] mb-1.5">Google Maps JavaScript API Key</label>
          <input
            type="password"
            defaultValue="AIzaSyB_1920495820194857201"
            className="w-full bg-[#111111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[#F5C542]"
          />
        </div>
      </Card>

      {/* AI Model Config */}
      <Card style={{ background: '#181818', border: '1px solid #2A2A2A' }} className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#2A2A2A] pb-3 text-white font-medium text-base">
          <Cpu className="w-4 h-4 text-[#F5C542]" />
          <span>AI Clinical Reasoning Engine</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A0A0A0] mb-1.5">Primary Clinical LLM</label>
            <select className="w-full bg-[#111111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C542]">
              <option>Gemini 1.5 Pro (Recommended)</option>
              <option>Med-PaLM 2 Clinical</option>
              <option>Llama 3 70B Medical</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A0A0A0] mb-1.5">Emergency Triage Threshold</label>
            <select className="w-full bg-[#111111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F5C542]">
              <option>Strict (High Sensitivity for STEMI & Stroke)</option>
              <option>Standard Emergency Protocol</option>
            </select>
          </div>
        </div>
      </Card>
    </div>
  );
}

