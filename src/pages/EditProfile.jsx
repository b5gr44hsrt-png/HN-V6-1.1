import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { integrations, requestLocation } from '@/api/localStore';
import { Button, Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui/index';
import { ArrowLeft, Upload, Loader2, X, MapPin, LocateFixed } from 'lucide-react';
import { SKILLS_OPTIONS } from '@/lib/constants';
import { toast } from 'sonner';

export default function EditProfile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [saving, setSaving]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [form, setForm]         = useState({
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
    } catch (error) {
      toast.error(error.message || 'Profilbild konnte nicht hochgeladen werden.');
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

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateUser(form);
      toast.success('Profil aktualisiert!');
      navigate('/profil');
    } catch (error) {
      toast.error(error.message || 'Profil konnte nicht gespeichert werden.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-4 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold text-foreground mb-6">Profil bearbeiten</h1>
      <div className="space-y-6">

        {/* Profile Image */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Profilbild</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {form.profile_image ? (
                <div className="relative">
                  <img src={form.profile_image} alt="" className="w-20 h-20 rounded-2xl object-cover" />
                  <button onClick={() => setForm(p => ({ ...p, profile_image: '' }))}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                  {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5 text-muted-foreground" />}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Location */}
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

        {/* Bio */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Über mich</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Kurzbiografie</Label>
              <Textarea placeholder="Erzähle etwas über dich..." value={form.bio}
                onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} className="mt-1.5 rounded-xl min-h-[100px]" />
            </div>
            <div>
              <Label>Telefonnummer (optional)</Label>
              <Input placeholder="+49..." value={form.phone}
                onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="mt-1.5 rounded-xl h-12" />
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Fähigkeiten & Qualifikationen</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {SKILLS_OPTIONS.map(skill => (
                <Badge key={skill} variant={form.skills.includes(skill) ? 'default' : 'outline'}
                  className="cursor-pointer text-sm py-1.5 px-3 rounded-xl" onClick={() => toggleSkill(skill)}>
                  {skill}
                </Badge>
              ))}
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
