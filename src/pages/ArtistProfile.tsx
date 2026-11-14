import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Share2,
  Heart,
  Globe,
  Radio,
  Building2,
  Users,
  Music2,
  Disc,
  ArrowLeft,
  Check,
  UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { usePlayer } from '@/context/PlayerContext';
import { useTracks } from '@/context/TrackContext';
import { getArtistById, zheavenzyTracks, getArtistsByLabel } from '@/data/audioCatalog';
import { TrackCover } from '@/components/TrackCover';
import { ShareTrackModal } from '@/components/ShareTrackModal';
import { ArtistVerificationModal } from '@/components/ArtistVerificationModal';
import { toast } from 'sonner';
import type { Track, User } from '@/types';

export default function ArtistProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentTrack, isPlaying, playTrack, togglePlay, playQueue } = usePlayer();
  const { tracks: dynamicTracks, likeTrack } = useTracks();

  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [verificationMode, setVerificationMode] = useState<'claim' | 'verify'>('verify');
  const [shareTrackTarget, setShareTrackTarget] = useState<Track | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersDelta, setFollowersDelta] = useState(0);

  // Fetch artist data with fallback to aliases
  const artist: User | undefined = useMemo(() => {
    if (!id) return undefined;
    return getArtistById(id);
  }, [id]);

  // Combine static and dynamic tracks for this artist
  const artistTracks = useMemo(() => {
    if (!artist) return [];
    const all = [...zheavenzyTracks, ...dynamicTracks];
    const uniqueMap = new Map<string, Track>();
    all
      .filter((t) => t.userId === artist.id || (t.userName || '').toLowerCase() === artist.displayName.toLowerCase())
      .forEach((t) => {
        if (!uniqueMap.has(t.id)) uniqueMap.set(t.id, t);
      });
    return Array.from(uniqueMap.values());
  }, [artist, dynamicTracks]);

  // Related label roster artists
  const labelArtists = useMemo(() => {
    return getArtistsByLabel('zheavenzy').filter((a) => a.id !== artist?.id).slice(0, 4);
  }, [artist?.id]);

  if (!artist) {
    return (
      <div className="min-h-screen bg-[#070709] text-white pt-32 pb-24 px-4 flex flex-col items-center justify-center text-center">
        <Disc className="w-16 h-16 text-[#D4AF37]/50 mb-4 animate-spin-slow" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Artiestenprofiel niet gevonden</h1>
        <p className="text-white/60 text-sm mt-2 max-w-md">
          Het opgevraagde profiel ({id}) bestaat niet of is nog niet geregistreerd in het Zheavenzy roster.
        </p>
        <Link to="/app" className="mt-6">
          <Button className="bg-[#D4AF37] text-black font-semibold rounded-xl text-xs hover:bg-[#F3E5AB]">
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Terug naar Music App & Roster
          </Button>
        </Link>
      </div>
    );
  }

  const handleToggleFollow = () => {
    if (isFollowing) {
      setIsFollowing(false);
      setFollowersDelta((prev) => prev - 1);
      toast.success(`${artist.displayName} ontvolgd`);
    } else {
      setIsFollowing(true);
      setFollowersDelta((prev) => prev + 1);
      toast.success(`${artist.displayName} gevolgd! Je ontvangt updates over nieuwe releases.`);
    }
  };

  const handleShareProfile = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success('Profiel link gekopieerd naar klembord!');
    } else {
      toast.info(`Deel link: ${url}`);
    }
  };

  const isCurrentArtistPlaying =
    isPlaying && artistTracks.some((t) => t.id === currentTrack?.id);

  const isClaimable = !artist.isClaimed && (artist.verificationStatus === 'unverified' || !artist.verified);

  return (
    <div className="min-h-screen bg-[#070709] text-white pb-36">
      {/* HERO BANNER SECTION */}
      <div className="relative w-full h-80 sm:h-96 lg:h-[420px] overflow-hidden bg-black">
        <img
          src={artist.bannerUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1400&h=600&fit=crop'}
          alt={`${artist.displayName} banner`}
          className="w-full h-full object-cover object-center filter brightness-75 scale-105"
        />
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/60 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.15)_0%,_transparent_75%)]" />

        {/* Top Breadcrumb */}
        <div className="absolute top-24 left-4 sm:left-8 z-10 flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="px-3 py-1.5 rounded-full bg-black/60 border border-white/15 text-white/80 hover:text-white hover:bg-black/80 text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Terug</span>
          </button>
          <Link
            to="/app"
            className="px-3 py-1.5 rounded-full bg-black/60 border border-white/15 text-white/80 hover:text-white hover:bg-black/80 text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 transition-all"
          >
            <Radio className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Zheavenzy Roster</span>
          </Link>
        </div>
      </div>

      {/* ARTIST MAIN HEADER INFO */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 sm:-mt-28 relative z-20">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
            {/* Avatar */}
            <div className="relative group shrink-0">
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl overflow-hidden ring-4 ring-[#D4AF37]/50 shadow-[0_10px_40px_rgba(212,175,55,0.3)] bg-neutral-900">
                <img
                  src={artist.avatarUrl}
                  alt={artist.displayName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              {artist.verified && (
                <div
                  className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-[#D4AF37] text-black flex items-center justify-center ring-4 ring-[#070709] shadow-lg"
                  title="Officieel Geverifieerde Artiest"
                >
                  <ShieldCheck className="w-5 h-5 fill-current" />
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-2">
              {/* Badges Row */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  Zheavenzy Records Roster
                </span>

                {artist.verified ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Geverifieerd [✓]
                  </span>
                ) : artist.verificationStatus === 'pending' ? (
                  <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    ID-Verificatie in Behandeling
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/70 text-[11px] font-medium flex items-center gap-1.5">
                    Claimbaar Profiel
                  </span>
                )}

                {artist.location && (
                  <span className="px-3 py-1 rounded-full bg-white/5 text-white/60 text-[11px] border border-white/10">
                    {artist.location}
                  </span>
                )}
              </div>

              {/* Display Name & Logo */}
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                  {artist.displayName}
                </h1>
                {artist.logoUrl && (
                  <img
                    src={artist.logoUrl}
                    alt={`${artist.displayName} Brand Mark`}
                    className="h-8 sm:h-10 w-auto object-contain opacity-95 brightness-125 filter drop-shadow-[0_0_10px_rgba(212,175,55,0.4)]"
                  />
                )}
              </div>

              <p className="text-sm sm:text-base text-[#D4AF37] font-medium">
                {artist.genre || 'Urban / Trap / Hip Hop'}
              </p>

              {/* Stats Bar */}
              <div className="flex items-center gap-4 text-xs text-white/60 pt-1">
                <div>
                  <span className="font-bold text-white">
                    {((artist.followersCount || 0) + followersDelta).toLocaleString('nl-NL')}
                  </span>{' '}
                  volgers
                </div>
                <span>•</span>
                <div>
                  <span className="font-bold text-white">{artistTracks.length}</span> releases
                </div>
                <span>•</span>
                <div>
                  <span className="font-bold text-white">
                    {artistTracks.reduce((acc, t) => acc + (t.playsCount || 0), 0).toLocaleString('nl-NL')}
                  </span>{' '}
                  totale streams
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {artistTracks.length > 0 && (
              <Button
                onClick={() => {
                  if (isCurrentArtistPlaying) {
                    togglePlay();
                  } else {
                    playQueue(artistTracks, 0);
                  }
                }}
                className="bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] text-black font-bold px-6 py-2.5 rounded-2xl shadow-[0_0_25px_rgba(212,175,55,0.3)] hover:opacity-95 flex items-center gap-2"
              >
                {isCurrentArtistPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-black" />
                    <span>Pauzeer Discografie</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-black ml-0.5" />
                    <span>Speel Discografie</span>
                  </>
                )}
              </Button>
            )}

            <Button
              onClick={handleToggleFollow}
              variant="outline"
              className={`rounded-2xl border text-xs font-semibold px-4 py-2.5 ${
                isFollowing
                  ? 'border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#D4AF37]'
                  : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
              }`}
            >
              {isFollowing ? (
                <>
                  <Check className="w-4 h-4 mr-1.5 text-[#D4AF37]" />
                  <span>Gevolgd</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-1.5" />
                  <span>Volgen</span>
                </>
              )}
            </Button>

            <Button
              onClick={handleShareProfile}
              variant="ghost"
              size="icon"
              className="rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 text-white"
              title="Deel artiestenprofiel"
            >
              <Share2 className="w-4 h-4" />
            </Button>

            {/* CLAIM OR VERIFY BUTTON */}
            {isClaimable ? (
              <Button
                onClick={() => {
                  setVerificationMode('claim');
                  setIsVerificationModalOpen(true);
                }}
                className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-black border border-emerald-500/40 font-bold rounded-2xl text-xs px-4 py-2.5 flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Profiel Claimen (ID/Paspoort)</span>
              </Button>
            ) : !artist.verified && artist.verificationStatus !== 'pending' ? (
              <Button
                onClick={() => {
                  setVerificationMode('verify');
                  setIsVerificationModalOpen(true);
                }}
                className="bg-[#D4AF37]/15 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black border border-[#D4AF37]/30 font-semibold rounded-2xl text-xs px-4 py-2.5 flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Vinkje Aanvragen</span>
              </Button>
            ) : null}
          </div>
        </div>

        {/* CLAIM BANNER CALLOUT (If profile is claimable, e.g. LVL BiBi) */}
        {isClaimable && (
          <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-neutral-900/60 to-black border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  Ben jij {artist.displayName}? Claim nu je officiële profiel
                </h4>
                <p className="text-xs text-white/60 mt-0.5 max-w-2xl leading-relaxed">
                  Upload eenmalig een geldig ID of paspoort. Na verificatie door Zheavenzy Records krijg je direct beheer over dit profiel en ontvang je het officiële geverifieerde vinkje [✓].
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                setVerificationMode('claim');
                setIsVerificationModalOpen(true);
              }}
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl text-xs px-5 py-2 shrink-0 shadow-lg"
            >
              Start Claim & Verificatie
            </Button>
          </div>
        )}

        {/* SOCIAL LINKS ROW */}
        {artist.socials && Object.keys(artist.socials).length > 0 && (
          <div className="flex flex-wrap items-center gap-3 pt-5 pb-2">
            <span className="text-xs text-white/40 uppercase tracking-wider font-semibold">Socials & Kanelen:</span>
            {artist.socials.instagram && (
              <a
                href={`https://instagram.com/${artist.socials.instagram}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full bg-white/5 hover:bg-[#D4AF37]/20 border border-white/10 hover:border-[#D4AF37]/40 text-white/70 hover:text-white text-xs transition-all flex items-center gap-1.5"
              >
                <span>Instagram:</span>
                <span className="text-[#D4AF37] font-semibold">@{artist.socials.instagram}</span>
              </a>
            )}
            {artist.socials.tiktok && (
              <a
                href={`https://tiktok.com/@${artist.socials.tiktok}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full bg-white/5 hover:bg-[#D4AF37]/20 border border-white/10 hover:border-[#D4AF37]/40 text-white/70 hover:text-white text-xs transition-all flex items-center gap-1.5"
              >
                <span>TikTok:</span>
                <span className="text-[#D4AF37] font-semibold">@{artist.socials.tiktok}</span>
              </a>
            )}
            {artist.socials.youtube && (
              <a
                href={`https://youtube.com/@${artist.socials.youtube}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full bg-white/5 hover:bg-[#D4AF37]/20 border border-white/10 hover:border-[#D4AF37]/40 text-white/70 hover:text-white text-xs transition-all flex items-center gap-1.5"
              >
                <span>YouTube:</span>
                <span className="text-[#D4AF37] font-semibold">{artist.socials.youtube}</span>
              </a>
            )}
            {artist.socials.x && (
              <a
                href={`https://x.com/${artist.socials.x}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full bg-white/5 hover:bg-[#D4AF37]/20 border border-white/10 hover:border-[#D4AF37]/40 text-white/70 hover:text-white text-xs transition-all flex items-center gap-1.5"
              >
                <span>X / Twitter:</span>
                <span className="text-[#D4AF37] font-semibold">@{artist.socials.x}</span>
              </a>
            )}
            {artist.website && (
              <a
                href={artist.website}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 text-[#D4AF37] text-xs transition-all flex items-center gap-1.5 font-semibold"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Officiële Website</span>
              </a>
            )}
          </div>
        )}

        {/* TABS SECTION */}
        <div className="mt-8">
          <Tabs defaultValue="tracks" className="w-full">
            <TabsList className="bg-white/5 border border-white/10 p-1 rounded-2xl mb-8 flex-wrap h-auto">
              <TabsTrigger
                value="tracks"
                className="data-[state=active]:bg-[#D4AF37] data-[state=active]:text-black rounded-xl font-semibold px-5 py-2.5 text-xs sm:text-sm"
              >
                <Music2 className="w-4 h-4 mr-2" />
                Tracks & Discografie ({artistTracks.length})
              </TabsTrigger>
              <TabsTrigger
                value="about"
                className="data-[state=active]:bg-[#D4AF37] data-[state=active]:text-black rounded-xl font-semibold px-5 py-2.5 text-xs sm:text-sm"
              >
                <Users className="w-4 h-4 mr-2" />
                Biografie & Profiel
              </TabsTrigger>
              <TabsTrigger
                value="label"
                className="data-[state=active]:bg-[#D4AF37] data-[state=active]:text-black rounded-xl font-semibold px-5 py-2.5 text-xs sm:text-sm"
              >
                <Building2 className="w-4 h-4 mr-2" />
                Label & Rechten
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: TRACKS */}
            <TabsContent value="tracks" className="space-y-3">
              {artistTracks.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-neutral-900/40 border border-white/10 text-white/50">
                  <Music2 className="w-10 h-10 mx-auto text-[#D4AF37]/40 mb-3" />
                  <p className="text-sm font-semibold text-white">Nog geen publieke releases geüpload</p>
                  <p className="text-xs text-white/50 mt-1">Binnenkort verschijnen hier de studio masters van {artist.displayName}.</p>
                </div>
              ) : (
                artistTracks.map((track, idx) => {
                  const isCurrent = currentTrack?.id === track.id;
                  const isCurrentTrackPlaying = isCurrent && isPlaying;

                  return (
                    <motion.div
                      key={track.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03, duration: 0.3 }}
                      className={`flex items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-[#D4AF37]/10 border-[#D4AF37]/40 shadow-[0_0_20px_rgba(212,175,55,0.15)]'
                          : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.06] hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Play button */}
                        <button
                          onClick={() => {
                            if (isCurrentTrackPlaying) {
                              togglePlay();
                            } else {
                              playTrack(track);
                            }
                          }}
                          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                            isCurrentTrackPlaying
                              ? 'bg-[#D4AF37] text-black shadow-lg scale-105'
                              : 'bg-white/10 text-white hover:bg-[#D4AF37] hover:text-black'
                          }`}
                        >
                          {isCurrentTrackPlaying ? (
                            <Pause className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>

                        {/* Track Cover */}
                        <div className="w-12 h-12 rounded-xl overflow-hidden ring-1 ring-white/15 shrink-0 bg-black/60">
                          <TrackCover track={track} className="w-full h-full object-cover" />
                        </div>

                        {/* Info */}
                        <div className="min-w-0">
                          <Link
                            to={`/app/track/${track.id}`}
                            className={`text-sm sm:text-base font-bold truncate hover:underline block ${
                              isCurrent ? 'text-[#D4AF37]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </Link>
                          <p className="text-xs text-white/50 truncate">
                            {artist.displayName} • {track.genre}
                          </p>
                        </div>
                      </div>

                      {/* Right Meta */}
                      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                        <span className="text-xs text-white/40 hidden sm:inline">
                          {(track.playsCount || 0).toLocaleString('nl-NL')} streams
                        </span>
                        <span className="text-xs font-mono text-white/50">{track.durationFormatted}</span>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => likeTrack(track.id)}
                          className="rounded-full text-white/50 hover:text-[#D4AF37]"
                        >
                          <Heart className={`w-4 h-4 ${track.isLiked ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`} />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setShareTrackTarget(track)}
                          className="rounded-full text-white/50 hover:text-white"
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </TabsContent>

            {/* TAB 2: ABOUT / BIO */}
            <TabsContent value="about" className="space-y-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-neutral-900/60 border border-white/10 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Over {artist.displayName}</h3>
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed whitespace-pre-line">
                    {artist.bio}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <span className="text-xs text-white/40 block">Genre & Sound</span>
                    <span className="text-sm font-bold text-[#D4AF37] mt-1 block">{artist.genre}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <span className="text-xs text-white/40 block">Thuisbasis</span>
                    <span className="text-sm font-bold text-white mt-1 block">{artist.location || 'Nederland'}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <span className="text-xs text-white/40 block">Status</span>
                    <span className="text-sm font-bold text-emerald-400 mt-1 block">
                      {artist.verified ? 'Officieel Geverifieerd' : 'Getekend Artiest'}
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* TAB 3: LABEL & RECHTEN */}
            <TabsContent value="label" className="space-y-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-neutral-900/60 border border-white/10 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Zheavenzy Records Roster</h3>
                    <p className="text-sm text-white/70 mt-1 leading-relaxed">
                      {artist.displayName} is officieel onderdeel van het Zheavenzy Records artiestencollectief.
                      Zheavenzy waarborgt 100% behoud van masterrechten, professionele distributie naar 180+ landen,
                      studiofaciliteiten en promotie.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                    <span className="text-xs text-[#D4AF37] font-semibold uppercase tracking-wider">Masterrechten</span>
                    <p className="text-sm font-bold text-white">100% eigendom bij de artiest</p>
                    <p className="text-xs text-white/50">Geen verplichte label lock-in of afstaan van intellectueel eigendom.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                    <span className="text-xs text-[#D4AF37] font-semibold uppercase tracking-wider">Verificatiebeleid</span>
                    <p className="text-sm font-bold text-white">ID / Paspoort Geverifieerd</p>
                    <p className="text-xs text-white/50">Echte artiesten worden beveiligd tegen identiteitsfraude met officiële screening.</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-white/50">Collectief: Zheavenzy Records 2026</span>
                  <Link to="/diensten/artiesten" className="text-xs text-[#D4AF37] hover:underline font-semibold">
                    Meer over Zheavenzy diensten &rarr;
                  </Link>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* RELATED ROSTER ARTISTS */}
        {labelArtists.length > 0 && (
          <div className="mt-16 pt-12 border-t border-white/10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-wider">Meer uit het Label</span>
                <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">Zheavenzy Collectief Roster</h3>
              </div>
              <Link to="/app" className="text-xs text-[#D4AF37] hover:underline font-semibold">
                Bekijk alle artiesten &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {labelArtists.map((other) => (
                <Link
                  key={other.id}
                  to={`/artiest/${other.id}`}
                  className="p-4 rounded-2xl bg-neutral-900/50 border border-white/10 hover:border-[#D4AF37]/50 transition-all flex items-center gap-3.5 group"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden ring-1 ring-white/15 group-hover:ring-[#D4AF37] transition-all shrink-0 bg-black/60">
                    <img src={other.avatarUrl} alt={other.displayName} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-white group-hover:text-[#D4AF37] transition-colors truncate">
                      {other.displayName}
                    </h4>
                    <p className="text-xs text-white/50 truncate mt-0.5">{other.genre}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* VERIFICATION MODAL */}
      <ArtistVerificationModal
        isOpen={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        targetArtist={artist}
        mode={verificationMode}
        onSuccess={() => {
          // Re-fetch / re-render
        }}
      />

      {/* SHARE MODAL */}
      {shareTrackTarget && (
        <ShareTrackModal
          track={shareTrackTarget}
          onClose={() => setShareTrackTarget(null)}
        />
      )}
    </div>
  );
}