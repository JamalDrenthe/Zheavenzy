import { useState, useRef } from 'react';
import {
  ShieldCheck,
  Upload,
  CheckCircle2,
  FileText,
  Globe,
  User as UserIcon,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePlatform } from '@/lib/usePlatform';
import { saveVerificationRequest } from '@/data/audioCatalog';
import { toast } from 'sonner';
import type { User } from '@/types';

interface ArtistVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetArtist?: User | null;
  mode?: 'claim' | 'verify';
  onSuccess?: () => void;
}

function compressDocImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        const maxHeight = 800;
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(e.target?.result as string);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ArtistVerificationModal({
  isOpen,
  onClose,
  targetArtist,
  mode = 'verify',
  onSuccess,
}: ArtistVerificationModalProps) {
  const { user: currentUser } = usePlatform();

  const [legalName, setLegalName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState(currentUser?.email || '');
  const [docType, setDocType] = useState<'paspoort' | 'id_kaart' | 'rijbewijs'>('paspoort');
  const [docNumber, setDocNumber] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const artistToVerify = targetArtist || (currentUser as unknown as User);
  const isClaimMode = mode === 'claim';

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      toast.loading('Document verwerken...');
      const compressedData = await compressDocImage(file);
      setDocUrl(compressedData);
      toast.dismiss();
      toast.success('ID / Paspoort document geüpload!');
    } catch {
      toast.dismiss();
      toast.error('Fout bij het uploaden van het document');
    }
  };

  const handleUseDemoDoc = () => {
    setDocUrl('https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&h=500&fit=crop');
    toast.info('Voorbeeld ID / Paspoort test-document geselecteerd');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalName.trim()) {
      toast.error('Vul je volledige wettelijke naam in.');
      return;
    }
    if (!docUrl) {
      toast.error('Upload een foto of scan van je ID-kaart of paspoort.');
      return;
    }

    try {
      setIsSubmitting(true);
      saveVerificationRequest({
        userId: currentUser?.uid || 'guest_applicant',
        userEmail: applicantEmail || currentUser?.email || 'artiest@zheavenzy.one',
        userName: legalName,
        userAvatar: artistToVerify?.avatarUrl || '/artists/lvl-bibi.jpg',
        artistId: artistToVerify?.id,
        artistName: artistToVerify?.displayName,
        legalName,
        docType,
        docNumber,
        docUrl,
        proofUrl,
        notes: notes || (isClaimMode ? `Aanvraag claim artiestenprofiel ${artistToVerify?.displayName}` : 'ID Verificatie aanvraag'),
      });

      if (isClaimMode && artistToVerify) {
        toast.success(`Claim- & ID-verificatie voor ${artistToVerify.displayName} succesvol ingediend!`, {
          description: 'Ons team controleert je identiteitsbewijs om het beheer en het officiële vinkje over te dragen.',
        });
      } else {
        toast.success('ID-verificatie succesvol ingediend!', {
          description: 'Je document wordt gecontroleerd om het officiële gouden verificatievinkje toe te kennen.',
        });
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Er is een fout opgetreden bij het indienen.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl bg-[#0c0c0e]/95 border border-[#D4AF37]/25 text-white rounded-3xl backdrop-blur-2xl shadow-[0_25px_80px_rgba(0,0,0,0.9)] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30 text-[11px] font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Officiële ID Verificatie
            </span>
            {isClaimMode && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Profiel Claimen
              </span>
            )}
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            {isClaimMode
              ? `Claim Artiestenprofiel: ${artistToVerify?.displayName || 'Artiest'}`
              : `ID / Paspoort Verificatie voor Geverifieerd Vinkje`}
          </DialogTitle>
          <DialogDescription className="text-xs text-white/60 leading-relaxed">
            Om identiteitsfraude te voorkomen en de integriteit van muziekrechten te waarborgen,
            vereist Zheavenzy Records een eenmalige verificatie met een geldig identiteitsbewijs (paspoort of ID-kaart).
          </DialogDescription>
        </DialogHeader>

        {/* ARTIST INFO SUMMARY */}
        {artistToVerify && (
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/[0.03] border border-white/10">
            <Avatar className="w-12 h-12 ring-1 ring-[#D4AF37]/40 shrink-0">
              <AvatarImage src={artistToVerify.avatarUrl} />
              <AvatarFallback>{artistToVerify.displayName[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-white truncate">{artistToVerify.displayName}</span>
                <span className="text-xs text-white/40">@{artistToVerify.username}</span>
              </div>
              <p className="text-[11px] text-white/60 mt-0.5 truncate">
                {artistToVerify.genre || 'Artiest'} • {artistToVerify.labelName ? `Getekend bij ${artistToVerify.labelName}` : 'Zheavenzy Records'}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* STEP 1: LEGAL DETAILS */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#D4AF37] flex items-center gap-1.5 border-b border-white/10 pb-1.5">
              <UserIcon className="w-3.5 h-3.5" />
              1. Wettelijke Gegevens van de Artiest
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-white/70">
                  Wettelijke Naam (voor- & achternaam) *
                </label>
                <Input
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="Bijv. Bibi van der Zee"
                  className="rounded-xl bg-white/5 border-white/10 text-white placeholder:text-white/30 text-xs focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-white/70">Type Identiteitsbewijs *</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as 'paspoort' | 'id_kaart' | 'rijbewijs')}
                  className="w-full h-9 rounded-xl bg-neutral-900 border border-white/10 text-xs text-white px-3 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="paspoort">Paspoort (Nationaal / Internationaal)</option>
                  <option value="id_kaart">Nederlandse Identiteitskaart (ID-kaart)</option>
                  <option value="rijbewijs">Rijbewijs</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-white/70">Contact E-mailadres *</label>
                <Input
                  type="email"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  placeholder="jouw.email@domein.nl"
                  className="rounded-xl bg-white/5 border-white/10 text-white placeholder:text-white/30 text-xs focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-white/70">Documentnummer (Optioneel)</label>
                <Input
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  placeholder="Bijv. NX829104"
                  className="rounded-xl bg-white/5 border-white/10 text-white placeholder:text-white/30 text-xs font-mono focus:border-[#D4AF37]"
                />
              </div>
            </div>
          </div>

          {/* STEP 2: DOCUMENT UPLOAD */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <h4 className="text-xs font-semibold text-[#D4AF37] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                2. Upload ID-kaart of Paspoort *
              </h4>
              <button
                type="button"
                onClick={handleUseDemoDoc}
                className="text-[10px] text-[#D4AF37] hover:underline"
              >
                Gebruik Test Document
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />

            {docUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/40 bg-black/50 p-2">
                <div className="flex items-center justify-between pb-2 px-1">
                  <span className="text-[11px] font-medium text-[#D4AF37] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Document geüpload
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] text-[#D4AF37] hover:underline"
                  >
                    Vervang document
                  </button>
                </div>
                <img
                  src={docUrl}
                  alt="Geüpload identiteitsbewijs"
                  className="w-full h-36 object-cover rounded-xl border border-white/10"
                />
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/15 hover:border-[#D4AF37]/60 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-white/[0.02] hover:bg-white/[0.05]"
              >
                <Upload className="w-8 h-8 mx-auto text-white/40 mb-2" />
                <p className="text-xs font-medium text-white">Klik om foto of scan van je ID of paspoort te uploaden</p>
                <p className="text-[10px] text-white/40 mt-1">
                  JPG of PNG (max 10MB). Zorg dat je wettelijke naam en foto goed leesbaar zijn.
                </p>
              </div>
            )}

            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-[11px] text-[#D4AF37]/90 leading-tight">
              <AlertCircle className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>
                Privacygarantie: Je identiteitsbewijs wordt uitsluitend vertrouwelijk gebruikt voor verificatie door Zheavenzy Records en wordt nooit openbaar gedeeld.
              </span>
            </div>
          </div>

          {/* STEP 3: PROOF & SOCIALS */}
          <div className="space-y-3 pt-1">
            <h4 className="text-xs font-semibold text-[#D4AF37] flex items-center gap-1.5 border-b border-white/10 pb-1.5">
              <Globe className="w-3.5 h-3.5" />
              3. Bewijs van Artiestenschap & Socials
            </h4>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-white/70">
                Officiële Link (Spotify, Instagram, Apple Music of Contract)
              </label>
              <Input
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
                placeholder="https://instagram.com/jouwnaam of spotify link"
                className="rounded-xl bg-white/5 border-white/10 text-white placeholder:text-white/30 text-xs focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-white/70">
                Toelichting / Notities voor het Beheer
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bijv. Ik ben de officiële maker van deze muziek en wil graag mijn profiel beheren en verifiëren..."
                rows={2}
                className="rounded-xl bg-white/5 border-white/10 text-white placeholder:text-white/30 resize-none text-xs focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
            <Button
              type="button"
              variant="ghost"
              className="rounded-full text-white/60 hover:text-white hover:bg-white/10 text-xs"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Annuleren
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] text-black hover:opacity-95 rounded-full px-6 text-xs font-bold shadow-[0_0_20px_rgba(212,175,55,0.25)]"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Bezig met indienen...' : isClaimMode ? 'Claim & Verificatie Indienen' : 'Verificatie Aanvragen'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}