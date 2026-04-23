import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { integrations, requestLocation } from '@/api/localStore';
import { Button, Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui/index';
import { ArrowLeft, Upload, Loader2, X, MapPin, LocateFixed, Plus } from 'lucide-react';
import { SKILLS_OPTIONS } from '@/lib/constants';
import { toast } from 'sonner';

export default function EditProfile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [saving, setSaving]       = useState(false);
  const [uploading, setUploading] = useState(false);
  const [locating, setLocating]   = useState(false);
  const [customSkill, setCustomSkill] = useState('');
  const [form, setForm]           = useState({
    bio: '', skills: [], profile_image: '', location_district: '', phone: '',
  });

  useEffect(() => {
    if (user) setForm({ bio: user.bio||'', skills: user.skills||[], profile_image: user.profile_image||'', location_district: user.location_district||'', phone: user.phone||'' });
  }, [user]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await integrations.Core.UploadFile({ file });
      setForm(p => ({ ...p, profile_image: file_url }));
    } catch (err) {
      toast.error(err.message || 'Fehler beim Hochladen.');
    } finally {
      setUploading(false);
    }
  };

  const handleLocate = async () => {
    setLocating(true);
    try {
      const loc = await requestLocation();
      await updateUser({ location_lat: loc.lat, location_lng: loc.lng });
      toast.success('Standort aktualisiert!');
    } catch { toast.error('Standort konnte nicht ermittelt werden.'); }
    finally { setLocating(false); }
  };

  const toggleSkill = s => setForm(p => ({ ...p, skills: p.skills.includes(s) ? p.skills.filter(x => x !== s) : [...p.skills, s] }));

  const addCustomSkill = () => {
    const trimmed = customSkill.trim().slice(0, 50);
    if (!trimmed) return;
    if (form.skills.includes(trimmed)) { toast.error('Diese Fähigkeit ist bereits vorhanden.'); return; }
    setForm(p => ({ ...p, skills: [...p.skills, trimmed] }));
    setCustomSkill('');
  };

  const handleSave = async () => {
    setSaving(true);
    await updateUser(form);
    toast.success('Profil aktualisiert!');
    setSaving(false);
    navigate('/profil');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-4 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold text-foreground mb-6">Profil bearbeiten</h1>
      <div className="space-y-6">

        <Card>
          <CardHeader><CardTitle className="text-lg">Profilbild</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {form.profile_image ? (
                <>
                  <div className="relative">
                    <img src={form.profile_image} alt="" className="w-20 h-20 rounded-2xl object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm(p => ({ ...p, profile_image: '' }))}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center shadow">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-primary hover:underline">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Bild ändern
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </>
              ) : (
                <label className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                  {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5 text-muted-foreground" />}
                  <span className="text-[10px] text-muted-foreground mt-1">Foto</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Standort</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Stadtteil / Ort (öffentlich sichtbar)</Label>
              <Input placeholder="z.B. München-Schwabing" value={form.location_district}
                onChange={e => setForm(p => ({ ...p, location_district: e.target.value }))} className="mt-1.5 rounded-xl h-12" />
            </div>
            <Button variant="outline" className="gap-2 rounded-xl" onClick={handleLocate} disabled={locating}>
              {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
              GPS-Standort aktualisieren
            </Button>
            {user?.location_lat && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" /> GPS gespeichert ({user.location_lat.toFixed(4)}, {user.location_lng.toFixed(4)})
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Über mich</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Kurzbiografie <span className="text-xs text-muted-foreground font-normal">({form.bio.length}/1000)</span></Label>
              <Textarea placeholder="Erzähle etwas über dich..." value={form.bio}
                onChange={e => setForm(p => ({ ...p, bio: e.target.value.slice(0, 1000) }))} className="mt-1.5 rounded-xl min-h-[100px]" maxLength={1000} />
            </div>
            <div>
              <Label>Telefonnummer (optional)</Label>
              <Input placeholder="+49..." value={form.phone} maxLength={20}
                onChange={e => setForm(p => ({ ...p, phone: e.target.value.replace(/[^\d+\-\s()]/g, '').slice(0, 20) }))} className="mt-1.5 rounded-xl h-12" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Fähigkeiten & Qualifikationen</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {form.skills.filter(s => !SKILLS_OPTIONS.includes(s)).length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-2">Eigene Fähigkeiten (klicken zum Entfernen)</p>
                <div className="flex flex-wrap gap-2">
                  {form.skills.filter(s => !SKILLS_OPTIONS.includes(s)).map(skill => (
                    <Badge key={skill} variant="default"
                      className="cursor-pointer text-sm py-1.5 px-3 rounded-xl gap-1.5"
                      onClick={() => toggleSkill(skill)}>
                      {skill} <X className="w-3 h-3" />
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground mb-2">Vordefinierte Fähigkeiten auswählen</p>
              <div className="flex flex-wrap gap-2">
                {SKILLS_OPTIONS.map(skill => (
                  <Badge key={skill} variant={form.skills.includes(skill) ? 'default' : 'outline'}
                    className="cursor-pointer text-sm py-1.5 px-3 rounded-xl" onClick={() => toggleSkill(skill)}>
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">Eigene Fähigkeit hinzufügen</p>
              <div className="flex gap-2">
                <Input
                  placeholder="z.B. Buchführung, Fotografie..."
                  value={customSkill}
                  onChange={e => setCustomSkill(e.target.value.slice(0, 50))}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
                  className="rounded-xl h-11"
                  maxLength={50}
                />
                <Button type="button" variant="outline" className="rounded-xl h-11 px-3 shrink-0" onClick={addCustomSkill}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button className="w-full h-14 text-base rounded-xl" onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Änderungen speichern
        </Button>
      </div>
    </div>
  );
}
