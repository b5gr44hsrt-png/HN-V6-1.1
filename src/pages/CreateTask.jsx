import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { entities, integrations } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { useMutation } from '@tanstack/react-query';
import { Button, Input, Textarea, Label, Card, CardContent, CardHeader, CardTitle, Switch, NativeSelect } from '@/components/ui/index';
import { ArrowLeft, Upload, Loader2, Zap, X } from 'lucide-react';
import { CATEGORIES, PRICE_TYPES } from '@/lib/constants';
import { toast } from 'sonner';

const initialForm = {
  title: '', description: '', category: 'garten', price_type: 'festpreis',
  price_amount: '', is_urgent: false, location_district: '', location_address: '',
  date_needed: '', time_slot: '', image_urls: [],
};

export default function CreateTask() {
  const navigate = useNavigate();
  const { user, isGuest, isLoading, updateUser, refresh } = useAuth();

  useEffect(() => {
    if (!isLoading && isGuest) {
      navigate('/login', { state: { from: '/auftrag-erstellen' } });
    }
  }, [isGuest, isLoading, navigate]);

  useEffect(() => {
    refresh().catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [form, setForm] = useState(initialForm);
  const [uploading, setUploading] = useState(false);

  const updateField = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (form.image_urls.length >= 5) { toast.error('Maximal 5 Fotos erlaubt.'); return; }
    setUploading(true);
    try {
      const { file_url } = await integrations.Core.UploadFile({ file });
      updateField('image_urls', [...form.image_urls, file_url]);
    } catch (err) {
      toast.error(err.message || 'Fehler beim Hochladen.');
    } finally {
      setUploading(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const loc = user?.location_lat ? { location_lat: user.location_lat, location_lng: user.location_lng } : {};
      return entities.Task.create({ ...data, ...loc, creator_name: user?.full_name || 'Anonym', creator_phone: user?.phone || '', created_by: user?.email || '' });
    },
    onSuccess: async (task) => {
      if (form.is_urgent && (user?.boost_credits ?? 0) > 0) {
        try {
          await updateUser({ boost_credits: (user.boost_credits || 0) - 1 });
        } catch {}
      }
      toast.success('Auftrag erstellt!');
      navigate(`/auftrag/${task.id}`);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Bitte gib einen Titel ein.'); return; }
    if (form.title.length > 100) { toast.error('Titel darf max. 100 Zeichen haben.'); return; }
    if (!form.location_district.trim()) { toast.error('Bitte gib einen Stadtteil/Ort an.'); return; }
    if (form.price_type !== 'verhandlungsbasis' && form.price_amount && Number(form.price_amount) <= 0) {
      toast.error('Der Preis muss größer als 0 € sein.'); return;
    }
    if (form.date_needed) {
      const today = new Date(); today.setHours(0,0,0,0);
      if (new Date(form.date_needed) < today) {
        toast.error('Das Datum muss in der Zukunft liegen.'); return;
      }
    }
    createMutation.mutate({ ...form, price_amount: form.price_amount ? Number(form.price_amount) : null });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-4 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold text-foreground mb-6">Auftrag erstellen</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Grunddaten</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Titel * <span className="text-xs text-muted-foreground font-normal">({form.title.length}/100)</span></Label>
              <Input placeholder="z.B. Rasenmähen, Möbeltransport..." value={form.title}
                onChange={e => updateField('title', e.target.value.slice(0,100))} className="mt-1.5 rounded-xl h-12 text-base" />
            </div>
            <div>
              <Label>Beschreibung <span className="text-xs text-muted-foreground font-normal">({form.description.length}/2000)</span></Label>
              <Textarea placeholder="Beschreibe deinen Auftrag genauer..." value={form.description}
                onChange={e => updateField('description', e.target.value.slice(0, 2000))} className="mt-1.5 rounded-xl min-h-[100px]" maxLength={2000} />
            </div>
            <div>
              <Label>Kategorie *</Label>
              <NativeSelect value={form.category} onValueChange={v => updateField('category', v)} className="mt-1.5 h-12 rounded-xl">
                {CATEGORIES.map(cat => <option key={cat.value} value={cat.value}>{cat.icon} {cat.label}</option>)}
              </NativeSelect>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Fotos (optional)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {form.image_urls.map((url, i) => (
                <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-border">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => updateField('image_urls', form.image_urls.filter((_, j) => j !== i))}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center shadow">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <label className="w-24 h-24 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-primary transition-colors">
                {uploading ? <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /> : (
                  <><Upload className="w-5 h-5 text-muted-foreground" /><span className="text-[10px] text-muted-foreground">Foto</span></>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Bezahlung</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Preismodell *</Label>
              <NativeSelect value={form.price_type} onValueChange={v => updateField('price_type', v)} className="mt-1.5 h-12 rounded-xl">
                {PRICE_TYPES.map(pt => <option key={pt.value} value={pt.value}>{pt.label}</option>)}
              </NativeSelect>
            </div>
            {form.price_type !== 'verhandlungsbasis' && (
              <div>
                <Label>Betrag (€)</Label>
                <Input type="number" placeholder="z.B. 25" value={form.price_amount}
                  onChange={e => updateField('price_amount', e.target.value)} className="mt-1.5 rounded-xl h-12 text-base" />
              </div>
            )}
            <p className="text-sm text-muted-foreground bg-secondary rounded-xl px-4 py-3">
              🤝 Die Zahlungsart wird direkt zwischen Auftraggeber und Helfer vereinbart.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Wo & Wann?</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Stadtteil / Ort *</Label>
              <Input placeholder="z.B. Berlin-Kreuzberg" value={form.location_district}
                onChange={e => updateField('location_district', e.target.value)} className="mt-1.5 rounded-xl h-12 text-base" />
            </div>
            <div>
              <Label>Genaue Adresse (nur nach Annahme sichtbar)</Label>
              <Input placeholder="Straße, Hausnummer" value={form.location_address}
                onChange={e => updateField('location_address', e.target.value)} className="mt-1.5 rounded-xl h-12 text-base" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Datum</Label>
                <Input type="date" min={new Date().toISOString().split("T")[0]} value={form.date_needed}
                  onChange={e => updateField('date_needed', e.target.value)} className="mt-1.5 rounded-xl h-12" />
              </div>
              <div>
                <Label>Zeitfenster</Label>
                <Input placeholder="z.B. 10-14 Uhr" value={form.time_slot}
                  onChange={e => updateField('time_slot', e.target.value)} className="mt-1.5 rounded-xl h-12" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Express / Sofort-Hilfe</p>
                  {(user?.boost_credits ?? 0) > 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Wird besonders hervorgehoben · {user.boost_credits} Credit{user.boost_credits !== 1 ? 's' : ''} verfügbar
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Boost-Credit erforderlich –{' '}
                      <Link to="/preise" className="text-primary underline">Jetzt kaufen →</Link>
                    </p>
                  )}
                </div>
              </div>
              <Switch
                checked={form.is_urgent}
                onCheckedChange={v => {
                  if (v && (user?.boost_credits ?? 0) === 0) {
                    toast.error('Du benötigst einen Boost-Credit. Jetzt unter Preise kaufen.');
                    return;
                  }
                  updateField('is_urgent', v);
                }}
                disabled={(user?.boost_credits ?? 0) === 0}
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={createMutation.isPending} className="w-full h-14 text-base rounded-xl">
          {createMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
          Auftrag veröffentlichen
        </Button>
      </form>
    </div>
  );
}
