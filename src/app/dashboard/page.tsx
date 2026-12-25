'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Invitation, GuestWithRsvp, HostUser, ThemeId, TimelineItem, FaqItem, RsvpCustomField, ContactPerson } from '@/types/database';
import { DataService, INITIAL_DEMO_INVITATION, THIRTEENTH_DEMO_INVITATION, getCanonicalOrigin } from '@/lib/data-service';
import { THEMES, ORDERED_THEME_IDS, THEME_DRESSCODE_ART, THEME_PORTRAIT_ART } from '@/lib/themes';
import { getCardBasePriceInr } from '@/lib/coupon-helper';
import { luxuryAudio } from '@/lib/audio';
import EnvelopeExperience from '@/components/envelope/EnvelopeExperience';
import { EternalLogoBadge } from '@/components/layout/EternalLoader';
import RazorpayCheckoutModal from '@/components/RazorpayCheckoutModal';
import {
  Mail,
  Heart,
  DoorOpen,
  ShieldCheck,
  Users,
  Eye,
  Check,
  X,
  Plus,
  Copy,
  Share2,
  Download,
  Trash2,
  Utensils,
  MessageSquare,
  Clock,
  ExternalLink,
  Search,
  Edit3,
  Layers,
  MapPin,
  LogOut,
  RotateCcw,
  Smartphone,
  Trash,
  Crown,
  Calendar,
  Settings,
  CreditCard,
  RefreshCw,
  Music,
  Volume2,
  Upload,
  CheckSquare,
  Phone,
} from 'lucide-react';

const BUILDER_DRAFT_KEY = 'ev_builder_draft_card';

const LAST_THREE_OPENING_THEMES: ThemeId[] = [
  'kashmir-lotus',
  'shahi-crimson',
  'jodhpur-sapphire',
  'nawabi-zardozi',
];

export default function DashboardPage() {
  const router = useRouter();
  const [hostUser, setHostUser] = useState<HostUser | null>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [allGuests, setAllGuests] = useState<GuestWithRsvp[]>([]);
  const [selectedInvitation, setSelectedInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'overview' | 'builder'>('overview');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [cardSearchQuery, setCardSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'attending' | 'declined' | 'pending'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [newGuestMax, setNewGuestMax] = useState(2);
  const [newGuestGroup, setNewGuestGroup] = useState('Family');

  const [draftCard, setDraftCard] = useState<Invitation>(INITIAL_DEMO_INVITATION);
  const [builderStep, setBuilderStep] = useState<'theme' | 'details'>('theme');
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [showMobilePreviewModal, setShowMobilePreviewModal] = useState(false);
  const [checkoutCard, setCheckoutCard] = useState<Invitation | null>(null);
  const [checkoutMode, setCheckoutMode] = useState<'pay-existing' | 'create-new'>('pay-existing');
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);
  const [rsvpRefreshing, setRsvpRefreshing] = useState(false);
  const [showAllCardRsvps, setShowAllCardRsvps] = useState(false);
  const [laptopPhoneScale, setLaptopPhoneScale] = useState(1);
  const [savedDraftLabel, setSavedDraftLabel] = useState<string | null>(null);
  const [cardToDelete, setCardToDelete] = useState<Invitation | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingCard, setIsDeletingCard] = useState(false);

  // Detect an auto-saved in-progress card so the host can resume exactly where they left
  useEffect(() => {
    if (typeof window === 'undefined' || activeTab !== 'overview') return;
    try {
      const raw = localStorage.getItem(BUILDER_DRAFT_KEY);
      if (!raw) {
        setSavedDraftLabel(null);
        return;
      }
      const parsed = JSON.parse(raw);
      const p1 = parsed?.design_config?.couple_names?.partner1?.trim?.() || '';
      const p2 = parsed?.design_config?.couple_names?.partner2?.trim?.() || '';
      const hasVenue = Boolean(parsed?.venue_details?.venue_name?.trim?.());
      if (p1 || p2 || hasVenue) {
        setSavedDraftLabel([p1, p2].filter(Boolean).join(' & ') || 'Your new card');
      } else {
        setSavedDraftLabel(null);
      }
    } catch {
      setSavedDraftLabel(null);
    }
  }, [activeTab]);

  // Dynamically optimize right-side phone preview scale so the ENTIRE phone fits comfortably on any laptop screen
  useEffect(() => {
    const computeScale = () => {
      if (typeof window === 'undefined') return;
      const availH = window.innerHeight - 96; // Header + sticky top-20 offset + bottom breathing room
      const availW = window.innerWidth >= 1024 ? window.innerWidth * 0.36 : 368;
      const scaleH = availH / 724; // Full phone mockup + "Live Mobile Preview" header bar height
      const scaleW = availW / 368;
      setLaptopPhoneScale(Math.min(1, Math.max(0.58, Math.min(scaleH, scaleW))));
    };
    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, []);

  const refreshGuestsOnly = async () => {
    setRsvpRefreshing(true);
    try {
      const guests = await DataService.getAllGuests();
      setAllGuests(guests);
    } finally {
      setRsvpRefreshing(false);
    }
  };

  // Auto-refresh incoming RSVPs when returning to dashboard tab or periodically while viewing overview
  useEffect(() => {
    if (activeTab !== 'overview') return;
    const onFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshGuestsOnly();
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    const interval = setInterval(refreshGuestsOnly, 25000);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
      clearInterval(interval);
    };
  }, [activeTab]);

  const handleToggleAudioPreview = (trackIdOrUrl: string) => {
    const isNowPlaying = luxuryAudio.togglePreview(trackIdOrUrl);
    setPreviewTrackId(isNowPlaying ? trackIdOrUrl : null);
  };

  const handleCustomAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setSaveToast('Audio file size must be less than 25MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setDraftCard({
        ...draftCard,
        design_config: {
          ...draftCard.design_config,
          music_track: 'custom',
          custom_music_url: dataUrl,
        },
      });
      setSaveToast(`Custom song loaded: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleCustomAudioUrlChange = (url: string) => {
    setDraftCard({
      ...draftCard,
      design_config: {
        ...draftCard.design_config,
        music_track: 'custom',
        custom_music_url: url,
      },
    });
  };

  const loadData = async () => {
    setLoading(true);
    const user = await DataService.getAuthenticatedHost();
    if (!user) {
      window.location.replace('/login?next=/dashboard');
      return;
    }
    setHostUser(user);

    const cards = await DataService.getAllInvitations();
    const guests = await DataService.getAllGuests();
    setInvitations(cards);
    setAllGuests(guests);

    if (cards.length > 0) {
      const current =
        cards.find((c) => c.id === selectedInvitation?.id) ||
        cards.find((c) => guests.some((g) => g.invitation_id === c.id)) ||
        cards[0];
      setSelectedInvitation(current);
    } else {
      setSelectedInvitation(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const themeParam = urlParams.get('theme') as ThemeId | null;
      const isNew = urlParams.get('new') === 'true';
      if (themeParam && THEMES[themeParam]) {
        handleStartCreateNewCard(themeParam);
      } else if (isNew) {
        handleStartCreateNewCard();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartCreateNewCard = (
    themeOverride?: ThemeId | React.MouseEvent | unknown,
    resumeSavedDraft = false
  ) => {
    const selectedTheme =
      typeof themeOverride === 'string' && THEMES[themeOverride as ThemeId]
        ? (themeOverride as ThemeId)
        : 'pearl-veil';
    const newBlankCard: Invitation = {
      id: `draft-${Date.now()}`,
      slug: `wedding-${Math.random().toString(36).substring(2, 7)}`,
      theme_id: selectedTheme,
      title: '',
      event_date: '',
      venue_details: {
        venue_name: '',
        hall_name: '',
        address: '',
        maps_url: '',
        city: '',
        dress_code: '',
      },
      design_config: {
        couple_names: {
          partner1: '',
          partner2: '',
        },
        subtitle: '',
        wax_seal_initial: '',
        music_track: '',
        custom_music_url: '',
        accent_color: '#D4AF37',
        font_style: 'cormorant',
        opening_style:
          selectedTheme === 'nawabi-zardozi'
            ? 'shahi-farmaan'
            : selectedTheme === 'pearl-veil' || selectedTheme === 'kashmir-lotus'
            ? 'frosted-blur'
            : selectedTheme === 'blush-floral'
            ? 'palace-gates'
            : 'lifafa',
        show_timeline: true,
        timeline: [],
        banner_image_url: '',
        show_dress_code: false,
        ladies_attire: '',
        gents_attire: '',
        custom_dresscode_image_url: '',
        show_story: false,
        show_couple_portrait: false,
        custom_portrait_image_url: '',
        story: '',
        show_menu: false,
        menu_starter_title: '',
        menu_starter_desc: '',
        menu_main_title: '',
        menu_main_desc: '',
        menu_dessert_title: '',
        menu_dessert_desc: '',
        show_gifts: false,
        gift_note: '',
        bank_account_holder: '',
        bank_account_number: '',
        show_accommodation: false,
        accommodation_name: '',
        accommodation_note: '',
        accommodation_url: '',
        show_faq: false,
        faqs: [],
        show_wishes: true,
        invitation_wishes: '',
        show_contacts: true,
        contact_numbers: [],
        bride_family: '',
        groom_family: '',
        gallery_images: [],
        show_rsvp: true,
        rsvp_config: {
          ask_phone: true,
          ask_email: false,
          ask_headcount: true,
          max_guests: 6,
          ask_meal: false,
          ask_events: false,
          ask_message: true,
          custom_fields: [],
        },
      },
      is_published: true,
    };

    setEditingCardId(null);
    let initialCard = newBlankCard;
    let restoredDraft = false;
    if (typeof window !== 'undefined') {
      if (resumeSavedDraft) {
        const saved = localStorage.getItem(BUILDER_DRAFT_KEY);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.design_config) {
              initialCard = {
                ...newBlankCard,
                ...parsed,
                id: parsed.id || newBlankCard.id,
                ...(typeof themeOverride === 'string' && THEMES[themeOverride as ThemeId]
                  ? {
                      theme_id: newBlankCard.theme_id,
                      design_config: {
                        ...parsed.design_config,
                        opening_style: newBlankCard.design_config.opening_style,
                      },
                    }
                  : {}),
              };
              restoredDraft = true;
            }
          } catch {}
        }
      } else {
        localStorage.removeItem(BUILDER_DRAFT_KEY);
        setSavedDraftLabel(null);
      }
    }
    setDraftCard(initialCard);
    setBuilderStep(restoredDraft ? 'details' : 'theme');
    setActiveTab('builder');
    if (restoredDraft) {
      setSaveToast('Welcome back! Your previous progress was restored — continue from where you left.');
      setTimeout(() => setSaveToast(null), 3500);
    }
  };

  const handleSelectTheme = (tKey: ThemeId) => {
    setDraftCard((prev) => ({
      ...prev,
      theme_id: tKey,
      design_config: {
        ...prev.design_config,
        opening_style:
          tKey === 'nawabi-zardozi'
            ? 'shahi-farmaan'
            : tKey === 'pearl-veil' || tKey === 'kashmir-lotus'
            ? 'frosted-blur'
            : tKey === 'blush-floral'
            ? 'palace-gates'
            : 'lifafa',
      },
    }));
    setReplayTrigger((p) => p + 1);
  };

  const compressImageToDataUrl = (file: File, maxW = 820): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = () => resolve('');
        img.src = reader.result as string;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  // Center-crop & compress share link preview (OG) image to exact 1200x630 JPEG for WhatsApp/Instagram
  const compressOgImageToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const targetW = 1200;
          const targetH = 630;
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const targetRatio = targetW / targetH;
            const imgRatio = img.width / img.height;
            let sx = 0;
            let sy = 0;
            let sw = img.width;
            let sh = img.height;
            if (imgRatio > targetRatio) {
              sw = img.height * targetRatio;
              sx = (img.width - sw) / 2;
            } else {
              sh = img.width / targetRatio;
              sy = (img.height - sh) / 2;
            }
            ctx.fillStyle = '#FAF7F2';
            ctx.fillRect(0, 0, targetW, targetH);
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
          }
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => resolve('');
        img.src = reader.result as string;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  // Auto-save form draft to localStorage on every change (debounced) so back/refresh never loses work
  useEffect(() => {
    if (typeof window === 'undefined' || activeTab !== 'builder' || editingCardId) return;
    const timer = setTimeout(() => {
      try {
        const toStore = {
          ...draftCard,
          design_config: {
            ...draftCard.design_config,
            // Large uploaded audio data URLs can exceed storage quota; keep only linked URLs
            custom_music_url: draftCard.design_config.custom_music_url?.startsWith('data:')
              ? ''
              : draftCard.design_config.custom_music_url,
          },
        };
        localStorage.setItem(BUILDER_DRAFT_KEY, JSON.stringify(toStore));
      } catch {}
    }, 350);
    return () => clearTimeout(timer);
  }, [draftCard, activeTab, editingCardId]);

  const handleEditExistingCard = (card: Invitation) => {
    setEditingCardId(card.id);
    setDraftCard(JSON.parse(JSON.stringify(card)));
    setBuilderStep('details');
    setActiveTab('builder');
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const p1 = draftCard.design_config.couple_names.partner1?.trim() || '';
    const p2 = draftCard.design_config.couple_names.partner2?.trim() || '';
    if (!p1 || !p2) {
      setSaveToast('Please enter both Bride Name and Groom Name before continuing.');
      setTimeout(() => setSaveToast(null), 3000);
      return;
    }
    if (!draftCard.event_date) {
      setSaveToast('Please select your Wedding Event Date & Time before continuing.');
      setTimeout(() => setSaveToast(null), 3000);
      return;
    }

    const cleanSlug =
      `${p1}-${p2}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `card-${Date.now()}`;

    if (editingCardId) {
      const updated = await DataService.updateInvitation(editingCardId, {
        ...draftCard,
        slug: draftCard.slug || cleanSlug,
      });
      setSelectedInvitation(updated);
      setSaveToast('Card updated. Only filled sections are shown on your invitation.');
      await loadData();
      setTimeout(() => {
        setSaveToast(null);
        setActiveTab('overview');
      }, 1000);
    } else {
      // Payment MUST succeed BEFORE a new card is created & published!
      setCheckoutMode('create-new');
      setCheckoutCard({
        ...draftCard,
        slug: cleanSlug,
        title: draftCard.title?.trim() || `Wedding of ${p1} & ${p2}`,
      });
    }
  };

  const isCardActive = (c: Invitation) =>
    Boolean(c.is_paid && c.is_published) &&
    (c.expires_at ? new Date(c.expires_at).getTime() > Date.now() : true);

  const requestDeleteCard = (card: Invitation) => {
    setDeleteConfirmText('');
    setCardToDelete(card);
  };

  const handleDeleteCard = async (id: string) => {
    setIsDeletingCard(true);
    try {
      await DataService.deleteInvitation(id);
      await loadData();
      setCardToDelete(null);
      setDeleteConfirmText('');
      setSaveToast('Card deleted.');
      setTimeout(() => setSaveToast(null), 2500);
    } catch (err: any) {
      setSaveToast(err?.message || 'Could not delete card. Please try again.');
      setTimeout(() => setSaveToast(null), 3000);
    } finally {
      setIsDeletingCard(false);
    }
  };

  const displayedGuests = showAllCardRsvps
    ? allGuests
    : selectedInvitation
    ? allGuests.filter((g) => g.invitation_id === selectedInvitation.id)
    : [];

  const selectedCardGuests = displayedGuests;

  const totalInvitedParties = selectedCardGuests.length;
  const linksOpenedCount = selectedCardGuests.filter((g) => Boolean(g.link_opened_at)).length;
  const confirmedParties = selectedCardGuests.filter((g) => g.rsvp?.status === 'attending');
  const totalConfirmedHeadcount = confirmedParties.reduce(
    (sum, g) => sum + (g.rsvp?.headcount || 0),
    0
  );
  const declinedCount = selectedCardGuests.filter((g) => g.rsvp?.status === 'declined').length;
  const pendingCount = selectedCardGuests.filter(
    (g) => !g.rsvp || g.rsvp.status === 'pending'
  ).length;

  const mealCounts: Record<string, number> = {};
  confirmedParties.forEach((g) => {
    const meal = g.rsvp?.meal_choice || 'Standard Halal Feast';
    mealCounts[meal] = (mealCounts[meal] || 0) + (g.rsvp?.headcount || 1);
  });

  const getGuestInviteUrl = (guest: GuestWithRsvp, card: Invitation | null = selectedInvitation) => {
    if (!card) return '';
    const origin = getCanonicalOrigin();
    return `${origin}/invite/${card.slug}?guest=${guest.unique_token}`;
  };

  const getCardPublicUrl = (card: Invitation) => {
    const origin = getCanonicalOrigin();
    return `${origin}/invite/${card.slug}`;
  };

  const handleCopyLink = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShareWhatsApp = (guest: GuestWithRsvp, card: Invitation | null = selectedInvitation) => {
    if (!card) return;
    if (!isCardActive(card)) {
      setSaveToast('Please complete ₹99 payment first to publish and share this card on WhatsApp.');
      setTimeout(() => setSaveToast(null), 3500);
      setCheckoutMode('pay-existing');
      setCheckoutCard(card);
      return;
    }
    const url = getGuestInviteUrl(guest, card);
    const couple = `${card.design_config.couple_names.partner1} weds ${card.design_config.couple_names.partner2}`;

    const message =
      `✨ *Royal Wedding Invitation* ✨\n\n` +
      `Dear *${guest.guest_name}*,\n` +
      `With the blessings of our families, we warmly invite you to celebrate the wedding of *${couple}*.\n\n` +
      `💌 Tap below to unseal your personal invitation:\n` +
      `${url}`;

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleShareCardDirectWhatsApp = (card: Invitation) => {
    if (!isCardActive(card)) {
      setSaveToast('Please complete ₹99 payment first to publish and share this card on WhatsApp.');
      setTimeout(() => setSaveToast(null), 3500);
      setCheckoutMode('pay-existing');
      setCheckoutCard(card);
      return;
    }
    const cardGuests = allGuests.filter((g) => g.invitation_id === card.id);
    const firstGuest = cardGuests[0];
    const url = firstGuest ? getGuestInviteUrl(firstGuest, card) : getCardPublicUrl(card);
    const couple = `${card.design_config.couple_names.partner1} weds ${card.design_config.couple_names.partner2}`;

    const message =
      `✨ *Royal Wedding Invitation* ✨\n\n` +
      `With the blessings of our families, we warmly invite you to celebrate the wedding of *${couple}*.\n\n` +
      `💌 Tap below to unseal your personal invitation:\n` +
      `${url}`;

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvitation || !newGuestName.trim()) return;

    await DataService.addGuest(selectedInvitation.id, {
      guest_name: newGuestName.trim(),
      phone: newGuestPhone.trim(),
      email: newGuestEmail.trim(),
      max_allowed_guests: Number(newGuestMax) || 2,
      group_tag: newGuestGroup,
    });

    setNewGuestName('');
    setNewGuestPhone('');
    setNewGuestEmail('');
    setNewGuestMax(2);
    setIsAddModalOpen(false);
    await loadData();
  };

  const handleDeleteGuest = async (guestId: string) => {
    await DataService.deleteGuest(guestId);
    await loadData();
  };

  const sanitizeCsvCell = (raw: string | number | null | undefined): string => {
    const str = String(raw ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    if (!selectedInvitation) return;
    const headers = [
      'Guest Name',
      'Group Tag',
      'Phone',
      'Email',
      'Link Opened',
      'RSVP Status',
      'Confirmed Headcount',
      'Meal Preference',
      'Message & Answers',
      'Personalized URL',
    ];
    const rows = selectedCardGuests.map((g) => [
      sanitizeCsvCell(g.guest_name),
      sanitizeCsvCell(g.group_tag || 'General'),
      sanitizeCsvCell(g.phone || ''),
      sanitizeCsvCell(g.email || ''),
      sanitizeCsvCell(g.link_opened_at ? new Date(g.link_opened_at).toLocaleString() : 'Not Opened'),
      sanitizeCsvCell(g.rsvp?.status?.toUpperCase() || 'PENDING'),
      g.rsvp?.status === 'attending' ? g.rsvp.headcount : 0,
      sanitizeCsvCell(g.rsvp?.meal_choice || ''),
      sanitizeCsvCell(g.rsvp?.message || ''),
      sanitizeCsvCell(getGuestInviteUrl(g)),
    ]);

    const csvText = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${selectedInvitation.slug}-rsvp-list.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredGuests = selectedCardGuests.filter((g) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      g.guest_name.toLowerCase().includes(q) ||
      (g.group_tag || '').toLowerCase().includes(q) ||
      (g.phone || '').toLowerCase().includes(q) ||
      (g.email || '').toLowerCase().includes(q) ||
      (g.rsvp?.message || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return !g.rsvp || g.rsvp.status === 'pending';
    return g.rsvp?.status === statusFilter;
  });

  const countActiveOptionalSections = (card: Invitation) => {
    const c = card.design_config;
    let count = 0;
    if (c.show_timeline !== false && c.timeline?.length > 0) count++;
    if (c.show_dress_code !== false) count++;
    if (c.show_story !== false && c.story?.trim()) count++;
    if (c.show_menu) count++;
    if (c.show_gifts) count++;
    if (c.show_accommodation) count++;
    if (c.show_faq && c.faqs && c.faqs.length > 0) count++;
    return count;
  };

  const addTimelineSlot = () => {
    const nextItem: TimelineItem = {
      id: `${Date.now()}`,
      time: '20:00',
      title: 'WALIMA DAWAT',
      location: 'Main Banquet Hall',
      description: 'Royal Halal Dinner & Blessings',
    };
    setDraftCard({
      ...draftCard,
      design_config: {
        ...draftCard.design_config,
        timeline: [...(draftCard.design_config.timeline || []), nextItem],
      },
    });
  };

  const updateTimelineSlot = (idx: number, field: keyof TimelineItem, val: string) => {
    const list = [...(draftCard.design_config.timeline || [])];
    list[idx] = { ...list[idx], [field]: val };
    setDraftCard({
      ...draftCard,
      design_config: { ...draftCard.design_config, timeline: list },
    });
  };

  const removeTimelineSlot = (idx: number) => {
    const list = (draftCard.design_config.timeline || []).filter((_, i) => i !== idx);
    setDraftCard({
      ...draftCard,
      design_config: { ...draftCard.design_config, timeline: list },
    });
  };

  const addFaqSlot = () => {
    const nextFaq: FaqItem = {
      q: 'Is the catering 100% Halal?',
      a: 'Yes, all dishes and beverages served at our wedding are 100% Halal certified.',
    };
    setDraftCard({
      ...draftCard,
      design_config: {
        ...draftCard.design_config,
        faqs: [...(draftCard.design_config.faqs || []), nextFaq],
      },
    });
  };

  const updateFaqSlot = (idx: number, field: 'q' | 'a', val: string) => {
    const list = [...(draftCard.design_config.faqs || [])];
    list[idx] = { ...list[idx], [field]: val };
    setDraftCard({
      ...draftCard,
      design_config: { ...draftCard.design_config, faqs: list },
    });
  };

  const removeFaqSlot = (idx: number) => {
    const list = (draftCard.design_config.faqs || []).filter((_, i) => i !== idx);
    setDraftCard({
      ...draftCard,
      design_config: { ...draftCard.design_config, faqs: list },
    });
  };

  const isBlushHillsBlankThemePreview =
    builderStep === 'theme' &&
    draftCard.theme_id === 'blush-hills' &&
    !draftCard.design_config.couple_names.partner1?.trim() &&
    !draftCard.design_config.couple_names.partner2?.trim();

  const previewDraftCard: Invitation = isBlushHillsBlankThemePreview
    ? THIRTEENTH_DEMO_INVITATION
    : {
        ...draftCard,
        title: draftCard.title?.trim() || 'Wedding Celebration',
        event_date: draftCard.event_date || '2027-11-20T18:00:00Z',
        venue_details: {
          ...draftCard.venue_details,
          venue_name: draftCard.venue_details.venue_name?.trim() || 'Your Wedding Venue',
          address: draftCard.venue_details.address?.trim() || 'Venue Address',
        },
        design_config: {
          ...draftCard.design_config,
          couple_names: {
            partner1: draftCard.design_config.couple_names.partner1?.trim() || 'BRIDE',
            partner2: draftCard.design_config.couple_names.partner2?.trim() || 'GROOM',
          },
          wax_seal_initial: draftCard.design_config.wax_seal_initial?.trim() || 'E&V',
        },
      };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#291418] font-sans flex flex-col justify-between">
      <div>
      {/* =========================================================================
          EDITORIAL CHAMPAGNE GOLD DASHBOARD HEADER (ETERNAL VOWZ • E&V)
      ========================================================================= */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E2D7BD]/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-0 sm:h-20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
          
          {/* Top Row on Mobile: Logo/Brand on Left, Logout on Right */}
          <div className="flex items-center justify-between w-full sm:w-auto">
            <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <EternalLogoBadge size="sm" animated />
              <div>
                <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#291418] block leading-none">
                  Eternal Vowz
                </span>
                <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.22em] text-[#8B7355] font-medium block mt-0.5">
                  Host Wedding Studio
                </span>
              </div>
            </Link>

            {/* Mobile-only Logout button placed neatly at top right */}
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={async () => {
                  await DataService.logoutHost();
                  router.replace('/login');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E2D7BD] hover:bg-rose-50 hover:border-rose-200 text-[#8B7355] hover:text-rose-700 transition-all text-xs font-semibold shadow-2xs cursor-pointer"
                title="Log out from dashboard"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span>Log Out</span>
              </button>
            </div>
          </div>

          {/* Segmented Center Tabs (Full width on mobile, auto on desktop) */}
          <div className="flex items-center justify-center bg-[#F2ECE1] p-1 rounded-full border border-[#E2D7BD] w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'bg-[#C9A84C] text-white shadow-xs'
                  : 'text-[#8B7355] hover:text-[#291418]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Cards &amp; RSVPs ({invitations.length})</span>
            </button>
            <button
              type="button"
              onClick={handleStartCreateNewCard}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'builder'
                  ? 'bg-[#C9A84C] text-white shadow-xs'
                  : 'text-[#8B7355] hover:text-[#291418]'
              }`}
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>New Card (₹99)</span>
            </button>
          </div>

          {/* Desktop-only User Info & Logout on Right */}
          <div className="hidden sm:flex items-center gap-2 sm:gap-3 shrink-0">
            {hostUser && (
              <div className="hidden lg:block text-right text-xs">
                <span className="text-[#291418] font-semibold block truncate max-w-[150px]">{hostUser.name}</span>
                <span className="text-[11px] text-[#8B7355] block truncate max-w-[150px]">{hostUser.email}</span>
              </div>
            )}
            <button
              type="button"
              onClick={async () => {
                await DataService.logoutHost();
                router.replace('/login');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-white border border-[#E2D7BD] hover:bg-rose-50 hover:border-rose-200 text-[#8B7355] hover:text-rose-700 transition-all text-xs font-semibold shadow-2xs cursor-pointer"
              title="Log out from dashboard"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {saveToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#291418] text-white shadow-lg flex items-center gap-2 text-xs font-medium">
          <Check className="w-4 h-4 text-[#C9A84C] shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* =========================================================================
          TAB 1: ALL CREATED CARDS GRID + LIVE RSVP TRACKER
      ========================================================================= */}
      {activeTab === 'overview' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 space-y-10">
          {/* Section 1: WooowInvites Editorial Host Workspace */}
          {savedDraftLabel && (
            <div className="rounded-2xl border border-[#C9A84C]/60 bg-[#FFF9EA] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-sm font-semibold text-[#291418] block truncate">
                  Unfinished card: {savedDraftLabel}
                </span>
                <span className="text-xs text-[#8B7355]">
                  Your progress was auto-saved. Continue from where you left off.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleStartCreateNewCard(undefined, true)}
                className="shrink-0 px-5 py-2.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Continue Editing
              </button>
            </div>
          )}
          <section className="space-y-6">
            {/* Workspace Header ("Your wedding invitations") */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6EEDB] border border-[#E2D7BD] text-[11px] font-medium text-[#8B7355] mb-2.5">
                  <Crown className="w-3 h-3 text-[#C9A84C]" />
                  <span>Host Workspace &bull; Flat ₹99 / Card</span>
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#291418] leading-tight">
                  Your wedding{' '}
                  <span className="italic text-[#C9A84C]">invitations</span>
                </h1>
                <p className="text-sm text-[#8B7355] mt-1">
                  Every wedding card &amp; live guest RSVP you&apos;re managing, in one place.
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartCreateNewCard}
                className="button-shine inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer shadow-sm shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Invitation</span>
              </button>
            </div>

            {/* 3 Clean WooowInvites Workspace KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white border border-[#E2D7BD]/90 p-5 flex items-center gap-4 editorial-card-shadow">
                <div className="w-11 h-11 rounded-xl bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-2xl font-semibold text-[#291418] block leading-none">
                    {invitations.length}
                  </span>
                  <span className="text-xs text-[#8B7355] block mt-1">
                    Total invitations
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E2D7BD]/90 p-5 flex items-center gap-4 editorial-card-shadow">
                <div className="w-11 h-11 rounded-xl bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-2xl font-semibold text-[#291418] block leading-none">
                    {invitations.filter((c) => {
                      const cCreated = c.created_at ? new Date(c.created_at).getTime() : Date.now();
                      const cExpires = c.expires_at
                        ? new Date(c.expires_at).getTime()
                        : cCreated + 30 * 24 * 60 * 60 * 1000;
                      return c.is_published && cExpires > Date.now();
                    }).length}
                  </span>
                  <span className="text-xs text-[#8B7355] block mt-1">
                    Active / live (30-Day)
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E2D7BD]/90 p-5 flex items-center gap-4 editorial-card-shadow">
                <div className="w-11 h-11 rounded-xl bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-2xl font-semibold text-[#291418] block leading-none">
                    {allGuests
                      .filter((g) => g.rsvp?.status === 'attending')
                      .reduce((sum, g) => sum + (g.rsvp?.headcount || 0), 0)}
                  </span>
                  <span className="text-xs text-[#8B7355] block mt-1">
                    Confirmed RSVP guests
                  </span>
                </div>
              </div>
            </div>

            {/* Clean Search Filter Input (Only when user has created cards) */}
            {invitations.length > 0 && (
              <div className="max-w-md relative">
                <Search className="w-4 h-4 text-[#8B7355] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cardSearchQuery}
                  onChange={(e) => setCardSearchQuery(e.target.value)}
                  placeholder="Search by couple, reveal style, or venue..."
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white border border-[#E2D7BD] text-sm text-[#291418] placeholder:text-[#A5947E] focus:outline-none focus:border-[#C9A84C]"
                />
              </div>
            )}

            {/* Empty State when no real cards exist yet */}
            {!loading && invitations.length === 0 ? (
              <div className="rounded-2xl bg-white border border-dashed border-[#E2D7BD] p-10 sm:p-14 text-center space-y-4 editorial-card-shadow">
                <div className="w-14 h-14 rounded-2xl bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center mx-auto">
                  <Crown className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#291418]">
                    No wedding invitations yet
                  </h3>
                  <p className="text-sm text-[#8B7355]">
                    Create your first bespoke 3D wedding card — customize your names, venue, and theme, then publish for flat ₹99 (valid 30 days).
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleStartCreateNewCard}
                    className="button-shine inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Your First Wedding Card</span>
                  </button>
                </div>
              </div>
            ) : (
            /* WooowInvites Sleek Horizontal Invitation Rows */
            <div className="space-y-3">
              {invitations
                .filter((card) => {
                  const q = cardSearchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    `${card.design_config.couple_names.partner1} ${card.design_config.couple_names.partner2}`
                      .toLowerCase()
                      .includes(q) ||
                    card.title.toLowerCase().includes(q) ||
                    card.venue_details.venue_name.toLowerCase().includes(q) ||
                    card.slug.toLowerCase().includes(q)
                  );
                })
                .map((card) => {
                  const isSelected = card.id === selectedInvitation?.id;
                  const theme = THEMES[card.theme_id] || THEMES['tuscan-sunset'];
                  const cardGuests = allGuests.filter((g) => g.invitation_id === card.id);
                  const cardOpened = cardGuests.filter((g) => Boolean(g.link_opened_at)).length;
                  const cardAttending = cardGuests
                    .filter((g) => g.rsvp?.status === 'attending')
                    .reduce((s, g) => s + (g.rsvp?.headcount || 0), 0);
                  const optionalCount = countActiveOptionalSections(card);
                  const isFarmaan =
                    card.design_config.opening_style === 'shahi-farmaan' ||
                    (card.theme_id === 'nawabi-zardozi' && !card.design_config.opening_style);
                  const isFrostedBlur =
                    !isFarmaan &&
                    (card.design_config.opening_style === 'frosted-blur' ||
                      (card.theme_id === 'pearl-veil' && !card.design_config.opening_style));
                  const isGates =
                    !isFarmaan &&
                    !isFrostedBlur &&
                    (card.design_config.opening_style === 'palace-gates' ||
                      (card.theme_id === 'blush-floral' && card.design_config.opening_style !== 'lifafa'));
                  const createdMs = card.created_at ? new Date(card.created_at).getTime() : Date.now();
                  const expiresMs = card.expires_at
                    ? new Date(card.expires_at).getTime()
                    : createdMs + 30 * 24 * 60 * 60 * 1000;
                  const daysRemaining = Math.max(0, Math.ceil((expiresMs - Date.now()) / (1000 * 60 * 60 * 24)));

                  return (
                    <div
                      key={card.id}
                      onClick={() => setSelectedInvitation(card)}
                      className={`rounded-2xl bg-white border px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#C9A84C] ring-1 ring-[#C9A84C] shadow-[0_10px_30px_-12px_rgba(201,168,76,0.35)]'
                          : 'border-[#E2D7BD]/90 hover:border-[#C9A84C]/70 hover:shadow-xs'
                      }`}
                    >
                      {/* Left: Crest + Couple Name + Active Badge + Event Subline */}
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center font-serif font-bold text-xs text-white shrink-0 border border-[#D4AF37]/40 shadow-2xs"
                          style={{ backgroundColor: theme.previewColor }}
                        >
                          {card.design_config.wax_seal_initial || 'E&V'}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-xl font-semibold text-[#291418] leading-none">
                              {card.design_config.couple_names.partner1} &amp;{' '}
                              {card.design_config.couple_names.partner2}
                            </h3>
                            {card.is_paid && daysRemaining > 0 && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span>Live • Active ({daysRemaining}d left)</span>
                              </span>
                            )}
                            {card.is_paid && daysRemaining <= 0 && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                <span>Expired (Pass Ended)</span>
                              </span>
                            )}
                            {!card.is_paid && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                <span>Draft • Unpaid</span>
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E2D7BD] text-[#5A4636] text-[10px] font-medium">
                              {isFarmaan ? (
                                <>
                                  <Crown className="w-3 h-3 text-[#C9A84C]" />
                                  <span>3D Palace Formation</span>
                                </>
                              ) : isFrostedBlur ? (
                                <>
                                  <Eye className="w-3 h-3 text-[#C9A84C]" />
                                  <span>Frosted-Blur Veil</span>
                                </>
                              ) : isGates ? (
                                <>
                                  <DoorOpen className="w-3 h-3 text-[#C9A84C]" />
                                  <span>3D Palace Gates</span>
                                </>
                              ) : (
                                <>
                                  <Mail className="w-3 h-3 text-[#C9A84C]" />
                                  <span>3D Royal Lifafa</span>
                                </>
                              )}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8B7355]">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-[#C9A84C]" />
                              <span>
                                {new Date(card.event_date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1 truncate max-w-[240px]">
                              <MapPin className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" />
                              <span className="truncate">{card.venue_details.venue_name}</span>
                            </span>
                            <span>&bull;</span>
                            <span>
                              {cardGuests.length} invited &middot; {cardOpened} opened &middot;{' '}
                              <strong className="text-emerald-700 font-semibold">{cardAttending} attending</strong>
                            </span>
                            <span className="hidden xl:inline text-[#A5947E]">
                              ({optionalCount} optional blocks)
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: WooowInvites Action Row (Preview · Edit · Gold Manage) */}
                      <div
                        className="flex flex-wrap items-center gap-2 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isCardActive(card) ? (
                          <Link
                            href={`/invite/${card.slug}${
                              cardGuests[0] ? `?guest=${cardGuests[0].unique_token}` : ''
                            }`}
                            target="_blank"
                            rel="noopener noreferrer"
                            prefetch={false}
                            className="px-3.5 py-2 rounded-md bg-white hover:bg-[#FAF7F2] border border-[#E2D7BD] text-[#5A4636] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-[#8B7355]" />
                            <span>Preview</span>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              handleEditExistingCard(card);
                              setShowMobilePreviewModal(true);
                            }}
                            className="px-3.5 py-2 rounded-md bg-white hover:bg-[#FAF7F2] border border-[#E2D7BD] text-[#5A4636] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Preview draft privately inside studio"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#8B7355]" />
                            <span>Preview</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleEditExistingCard(card)}
                          className="px-3.5 py-2 rounded-md bg-white hover:bg-[#FAF7F2] border border-[#E2D7BD] text-[#291418] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#8B7355]" />
                          <span>Edit</span>
                        </button>

                        {card.is_paid && daysRemaining <= 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setCheckoutMode('pay-existing');
                              setCheckoutCard(card);
                            }}
                            className="px-3.5 py-2 rounded-md bg-[#291418] hover:bg-[#3e1f25] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5 text-[#E6CFA0]" />
                            <span>Reactivate (₹{getCardBasePriceInr(card.theme_id)})</span>
                          </button>
                        )}

                        {!card.is_paid && (
                          <button
                            type="button"
                            onClick={() => {
                              setCheckoutMode('pay-existing');
                              setCheckoutCard(card);
                            }}
                            className="px-4 py-2 rounded-md bg-[#291418] hover:bg-[#3e1f25] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5 text-[#E6CFA0]" />
                            <span>Pay ₹{getCardBasePriceInr(card.theme_id)} &amp; Publish</span>
                          </button>
                        )}

                        {isCardActive(card) && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedInvitation(card);
                                const el = document.getElementById('rsvp-manager');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="px-4 py-2 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                            >
                              <Settings className="w-3.5 h-3.5" />
                              <span>{isSelected ? 'Managing RSVPs' : 'Manage'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleShareCardDirectWhatsApp(card)}
                              className="px-3.5 py-2 rounded-md bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                              title="Share Card on WhatsApp"
                            >
                              <Share2 className="w-3.5 h-3.5 fill-white" />
                              <span>WhatsApp</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyLink(getCardPublicUrl(card), card.id)}
                              className="p-2 rounded-md border border-[#E2D7BD] bg-white hover:bg-[#FAF7F2] text-[#8B7355] hover:text-[#291418] transition-colors cursor-pointer"
                              title="Copy Public Card Link"
                            >
                              {copiedId === card.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => requestDeleteCard(card)}
                          className="p-2 rounded-md hover:bg-rose-50 text-[#A5947E] hover:text-rose-600 transition-colors cursor-pointer"
                          title="Delete Card"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
            )}
          </section>

          {/* Section 2: RSVP Tracker for Selected Card */}
          {selectedInvitation && (
          <section id="rsvp-manager" className="space-y-5 pt-8 border-t border-[#E2D7BD]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#C9A84C] font-semibold block mb-0.5">
                  Selected Invitation &bull; Live RSVP Manager
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#291418]">
                  Guest List &amp; RSVPs &mdash;{' '}
                  <span className="italic text-[#C9A84C]">
                    {selectedInvitation.design_config.couple_names.partner1} &amp;{' '}
                    {selectedInvitation.design_config.couple_names.partner2}
                  </span>
                </h2>
                <p className="text-xs text-[#8B7355] mt-0.5">
                  Track read receipts, confirmed attendance, and share personalized WhatsApp links.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {invitations.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setShowAllCardRsvps((v) => !v)}
                    className={`px-3 py-2.5 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                      showAllCardRsvps
                        ? 'bg-[#291418] text-white border-[#291418]'
                        : 'bg-white hover:bg-[#F6EEDB] border-[#E2D7BD] text-[#5A4636]'
                    }`}
                  >
                    {showAllCardRsvps ? `Showing All Cards (${allGuests.length})` : 'Show All Cards'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={refreshGuestsOnly}
                  disabled={rsvpRefreshing}
                  className="px-3 py-2.5 rounded-md bg-white hover:bg-[#F6EEDB] border border-[#E2D7BD] text-[#291418] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  title="Check latest submitted RSVPs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#C9A84C] ${rsvpRefreshing ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-4 py-2.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Guest</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="px-4 py-2.5 rounded-md bg-white hover:bg-[#F6EEDB] border border-[#E2D7BD] text-[#291418] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#C9A84C]" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* 4 Clean Summary Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-[#E2D7BD]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-[#8B7355]">Invited Parties</span>
                  <Users className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div className="text-2xl font-semibold text-[#291418]">{totalInvitedParties}</div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#E2D7BD]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-[#8B7355]">Links Opened</span>
                  <Eye className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div className="text-2xl font-semibold text-[#291418]">{linksOpenedCount}</div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#E2D7BD]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-[#8B7355]">Confirmed Headcount</span>
                  <Check className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-semibold text-emerald-700">
                  {totalConfirmedHeadcount}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#E2D7BD]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-[#8B7355]">Declined / Pending</span>
                  <Clock className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div className="text-2xl font-semibold text-[#291418]">
                  {declinedCount} <span className="text-sm font-normal text-[#8B7355]">/ {pendingCount}</span>
                </div>
              </div>
            </div>

            {/* Meal Summary Bar */}
            {Object.keys(mealCounts).length > 0 && (
              <div className="bg-white rounded-xl p-4 border border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-700">
                  <Utensils className="w-4 h-4 text-neutral-400" />
                  <span>Catering Meal Summary:</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {Object.entries(mealCounts).map(([meal, count]) => (
                    <div
                      key={meal}
                      className="px-2.5 py-1 rounded-md bg-neutral-100 text-xs flex items-center gap-1.5"
                    >
                      <span className="font-semibold text-neutral-900">{count}x</span>
                      <span className="text-neutral-600">{meal}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Guest Table Card */}
            <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
              <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search guest name..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs focus:outline-none focus:border-neutral-900"
                  />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto">
                  {(['all', 'attending', 'pending', 'declined'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                        statusFilter === st
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center text-xs text-neutral-400">Loading guests...</div>
              ) : filteredGuests.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm font-medium text-neutral-700">No guests found</p>
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-medium"
                  >
                    + Add Guest
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-neutral-200">
                  {filteredGuests.map((guest) => {
                    const guestCard = invitations.find((c) => c.id === guest.invitation_id) || selectedInvitation;
                    const inviteUrl = getGuestInviteUrl(guest, guestCard);
                    const isCopied = copiedId === guest.id;
                    const rsvpStatus = guest.rsvp?.status || 'pending';

                    return (
                      <div
                        key={guest.id}
                        className="p-4 hover:bg-neutral-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/invite/${guestCard.slug}?guest=${guest.unique_token}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              prefetch={false}
                              className="text-sm font-semibold text-neutral-900 hover:underline inline-flex items-center gap-1"
                            >
                              <span>{guest.guest_name}</span>
                              <ExternalLink className="w-3 h-3 text-neutral-400" />
                            </Link>
                            {showAllCardRsvps && guestCard && (
                              <span className="px-2 py-0.5 rounded-md bg-[#FAF3E0] text-[#8B6508] text-[10px] font-semibold">
                                {guestCard.design_config.couple_names.partner1} &amp; {guestCard.design_config.couple_names.partner2}
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 text-[11px]">
                              {guest.group_tag || 'Family'} &bull; Max {guest.max_allowed_guests}
                            </span>

                            {guest.link_opened_at ? (
                              <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 text-[11px] inline-flex items-center gap-1">
                                <Eye className="w-3 h-3 text-neutral-500" />
                                <span>Opened</span>
                              </span>
                            ) : (
                              <span className="text-[11px] text-neutral-400">Unopened</span>
                            )}

                            {rsvpStatus === 'attending' && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
                                Attending ({guest.rsvp?.headcount})
                              </span>
                            )}
                            {rsvpStatus === 'declined' && (
                              <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-medium">
                                Declined
                              </span>
                            )}
                            {rsvpStatus === 'pending' && (
                              <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-500 text-[11px]">
                                Pending
                              </span>
                            )}
                          </div>

                          {(guest.phone || guest.email || guest.rsvp?.meal_choice || guest.rsvp?.message) && (
                            <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 pt-0.5">
                              {guest.phone && (
                                <span className="inline-flex items-center gap-1 text-neutral-700 font-medium">
                                  <span>📞 {guest.phone}</span>
                                </span>
                              )}
                              {guest.email && (
                                <span className="inline-flex items-center gap-1 text-neutral-700">
                                  <span>✉️ {guest.email}</span>
                                </span>
                              )}
                              {guest.rsvp?.meal_choice && (
                                <span className="inline-flex items-center gap-1 text-neutral-700">
                                  <Utensils className="w-3 h-3 text-neutral-400" />
                                  <span>{guest.rsvp.meal_choice}</span>
                                </span>
                              )}
                              {guest.rsvp?.message && (
                                <span className="inline-flex items-center gap-1 italic">
                                  <MessageSquare className="w-3 h-3 text-neutral-400 shrink-0" />
                                  <span>&ldquo;{guest.rsvp.message}&rdquo;</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(inviteUrl, guest.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-neutral-50 border border-neutral-300 text-neutral-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-neutral-400" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleShareWhatsApp(guest)}
                            className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(guest.id)}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-neutral-100 transition-colors cursor-pointer"
                            title="Delete Guest"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
          )}
        </main>
      )}

      {/* =========================================================================
          TAB 2: MINIMALIST SMART CARD BUILDER
      ========================================================================= */}
      {activeTab === 'builder' && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-200">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <button
                  type="button"
                  onClick={() => setBuilderStep('theme')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    builderStep === 'theme'
                      ? 'bg-[#291418] text-[#F5DF9B]'
                      : 'bg-[#F6EEDB] text-[#8B7355] hover:bg-[#EFE3C8]'
                  }`}
                >
                  <span>1. Choose Theme</span>
                </button>
                <span className="text-neutral-300 text-xs">&rarr;</span>
                <button
                  type="button"
                  onClick={() => setBuilderStep('details')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    builderStep === 'details'
                      ? 'bg-[#291418] text-[#F5DF9B]'
                      : 'bg-[#F6EEDB] text-[#8B7355] hover:bg-[#EFE3C8]'
                  }`}
                >
                  <span>2. Card Details</span>
                </button>
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
                {editingCardId
                  ? `Edit Card: ${draftCard.title}`
                  : builderStep === 'theme'
                  ? 'Choose Your Wedding Theme'
                  : 'Fill Your Wedding Card Details'}
              </h1>
              <p className="text-xs text-neutral-500 mt-0.5">
                {builderStep === 'theme'
                  ? 'Pick a theme and preview how it opens & looks before filling your details.'
                  : 'Fill the main details below. Optional sections only appear on the card if turned ON.'}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowMobilePreviewModal(true)}
                className="lg:hidden px-3 py-2 rounded-lg bg-white border border-neutral-300 text-neutral-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>

              {builderStep === 'details' && (
                <button
                  type="button"
                  onClick={() => setBuilderStep('theme')}
                  className="px-3.5 py-2 rounded-lg bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50 text-xs font-medium cursor-pointer"
                >
                  &larr; Change Theme
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-3.5 py-2 rounded-lg bg-white border border-neutral-300 text-neutral-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>

              {builderStep === 'theme' ? (
                <button
                  type="button"
                  onClick={() => {
                    setBuilderStep('details');
                    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-5 py-2 rounded-lg bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <span>Next: Fill Details &rarr;</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveCard}
                  className="px-4 py-2 rounded-lg bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {!editingCardId && <CreditCard className="w-3.5 h-3.5" />}
                  <span>{editingCardId ? 'Save Changes' : `Pay ₹${getCardBasePriceInr(draftCard.theme_id)} & Publish`}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
            {/* Left Column: Step 1 Theme Gallery OR Step 2 Details Form */}
            {builderStep === 'theme' ? (
              <div className="lg:col-span-7 space-y-5">
                <div className="rounded-xl bg-white border border-neutral-200 p-4 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B7355]">
                        Step 1 of 2 &bull; 13 Signature Suites
                      </span>
                      <h2 className="text-base font-semibold text-neutral-900 mt-0.5">
                        Select &amp; Preview Your Invitation Theme
                      </h2>
                    </div>
                    <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF6EE] border border-[#E2D7BD] text-[11px] font-medium text-[#291418]">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: THEMES[draftCard.theme_id]?.previewColor || '#C9A84C' }}
                      />
                      <span>{THEMES[draftCard.theme_id]?.name}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {ORDERED_THEME_IDS.map((tKey) => {
                      const t = THEMES[tKey];
                      const active = draftCard.theme_id === tKey;
                      return (
                        <div
                          key={tKey}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectTheme(tKey)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectTheme(tKey);
                            }
                          }}
                          className={`group relative p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between overflow-hidden shadow-2xs ${
                            active
                              ? 'border-[#C9A84C] bg-[#FAF6EE] ring-2 ring-[#C9A84C]'
                              : 'border-neutral-200 hover:border-[#C9A84C]/60 bg-white hover:shadow-xs'
                          }`}
                        >
                          <div className="relative aspect-[9/12] w-full rounded-lg overflow-hidden bg-neutral-100 mb-2">
                            <img
                              src={t.heroImg || 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/tuscan-haveli/hero-haveli-courtyard.jpg'}
                              alt={t.name}
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                            {t.badge && (
                              <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-xs text-[8.5px] font-semibold text-[#FFF4CF]">
                                {t.badge}
                              </div>
                            )}
                            <div
                              className={`absolute bottom-7 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold shadow-xs ${
                                getCardBasePriceInr(tKey) > 99
                                  ? 'bg-[#C9A84C] text-white'
                                  : 'bg-black/65 text-[#FFF4CF]'
                              }`}
                            >
                              ₹{getCardBasePriceInr(tKey)}
                            </div>
                            {active && (
                              <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#C9A84C] text-white flex items-center justify-center shadow-xs">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            )}
                            <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-white shadow-xs shrink-0"
                                style={{ backgroundColor: t.previewColor }}
                              />
                              <span className="text-[11px] font-semibold text-white drop-shadow-xs truncate">
                                {t.name}
                              </span>
                            </div>
                          </div>

                          <div className="px-0.5 space-y-2">
                            <div className="text-[10px] text-neutral-500 line-clamp-1">
                              {t.subtitle || t.name}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectTheme(tKey);
                                  setShowMobilePreviewModal(true);
                                }}
                                className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-[10.5px] font-semibold text-neutral-800 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3 h-3 text-[#C9A84C]" />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectTheme(tKey);
                                }}
                                className={`flex-1 inline-flex items-center justify-center px-2 py-1.5 rounded-lg text-[10.5px] font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#291418] text-[#F5DF9B]'
                                    : 'bg-[#FAF6EE] hover:bg-[#F2E7CF] text-[#291418] border border-[#E2D7BD]'
                                }`}
                              >
                                {active ? 'Selected' : 'Select'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Next CTA */}
                  <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-xs text-neutral-600">
                      Selected:{' '}
                      <strong className="text-neutral-900">
                        {THEMES[draftCard.theme_id]?.name || 'Royal Theme'}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBuilderStep('details');
                        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>Next: Fill Card Details &rarr;</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
            <form onSubmit={handleSaveCard} className="lg:col-span-7 space-y-6">
              {/* Top of Form: Share Link Preview Thumbnail (WhatsApp / Instagram / Meta og:image) */}
              {(() => {
                const customBanner = draftCard.design_config.banner_image_url?.trim() || '';
                const previewTitle =
                  draftCard.design_config.couple_names.partner1?.trim() &&
                  draftCard.design_config.couple_names.partner2?.trim()
                    ? `Royal Wedding Invitation • ${draftCard.design_config.couple_names.partner1.trim()} weds ${draftCard.design_config.couple_names.partner2.trim()}`
                    : 'Royal Wedding Invitation • Bride weds Groom';
                return (
                  <div className="rounded-xl bg-white border border-neutral-200 p-5 sm:p-6 space-y-3">
                    <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9F7E28]">
                          Share Link Preview (Optional)
                        </span>
                        <h2 className="text-base font-semibold text-neutral-900 mt-0.5">
                          WhatsApp &amp; Instagram Link Photo
                        </h2>
                        <p className="text-[11.5px] text-neutral-500 mt-0.5">
                          Jab aap card ka URL share karenge, to preview me yehi photo dikhegi. Default rakhne par royal couple illustration dikhega.
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                          customBanner
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-neutral-100 text-neutral-600 border border-neutral-200'
                        }`}
                      >
                        {customBanner ? 'Custom' : 'Default'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      {/* Live Link Preview Card Mockup */}
                      <div className="sm:col-span-6 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-50 shadow-2xs">
                        <div className="aspect-[1200/630] w-full bg-[#FAF7F2] overflow-hidden">
                          <img
                            src={customBanner || '/assets/og-wedding-couple.jpg'}
                            alt="Share link preview mockup"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="px-3 py-2 bg-white border-t border-neutral-100">
                          <p className="text-[11px] font-semibold text-neutral-900 truncate">
                            {previewTitle}
                          </p>
                          <p className="text-[10px] text-neutral-500 truncate">
                            eternalvowz.dpdns.org
                          </p>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="sm:col-span-6 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold cursor-pointer shadow-2xs transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{customBanner ? 'Change Share Photo' : 'Upload New Photo'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const dataUrl = await compressOgImageToDataUrl(f);
                                if (dataUrl) {
                                  setDraftCard((prev) => ({
                                    ...prev,
                                    design_config: {
                                      ...prev.design_config,
                                      banner_image_url: dataUrl,
                                    },
                                  }));
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {customBanner && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftCard((prev) => ({
                                  ...prev,
                                  design_config: {
                                    ...prev.design_config,
                                    banner_image_url: '',
                                  },
                                }))
                              }
                              className="px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-medium text-rose-700 cursor-pointer transition-colors"
                            >
                              Reset to Default
                            </button>
                          )}
                        </div>
                        <input
                          type="url"
                          value={customBanner.startsWith('data:') ? '' : customBanner}
                          onChange={(e) =>
                            setDraftCard((prev) => ({
                              ...prev,
                              design_config: {
                                ...prev.design_config,
                                banner_image_url: e.target.value,
                              },
                            }))
                          }
                          placeholder="Or paste image URL (https://...)"
                          className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                        />
                        <p className="text-[10.5px] text-neutral-500 leading-relaxed">
                          Best ratio: 1200 &times; 630 landscape (uploaded photo auto-fits cleanly).
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Step 1: Required Main Details */}
              <div className="rounded-xl bg-white border border-neutral-200 p-5 sm:p-6 space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    Step 1 &bull; Main Details (Required)
                  </span>
                  <h2 className="text-base font-semibold text-neutral-900 mt-0.5">
                    Couple Names, Date &amp; Venue
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Bride Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={draftCard.design_config.couple_names.partner1}
                      placeholder="Enter Bride Name"
                      onChange={(e) => {
                        const p1 = e.target.value;
                        const p2 = draftCard.design_config.couple_names.partner2;
                        const initial =
                          p1.trim() || p2.trim()
                            ? `${p1.trim()?.[0]?.toUpperCase() || 'E'}&${p2.trim()?.[0]?.toUpperCase() || 'V'}`
                            : 'E&V';
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            couple_names: { partner1: p1, partner2: p2 },
                            wax_seal_initial: initial,
                          },
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Groom Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={draftCard.design_config.couple_names.partner2}
                      placeholder="Enter Groom Name"
                      onChange={(e) => {
                        const p1 = draftCard.design_config.couple_names.partner1;
                        const p2 = e.target.value;
                        const initial =
                          p1.trim() || p2.trim()
                            ? `${p1.trim()?.[0]?.toUpperCase() || 'E'}&${p2.trim()?.[0]?.toUpperCase() || 'V'}`
                            : 'E&V';
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            couple_names: { partner1: p1, partner2: p2 },
                            wax_seal_initial: initial,
                          },
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Event Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={draftCard.title}
                      placeholder="e.g., Nikah & Walima Celebration"
                      onChange={(e) => setDraftCard({ ...draftCard, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Event Date &amp; Time *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={draftCard.event_date ? draftCard.event_date.slice(0, 16) : ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setDraftCard({
                          ...draftCard,
                          event_date: raw && !isNaN(new Date(raw).getTime()) ? new Date(raw).toISOString() : '',
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Top Invitation Line
                  </label>
                  <input
                    type="text"
                    value={draftCard.design_config.subtitle || ''}
                    onChange={(e) =>
                      setDraftCard({
                        ...draftCard,
                        design_config: { ...draftCard.design_config, subtitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Venue Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={draftCard.venue_details.venue_name}
                      placeholder="Enter Venue Name"
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          venue_details: {
                            ...draftCard.venue_details,
                            venue_name: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Google Maps Link (Optional)
                    </label>
                    <input
                      type="text"
                      value={draftCard.venue_details.maps_url}
                      placeholder="https://maps.google.com/..."
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          venue_details: { ...draftCard.venue_details, maps_url: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Venue Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={draftCard.venue_details.address}
                      placeholder="Enter full venue address"
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          venue_details: { ...draftCard.venue_details, address: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                {/* Dulha & Dulhan Family Details (Optional — Auto-hides if left blank) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-100">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Bride&apos;s Family Details (Optional)
                    </label>
                    <input
                      type="text"
                      value={draftCard.design_config.bride_family || ''}
                      placeholder="e.g. Daughter of Mr. & Mrs. Tariq Siddiqui"
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            bride_family: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Groom&apos;s Family Details (Optional)
                    </label>
                    <input
                      type="text"
                      value={draftCard.design_config.groom_family || ''}
                      placeholder="e.g. Son of Mr. & Mrs. Imran Qureshi"
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            groom_family: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                {/* Optional Photo Gallery (Up to 3 Images — Hidden if none uploaded) */}
                <div className="pt-3 border-t border-neutral-100 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-neutral-700">
                      Couple / Wedding Photos (Optional &bull; Up to 3 Images &mdash; Dedicated Photo Page)
                    </label>
                    {(draftCard.design_config.gallery_images || []).length < 3 && (
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF6EE] hover:bg-[#F3E9D6] border border-[#E2D7BD] text-[11px] font-semibold text-[#291418] transition-colors cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>Add Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            if (!files.length) return;
                            const existing = draftCard.design_config.gallery_images || [];
                            const remaining = Math.max(0, 3 - existing.length);
                            const toProcess = files.slice(0, remaining);
                            Promise.all(
                              toProcess.map(
                                (file) =>
                                  new Promise<string>((resolve) => {
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                      const img = new Image();
                                      img.onload = () => {
                                        const maxW = 720;
                                        const scale = img.width > maxW ? maxW / img.width : 1;
                                        const canvas = document.createElement('canvas');
                                        canvas.width = Math.round(img.width * scale);
                                        canvas.height = Math.round(img.height * scale);
                                        const ctx = canvas.getContext('2d');
                                        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                                        resolve(canvas.toDataURL('image/jpeg', 0.78));
                                      };
                                      img.onerror = () => resolve('');
                                      img.src = reader.result as string;
                                    };
                                    reader.onerror = () => resolve('');
                                    reader.readAsDataURL(file);
                                  })
                              )
                            ).then((dataUrls) => {
                              const valid = dataUrls.filter(Boolean);
                              if (!valid.length) return;
                              setDraftCard((prev) => ({
                                ...prev,
                                design_config: {
                                  ...prev.design_config,
                                  gallery_images: [
                                    ...(prev.design_config.gallery_images || []),
                                    ...valid,
                                  ].slice(0, 3),
                                },
                              }));
                            });
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                  </div>

                  {(draftCard.design_config.gallery_images || []).length === 0 ? (
                    <p className="text-[11px] text-neutral-500">
                      Upload up to 3 photos to show a staggered Polaroid gallery on your card. Leave empty to hide this section.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {(draftCard.design_config.gallery_images || []).map((imgSrc, gIdx) => (
                        <div
                          key={gIdx}
                          className="relative aspect-[4/5] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100"
                        >
                          <img
                            src={imgSrc}
                            alt={`Photo ${gIdx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setDraftCard((prev) => ({
                                ...prev,
                                design_config: {
                                  ...prev.design_config,
                                  gallery_images: (prev.design_config.gallery_images || []).filter(
                                    (_, i) => i !== gIdx
                                  ),
                                },
                              }));
                            }}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                            title="Remove photo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Wedding Wishes / Warm Guest Invitation Note (Shown on all cards) */}
                <div className="pt-3 border-t border-neutral-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-neutral-700">
                      Wedding Wishes / Guest Invitation Message
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftCard.design_config.show_wishes !== false}
                        onChange={(e) =>
                          setDraftCard({
                            ...draftCard,
                            design_config: {
                              ...draftCard.design_config,
                              show_wishes: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-neutral-300 text-neutral-900 focus:ring-0"
                      />
                      <span>Show on card</span>
                    </label>
                  </div>
                  {draftCard.design_config.show_wishes !== false && (
                    <textarea
                      rows={2}
                      value={draftCard.design_config.invitation_wishes || ''}
                      placeholder="With the blessings of Almighty and our beloved families, we warmly invite you and your loved ones to grace our wedding celebration with your prayers, love, and presence."
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            invitation_wishes: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 resize-none"
                    />
                  )}
                </div>

                {/* Family / Host Contact Numbers (Tap-to-Call on Card) */}
                <div className="pt-3 border-t border-neutral-100 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#8B7355]" />
                      <label className="block text-xs font-medium text-neutral-700">
                        Contact Numbers (Optional)
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const existing: ContactPerson[] = draftCard.design_config.contact_numbers || [];
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_contacts: true,
                            contact_numbers: [...existing, { name: '', relation: '', phone: '' }],
                          },
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF6EE] hover:bg-[#F3E9D6] border border-[#E2D7BD] text-[11px] font-semibold text-[#291418] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Contact</span>
                    </button>
                  </div>

                  {(draftCard.design_config.contact_numbers || []).length === 0 ? (
                    <p className="text-[11px] text-neutral-500">
                      Add family or host phone numbers so guests can easily call for directions or help.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {(draftCard.design_config.contact_numbers || []).map((contact, cIdx) => (
                        <div
                          key={cIdx}
                          className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 items-center"
                        >
                          <input
                            type="text"
                            value={contact.name}
                            placeholder="Contact Name"
                            onChange={(e) => {
                              const next = [...(draftCard.design_config.contact_numbers || [])];
                              next[cIdx] = { ...next[cIdx], name: e.target.value };
                              setDraftCard({
                                ...draftCard,
                                design_config: { ...draftCard.design_config, contact_numbers: next },
                              });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                          />
                          <input
                            type="text"
                            value={contact.relation || ''}
                            placeholder="Role (e.g. Groom's Father)"
                            onChange={(e) => {
                              const next = [...(draftCard.design_config.contact_numbers || [])];
                              next[cIdx] = { ...next[cIdx], relation: e.target.value };
                              setDraftCard({
                                ...draftCard,
                                design_config: { ...draftCard.design_config, contact_numbers: next },
                              });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                          />
                          <input
                            type="tel"
                            value={contact.phone}
                            placeholder="+91 98765 43210"
                            onChange={(e) => {
                              const next = [...(draftCard.design_config.contact_numbers || [])];
                              next[cIdx] = { ...next[cIdx], phone: e.target.value };
                              setDraftCard({
                                ...draftCard,
                                design_config: { ...draftCard.design_config, contact_numbers: next },
                              });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (draftCard.design_config.contact_numbers || []).filter(
                                (_, i) => i !== cIdx
                              );
                              setDraftCard({
                                ...draftCard,
                                design_config: { ...draftCard.design_config, contact_numbers: next },
                              });
                            }}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer justify-self-end"
                            title="Remove contact"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3D Opening Animation Style Selector (Shown ONLY for the last 3 cards: Kashmir Lotus, Shahi Crimson, Jodhpur Sapphire) */}
                <div className="pt-3 border-t border-neutral-100">
                  {LAST_THREE_OPENING_THEMES.includes(draftCard.theme_id) && (
                    <>
                      <label className="block text-xs font-medium text-neutral-700 mb-2">
                        Opening Animation Style
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
                        <button
                          type="button"
                          onClick={() => {
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                opening_style: 'shahi-farmaan',
                              },
                            });
                            setReplayTrigger((p) => p + 1);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            draftCard.design_config.opening_style === 'shahi-farmaan'
                              ? 'border-[#6E2E3A] bg-[#FAF6F0] ring-1 ring-[#6E2E3A]'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white'
                          }`}
                        >
                          <Crown className="w-4 h-4 text-[#6E2E3A] shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-neutral-900">
                              3D Palace Formation
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              Gold blueprint builds palace
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                opening_style: 'lifafa',
                              },
                            });
                            setReplayTrigger((p) => p + 1);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            draftCard.design_config.opening_style !== 'palace-gates' &&
                            draftCard.design_config.opening_style !== 'frosted-blur' &&
                            draftCard.design_config.opening_style !== 'shahi-farmaan'
                              ? 'border-[#6E2E3A] bg-[#FAF6F0] ring-1 ring-[#6E2E3A]'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white'
                          }`}
                        >
                          <Mail className="w-4 h-4 text-[#6E2E3A] shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-neutral-900">
                              3D Royal Lifafa
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              Envelope &amp; wax seal
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                opening_style: 'palace-gates',
                              },
                            });
                            setReplayTrigger((p) => p + 1);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            draftCard.design_config.opening_style === 'palace-gates'
                              ? 'border-[#6E2E3A] bg-[#FAF6F0] ring-1 ring-[#6E2E3A]'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white'
                          }`}
                        >
                          <DoorOpen className="w-4 h-4 text-[#6E2E3A] shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-neutral-900">
                              3D Palace Gates
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              Swinging double doors
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                opening_style: 'frosted-blur',
                              },
                            });
                            setReplayTrigger((p) => p + 1);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            draftCard.design_config.opening_style === 'frosted-blur'
                              ? 'border-[#6E2E3A] bg-[#FAF6F0] ring-1 ring-[#6E2E3A]'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white'
                          }`}
                        >
                          <Eye className="w-4 h-4 text-[#6E2E3A] shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-neutral-900">
                              Frosted-Blur Veil
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              Blur melts on tap
                            </div>
                          </div>
                        </button>
                      </div>
                    </>
                  )}

                  {/* Compact Selected Theme Bar (Full theme picker lives in Step 1) */}
                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF6EE] border border-[#E2D7BD]">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={
                          THEMES[draftCard.theme_id]?.heroImg ||
                          'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/tuscan-haveli/hero-haveli-courtyard.jpg'
                        }
                        alt={THEMES[draftCard.theme_id]?.name || 'Selected Theme'}
                        className="w-11 h-14 rounded-lg object-cover border border-[#E2D7BD] shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8B7355] block">
                          Selected Theme
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                THEMES[draftCard.theme_id]?.previewColor || '#C9A84C',
                            }}
                          />
                          <span className="text-xs font-semibold text-[#291418] truncate">
                            {THEMES[draftCard.theme_id]?.name || draftCard.theme_id}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBuilderStep('theme');
                        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-50 border border-[#E2D7BD] text-xs font-semibold text-[#291418] shrink-0 cursor-pointer"
                    >
                      Change Theme
                    </button>
                  </div>

                  {/* Replaceable Card Images & Blessing Note (Optional) */}
                  <div className="mt-4 pt-4 border-t border-neutral-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-neutral-800">
                        Custom Card Images &amp; Blessing Note (Optional)
                      </label>
                      <span className="text-[10.5px] text-neutral-500">
                        Replace any default artwork
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          key: 'custom_hero_bg_url' as const,
                          label: 'Hero Background',
                        },
                        {
                          key: 'custom_venue_image_url' as const,
                          label: 'Venue Photo',
                        },
                        {
                          key: 'custom_scroll_bg_url' as const,
                          label: 'Pages Background',
                        },
                      ].map((slot) => {
                        const currentVal = draftCard.design_config[slot.key] || '';
                        return (
                          <div
                            key={slot.key}
                            className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col justify-between gap-2"
                          >
                            <span className="text-[11px] font-medium text-neutral-700">
                              {slot.label}
                            </span>
                            {currentVal && (
                              <img
                                src={currentVal}
                                alt={slot.label}
                                className="w-full h-16 object-cover rounded-lg border border-neutral-200"
                              />
                            )}
                            <div className="flex items-center gap-1.5">
                              <label className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-300 text-[10.5px] font-semibold text-neutral-800 cursor-pointer">
                                <Upload className="w-3 h-3" />
                                <span>{currentVal ? 'Change' : 'Upload'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (!f) return;
                                    const dataUrl = await compressImageToDataUrl(f, 820);
                                    if (dataUrl) {
                                      setDraftCard((prev) => ({
                                        ...prev,
                                        design_config: {
                                          ...prev.design_config,
                                          [slot.key]: dataUrl,
                                        },
                                      }));
                                    }
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {currentVal && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraftCard((prev) => ({
                                      ...prev,
                                      design_config: {
                                        ...prev.design_config,
                                        [slot.key]: '',
                                      },
                                    }))
                                  }
                                  className="px-2 py-1.5 rounded-lg text-[10.5px] text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Reset to default"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-700 mb-1">
                        Blessings &amp; Dua Message (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={draftCard.design_config.blessing_note || ''}
                        placeholder="Your warm presence and heartfelt duas are the greatest blessing we could ever ask for..."
                        onChange={(e) =>
                          setDraftCard({
                            ...draftCard,
                            design_config: {
                              ...draftCard.design_config,
                              blessing_note: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Custom Wedding Music Upload & URL Only (No preset tracks) */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#FAF3E0] text-[#B8860B] flex items-center justify-center">
                        <Music className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-neutral-900">
                          Custom Wedding Music (Optional)
                        </h4>
                        <p className="text-xs text-neutral-500">
                          Silent by default — upload or paste your own song if you want music on card open
                        </p>
                      </div>
                    </div>
                    {draftCard.design_config.custom_music_url && (
                      <button
                        type="button"
                        onClick={() => {
                          luxuryAudio.stopPreview();
                          setPreviewTrackId(null);
                          setDraftCard({
                            ...draftCard,
                            design_config: {
                              ...draftCard.design_config,
                              music_track: '',
                              custom_music_url: '',
                            },
                          });
                        }}
                        className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        <span>Remove Song</span>
                      </button>
                    )}
                  </div>

                  {/* Custom Music Upload & URL */}
                  <div className="pt-1 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {/* Upload MP3 from device */}
                      <label className="border border-dashed border-neutral-300 hover:border-[#B8860B] rounded-xl p-3 flex items-center gap-2.5 cursor-pointer bg-neutral-50 hover:bg-[#FFFDF7] transition-all">
                        <Upload className="w-4 h-4 text-neutral-600 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-neutral-800 truncate">
                            Upload Custom Song (MP3, M4A)
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            Select custom audio file (up to 25MB)
                          </div>
                        </div>
                        <input
                          type="file"
                          accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.webm,.weba,audio/mp3,audio/mpeg,audio/m4a,audio/x-m4a,audio/mp4,video/mp4"
                          className="hidden"
                          onChange={handleCustomAudioFileUpload}
                        />
                      </label>

                      {/* Direct Audio URL */}
                      <div className="flex items-center gap-1.5">
                        <input
                          type="url"
                          value={
                            draftCard.design_config.custom_music_url?.startsWith('data:')
                              ? 'Custom Audio File Uploaded'
                              : draftCard.design_config.custom_music_url || ''
                          }
                          disabled={Boolean(
                            draftCard.design_config.custom_music_url?.startsWith('data:')
                          )}
                          onChange={(e) => handleCustomAudioUrlChange(e.target.value)}
                          placeholder="Paste MP3 Audio URL (https://...)"
                          className="flex-1 px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-1 focus:ring-[#B8860B]"
                        />
                        {draftCard.design_config.custom_music_url && (
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleAudioPreview(
                                draftCard.design_config.custom_music_url!
                              )
                            }
                            className="p-2 rounded-xl bg-[#B8860B] text-white text-xs hover:bg-[#996F08] shrink-0 cursor-pointer"
                            title="Listen Custom Music"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: Optional Sections */}
              <div className="space-y-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    Step 2 &bull; Optional Sections (Turn ON only what you want)
                  </span>
                </div>

                {/* 1. Schedule */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        1. Event Schedule / Timeline
                      </h4>
                      <p className="text-xs text-neutral-500">Welcome, Nikah, Walima timings</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={draftCard.design_config.show_timeline !== false}
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_timeline: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_timeline !== false && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 space-y-2">
                      {(draftCard.design_config.timeline || []).map((item, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                        >
                          <input
                            type="text"
                            value={item.time}
                            onChange={(e) => updateTimelineSlot(idx, 'time', e.target.value)}
                            placeholder="18:00"
                            className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                          />
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateTimelineSlot(idx, 'title', e.target.value)}
                            placeholder="NIKAH"
                            className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs font-medium"
                          />
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => updateTimelineSlot(idx, 'description', e.target.value)}
                            placeholder="Description..."
                            className="sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                          />
                          <label className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-[10.5px] font-medium text-neutral-700 cursor-pointer">
                            <Upload className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {item.image_url ? 'Change Img' : 'Photo'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const dataUrl = await compressImageToDataUrl(f, 640);
                                if (dataUrl) {
                                  updateTimelineSlot(idx, 'image_url', dataUrl);
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => removeTimelineSlot(idx)}
                            className="sm:col-span-1 p-1 text-neutral-400 hover:text-rose-600 flex justify-center"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addTimelineSlot}
                        className="text-xs font-medium text-neutral-700 hover:text-neutral-900 inline-flex items-center gap-1 pt-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Slot</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. Dress Code */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        2. Modest Dress Code &amp; Couple Illustration
                      </h4>
                      <p className="text-xs text-neutral-500">
                        Attire guidelines &amp; color swatches
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={draftCard.design_config.show_dress_code !== false}
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_dress_code: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_dress_code !== false && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={draftCard.venue_details.dress_code || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              venue_details: {
                                ...draftCard.venue_details,
                                dress_code: e.target.value,
                              },
                            })
                          }
                          placeholder="Dress code title"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={draftCard.design_config.ladies_attire || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                ladies_attire: e.target.value,
                              },
                            })
                          }
                          placeholder="Ladies attire"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={draftCard.design_config.gents_attire || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                gents_attire: e.target.value,
                              },
                            })
                          }
                          placeholder="Gentlemen attire"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                      </div>

                      {/* Replaceable Dress Code Couple Image (Optional — keeps default illustration unless changed) */}
                      {(() => {
                        const customImg = draftCard.design_config.custom_dresscode_image_url?.trim() || '';
                        const defaultImg =
                          THEME_DRESSCODE_ART[draftCard.theme_id] ||
                          'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/invitecraft/dresscode-couple-art.jpg';
                        return (
                          <div className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center gap-3">
                            <img
                              src={customImg || defaultImg}
                              alt="Dress code couple preview"
                              className="w-14 h-16 rounded-lg object-cover border border-neutral-200 bg-white shrink-0"
                            />
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-medium text-neutral-800 truncate">
                                  Dress Code Couple Image
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider shrink-0 ${
                                    customImg
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-neutral-200/80 text-neutral-600'
                                  }`}
                                >
                                  {customImg ? 'Custom' : 'Default'}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-300 text-[10.5px] font-semibold text-neutral-800 cursor-pointer">
                                  <Upload className="w-3 h-3" />
                                  <span>{customImg ? 'Change Image' : 'Upload Custom'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const f = e.target.files?.[0];
                                      if (!f) return;
                                      const dataUrl = await compressImageToDataUrl(f, 820);
                                      if (dataUrl) {
                                        setDraftCard((prev) => ({
                                          ...prev,
                                          design_config: {
                                            ...prev.design_config,
                                            custom_dresscode_image_url: dataUrl,
                                          },
                                        }));
                                      }
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                                {customImg && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDraftCard((prev) => ({
                                        ...prev,
                                        design_config: {
                                          ...prev.design_config,
                                          custom_dresscode_image_url: '',
                                        },
                                      }))
                                    }
                                    className="px-2 py-1 rounded-lg text-[10.5px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  >
                                    Reset to Default
                                  </button>
                                )}
                              </div>
                              <input
                                type="url"
                                value={customImg.startsWith('data:') ? '' : customImg}
                                onChange={(e) =>
                                  setDraftCard((prev) => ({
                                    ...prev,
                                    design_config: {
                                      ...prev.design_config,
                                      custom_dresscode_image_url: e.target.value,
                                    },
                                  }))
                                }
                                placeholder="Or paste image URL (https://...)"
                                className="w-full px-2 py-1 rounded-md bg-white border border-neutral-200 text-[10.5px] text-neutral-800 placeholder:text-neutral-400"
                              />
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* 3. Blessed Union Portrait & Story */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        3. Couple Floral Arch Portrait &amp; Story
                      </h4>
                      <p className="text-xs text-neutral-500">
                        Modest couple illustration &amp; family blessing message
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={draftCard.design_config.show_story !== false}
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_story: e.target.checked,
                            show_couple_portrait: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_story !== false && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 space-y-3">
                      <textarea
                        rows={2}
                        value={draftCard.design_config.story || ''}
                        onChange={(e) =>
                          setDraftCard({
                            ...draftCard,
                            design_config: { ...draftCard.design_config, story: e.target.value },
                          })
                        }
                        placeholder="Family blessing or welcome note..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                      />

                      {/* Replaceable Blessed Union Couple Portrait (Optional — keeps default illustration unless changed) */}
                      {(() => {
                        const customImg = draftCard.design_config.custom_portrait_image_url?.trim() || '';
                        const defaultImg =
                          THEME_PORTRAIT_ART[draftCard.theme_id] ||
                          'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/invitecraft/couple-nikah-portrait.jpg';
                        return (
                          <div className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center gap-3">
                            <img
                              src={customImg || defaultImg}
                              alt="Blessed union couple preview"
                              className="w-14 h-16 rounded-lg object-cover border border-neutral-200 bg-white shrink-0"
                            />
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-medium text-neutral-800 truncate">
                                  Blessed Union Couple Image
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider shrink-0 ${
                                    customImg
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-neutral-200/80 text-neutral-600'
                                  }`}
                                >
                                  {customImg ? 'Custom' : 'Default'}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-300 text-[10.5px] font-semibold text-neutral-800 cursor-pointer">
                                  <Upload className="w-3 h-3" />
                                  <span>{customImg ? 'Change Image' : 'Upload Custom'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const f = e.target.files?.[0];
                                      if (!f) return;
                                      const dataUrl = await compressImageToDataUrl(f, 820);
                                      if (dataUrl) {
                                        setDraftCard((prev) => ({
                                          ...prev,
                                          design_config: {
                                            ...prev.design_config,
                                            custom_portrait_image_url: dataUrl,
                                            show_couple_portrait: true,
                                          },
                                        }));
                                      }
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                                {customImg && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDraftCard((prev) => ({
                                        ...prev,
                                        design_config: {
                                          ...prev.design_config,
                                          custom_portrait_image_url: '',
                                        },
                                      }))
                                    }
                                    className="px-2 py-1 rounded-lg text-[10.5px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  >
                                    Reset to Default
                                  </button>
                                )}
                              </div>
                              <input
                                type="url"
                                value={customImg.startsWith('data:') ? '' : customImg}
                                onChange={(e) =>
                                  setDraftCard((prev) => ({
                                    ...prev,
                                    design_config: {
                                      ...prev.design_config,
                                      custom_portrait_image_url: e.target.value,
                                      show_couple_portrait: true,
                                    },
                                  }))
                                }
                                placeholder="Or paste image URL (https://...)"
                                className="w-full px-2 py-1 rounded-md bg-white border border-neutral-200 text-[10.5px] text-neutral-800 placeholder:text-neutral-400"
                              />
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* 4. Royal Halal Menu */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        4. Royal Halal Menu
                      </h4>
                      <p className="text-xs text-neutral-500">
                        Starter, Main Course &amp; Dessert display
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(draftCard.design_config.show_menu)}
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_menu: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_menu && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draftCard.design_config.menu_starter_title || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                menu_starter_title: e.target.value,
                              },
                            })
                          }
                          placeholder="Starter Title"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={draftCard.design_config.menu_starter_desc || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                menu_starter_desc: e.target.value,
                              },
                            })
                          }
                          placeholder="Starter Description"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draftCard.design_config.menu_main_title || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                menu_main_title: e.target.value,
                              },
                            })
                          }
                          placeholder="Main Course Title"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={draftCard.design_config.menu_main_desc || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                menu_main_desc: e.target.value,
                              },
                            })
                          }
                          placeholder="Main Course Description"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draftCard.design_config.menu_dessert_title || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                menu_dessert_title: e.target.value,
                              },
                            })
                          }
                          placeholder="Dessert Title"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={draftCard.design_config.menu_dessert_desc || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                menu_dessert_desc: e.target.value,
                              },
                            })
                          }
                          placeholder="Dessert Description"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 5. Gifts */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        5. Blessings &amp; Gift / Bank Details
                      </h4>
                      <p className="text-xs text-neutral-500">Optional gift note or account info</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(draftCard.design_config.show_gifts)}
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_gifts: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_gifts && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 space-y-2">
                      <input
                        type="text"
                        value={draftCard.design_config.gift_note || ''}
                        onChange={(e) =>
                          setDraftCard({
                            ...draftCard,
                            design_config: {
                              ...draftCard.design_config,
                              gift_note: e.target.value,
                            },
                          })
                        }
                        placeholder="Gift note..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={draftCard.design_config.bank_account_holder || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                bank_account_holder: e.target.value,
                              },
                            })
                          }
                          placeholder="Account Holder"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={draftCard.design_config.bank_account_number || ''}
                          onChange={(e) =>
                            setDraftCard({
                              ...draftCard,
                              design_config: {
                                ...draftCard.design_config,
                                bank_account_number: e.target.value,
                              },
                            })
                          }
                          placeholder="UPI / Account Number"
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 6. Accommodation */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        6. Guest Accommodation
                      </h4>
                      <p className="text-xs text-neutral-500">Hotel stay recommendations</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(draftCard.design_config.show_accommodation)}
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_accommodation: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_accommodation && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={draftCard.design_config.accommodation_name || ''}
                        onChange={(e) =>
                          setDraftCard({
                            ...draftCard,
                            design_config: {
                              ...draftCard.design_config,
                              accommodation_name: e.target.value,
                            },
                          })
                        }
                        placeholder="Hotel Name"
                        className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                      />
                      <input
                        type="text"
                        value={draftCard.design_config.accommodation_note || ''}
                        onChange={(e) =>
                          setDraftCard({
                            ...draftCard,
                            design_config: {
                              ...draftCard.design_config,
                              accommodation_note: e.target.value,
                            },
                          })
                        }
                        placeholder="Room block note"
                        className="px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                      />
                    </div>
                  )}
                </div>

                {/* 7. FAQ */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        7. Guest FAQ Accordion
                      </h4>
                      <p className="text-xs text-neutral-500">Expandable questions &amp; answers</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(draftCard.design_config.show_faq)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const currentFaqs = draftCard.design_config.faqs || [];
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_faq: checked,
                            faqs:
                              checked && currentFaqs.length === 0
                                ? [
                                    {
                                      q: 'Is valet parking available at the venue?',
                                      a: 'Yes, complimentary valet parking is available at the main gate.',
                                    },
                                  ]
                                : currentFaqs,
                          },
                        });
                      }}
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_faq && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 space-y-2">
                      {(draftCard.design_config.faqs || []).map((f, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={f.q}
                              onChange={(e) => updateFaqSlot(idx, 'q', e.target.value)}
                              placeholder="Question..."
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs font-medium"
                            />
                            <button
                              type="button"
                              onClick={() => removeFaqSlot(idx)}
                              className="p-1 text-neutral-400 hover:text-rose-600"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={f.a}
                            onChange={(e) => updateFaqSlot(idx, 'a', e.target.value)}
                            placeholder="Answer..."
                            className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addFaqSlot}
                        className="text-xs font-medium text-neutral-700 hover:text-neutral-900 inline-flex items-center gap-1 pt-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add FAQ</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 8. Customizable Guest RSVP Form */}
                <div className="rounded-xl bg-white border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">
                        8. Guest RSVP Form Builder
                      </h4>
                      <p className="text-xs text-neutral-500">
                        Choose which fields &amp; custom questions guests fill on your RSVP card
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={draftCard.design_config.show_rsvp !== false}
                      onChange={(e) =>
                        setDraftCard({
                          ...draftCard,
                          design_config: {
                            ...draftCard.design_config,
                            show_rsvp: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-neutral-900 cursor-pointer"
                    />
                  </div>

                  {draftCard.design_config.show_rsvp !== false && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 space-y-3">
                      <div className="text-[11px] font-semibold text-neutral-700 uppercase tracking-wider">
                        Include Form Fields
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        {[
                          { key: 'ask_phone', label: 'Phone / WhatsApp', defaultOn: true },
                          { key: 'ask_email', label: 'Email Address', defaultOn: false },
                          { key: 'ask_headcount', label: 'Guest Count', defaultOn: true },
                          { key: 'ask_meal', label: 'Meal Preference', defaultOn: false },
                          { key: 'ask_events', label: 'Events Attending', defaultOn: false },
                          { key: 'ask_message', label: 'Wishes / Dua Note', defaultOn: true },
                        ].map((item) => {
                          const rsvpCfg = draftCard.design_config.rsvp_config || {};
                          const checked =
                            item.defaultOn
                              ? (rsvpCfg as Record<string, unknown>)[item.key] !== false
                              : (rsvpCfg as Record<string, unknown>)[item.key] === true;
                          return (
                            <label
                              key={item.key}
                              className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#FAF6EE] border-[#C9A84C] text-neutral-900 font-medium'
                                  : 'bg-neutral-50 border-neutral-200 text-neutral-600'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setDraftCard({
                                    ...draftCard,
                                    design_config: {
                                      ...draftCard.design_config,
                                      rsvp_config: {
                                        ...(draftCard.design_config.rsvp_config || {}),
                                        [item.key]: e.target.checked,
                                      },
                                    },
                                  })
                                }
                                className="accent-[#C9A84C] cursor-pointer"
                              />
                              <span className="truncate">{item.label}</span>
                            </label>
                          );
                        })}
                      </div>

                      {draftCard.design_config.rsvp_config?.ask_headcount !== false && (
                        <div className="flex items-center gap-3 text-xs">
                          <label className="text-neutral-600 font-medium">Max Guests Allowed:</label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={draftCard.design_config.rsvp_config?.max_guests || 6}
                            onChange={(e) =>
                              setDraftCard({
                                ...draftCard,
                                design_config: {
                                  ...draftCard.design_config,
                                  rsvp_config: {
                                    ...(draftCard.design_config.rsvp_config || {}),
                                    max_guests: Math.max(1, Math.min(20, Number(e.target.value) || 6)),
                                  },
                                },
                              })
                            }
                            className="w-20 px-2.5 py-1 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                          />
                        </div>
                      )}

                      {draftCard.design_config.rsvp_config?.ask_meal && (
                        <div className="space-y-1">
                          <label className="block text-[11px] font-medium text-neutral-600">
                            Meal Options (comma separated)
                          </label>
                          <input
                            type="text"
                            value={(
                              draftCard.design_config.rsvp_config?.meal_options || [
                                'Halal Royal Non-Veg Feast',
                                'Vegetarian Gourmet',
                                'Jain / Pure Veg',
                                'Kids Menu',
                              ]
                            ).join(', ')}
                            onChange={(e) =>
                              setDraftCard({
                                ...draftCard,
                                design_config: {
                                  ...draftCard.design_config,
                                  rsvp_config: {
                                    ...(draftCard.design_config.rsvp_config || {}),
                                    meal_options: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  },
                                },
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                          />
                        </div>
                      )}

                      {/* Custom Questions */}
                      <div className="pt-2 border-t border-neutral-100 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-neutral-700 uppercase tracking-wider flex items-center gap-1">
                            <CheckSquare className="w-3.5 h-3.5 text-[#C9A84C]" />
                            <span>Custom RSVP Fields (Optional)</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const current = draftCard.design_config.rsvp_config?.custom_fields || [];
                              const newField: RsvpCustomField = {
                                id: `cf-${Date.now()}`,
                                label: 'City / Coming From',
                                type: 'text',
                                required: false,
                              };
                              setDraftCard({
                                ...draftCard,
                                design_config: {
                                  ...draftCard.design_config,
                                  rsvp_config: {
                                    ...(draftCard.design_config.rsvp_config || {}),
                                    custom_fields: [...current, newField],
                                  },
                                },
                              });
                            }}
                            className="text-xs font-semibold text-[#C9A84C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Custom Field</span>
                          </button>
                        </div>

                        {(draftCard.design_config.rsvp_config?.custom_fields || []).map((cf, cfIdx) => (
                          <div
                            key={cf.id}
                            className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 space-y-2"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={cf.label}
                                onChange={(e) => {
                                  const next = [...(draftCard.design_config.rsvp_config?.custom_fields || [])];
                                  next[cfIdx] = { ...next[cfIdx], label: e.target.value };
                                  setDraftCard({
                                    ...draftCard,
                                    design_config: {
                                      ...draftCard.design_config,
                                      rsvp_config: {
                                        ...(draftCard.design_config.rsvp_config || {}),
                                        custom_fields: next,
                                      },
                                    },
                                  });
                                }}
                                placeholder="Field Name (e.g. Hotel Room Needed?)"
                                className="flex-1 px-2.5 py-1 rounded bg-white border border-neutral-200 text-xs font-medium"
                              />
                              <select
                                value={cf.type}
                                onChange={(e) => {
                                  const next = [...(draftCard.design_config.rsvp_config?.custom_fields || [])];
                                  next[cfIdx] = {
                                    ...next[cfIdx],
                                    type: e.target.value as 'text' | 'yesno' | 'select',
                                  };
                                  setDraftCard({
                                    ...draftCard,
                                    design_config: {
                                      ...draftCard.design_config,
                                      rsvp_config: {
                                        ...(draftCard.design_config.rsvp_config || {}),
                                        custom_fields: next,
                                      },
                                    },
                                  });
                                }}
                                className="px-2 py-1 rounded bg-white border border-neutral-200 text-xs"
                              >
                                <option value="text">Text Input</option>
                                <option value="yesno">Yes / No</option>
                                <option value="select">Options Dropdown</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = (draftCard.design_config.rsvp_config?.custom_fields || []).filter(
                                    (_, i) => i !== cfIdx
                                  );
                                  setDraftCard({
                                    ...draftCard,
                                    design_config: {
                                      ...draftCard.design_config,
                                      rsvp_config: {
                                        ...(draftCard.design_config.rsvp_config || {}),
                                        custom_fields: next,
                                      },
                                    },
                                  });
                                }}
                                className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {cf.type === 'select' && (
                              <input
                                type="text"
                                value={cf.options || ''}
                                onChange={(e) => {
                                  const next = [...(draftCard.design_config.rsvp_config?.custom_fields || [])];
                                  next[cfIdx] = { ...next[cfIdx], options: e.target.value };
                                  setDraftCard({
                                    ...draftCard,
                                    design_config: {
                                      ...draftCard.design_config,
                                      rsvp_config: {
                                        ...(draftCard.design_config.rsvp_config || {}),
                                        custom_fields: next,
                                      },
                                    },
                                  });
                                }}
                                placeholder="Options separated by commas (e.g. Flight, Train, Car)"
                                className="w-full px-2.5 py-1 rounded bg-white border border-neutral-200 text-xs"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowMobilePreviewModal(true)}
                    className="lg:hidden w-full py-3.5 rounded-lg bg-white hover:bg-[#FAF7F2] border border-[#C9A84C]/70 text-[#5A4636] text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2 shadow-2xs transition-colors"
                  >
                    <Smartphone className="w-4 h-4 text-[#C9A84C]" />
                    <span>Preview Card</span>
                  </button>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-lg bg-[#C9A84C] hover:bg-[#B8963B] text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    {!editingCardId && <CreditCard className="w-4 h-4" />}
                    <span>
                      {editingCardId
                        ? 'Save Updated Card'
                        : `Pay ₹${getCardBasePriceInr(draftCard.theme_id)} & Publish Wedding Card`}
                    </span>
                  </button>
                </div>
                {!editingCardId && (
                  <p className="text-[11px] text-center text-[#8B7355]">
                    Your progress auto-saves — if you go back, you&apos;ll continue from where you left. Complete ₹{getCardBasePriceInr(draftCard.theme_id)} payment (or apply a coupon) to publish your 30-day card.
                  </p>
                )}
              </div>
            </form>
            )}

            {/* Right Column: Live Mobile Preview (Scaled dynamically to fit 100% inside laptop screen) */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="sticky top-20 flex flex-col items-center">
                <div
                  style={{
                    width: 368,
                    height: Math.round(724 * laptopPhoneScale),
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      width: 368,
                      transform: `scale(${laptopPhoneScale})`,
                      transformOrigin: 'top center',
                    }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-full flex items-center justify-between mb-2 px-3 py-1.5 rounded-full bg-white border border-[#E8DFD1] text-xs shadow-2xs">
                      <span className="font-medium text-[#6E5D53]">
                        Live Mobile Preview
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplayTrigger((p) => p + 1)}
                        className="font-semibold text-[#6E2E3A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Replay Animation</span>
                      </button>
                    </div>

                    <div className="w-full rounded-[42px] bg-[#241A16] p-[10px] shadow-xl border-2 border-[#D4AF37]/45">
                      <div className="w-24 h-1.5 rounded-full bg-[#3D2E28] mx-auto mb-2" />
                      <div className="w-full h-[640px] rounded-[32px] overflow-hidden overscroll-none bg-[#f4e2c1] relative">
                        <EnvelopeExperience
                          invitation={previewDraftCard}
                          isPreview={true}
                          replayTrigger={replayTrigger}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Full-Screen Interactive Theme / Card Preview Modal (Mobile & Desktop) */}
      {showMobilePreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center p-3">
          <div className="w-full max-w-[380px] flex items-center justify-between text-white mb-2 px-2">
            <span className="text-xs font-medium">Live Card Preview</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setReplayTrigger((p) => p + 1)}
                className="text-xs text-neutral-200 underline"
              >
                Replay
              </button>
              <button
                type="button"
                onClick={() => setShowMobilePreviewModal(false)}
                className="px-3 py-1 rounded-md bg-white text-neutral-900 text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
          <div className="w-full max-w-[380px] h-[82vh] rounded-[32px] border-4 border-neutral-800 overflow-hidden overscroll-none bg-[#f4e2c1]">
            <EnvelopeExperience
              invitation={previewDraftCard}
              isPreview={true}
              replayTrigger={replayTrigger}
            />
          </div>
        </div>
      )}

      {/* Minimalist Add Guest Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 border border-neutral-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-neutral-900">Add Guest Party</h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddGuest} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Guest / Family Name (Printed on Front of Lifafa) *
                </label>
                <input
                  type="text"
                  required
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  placeholder="e.g., Tariq Bhai & Family"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Max Guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={newGuestMax}
                    onChange={(e) => setNewGuestMax(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Group
                  </label>
                  <select
                    value={newGuestGroup}
                    onChange={(e) => setNewGuestGroup(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm"
                  >
                    <option value="VIP Family">VIP Family</option>
                    <option value="Close Relatives">Close Relatives</option>
                    <option value="Bride Side">Bride Side</option>
                    <option value="Groom Side">Groom Side</option>
                    <option value="Friends">Friends</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  WhatsApp Phone (Optional)
                </label>
                <input
                  type="text"
                  value={newGuestPhone}
                  onChange={(e) => setNewGuestPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-neutral-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-neutral-300 text-xs font-medium text-neutral-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold cursor-pointer"
                >
                  Add &amp; Generate Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Card Confirmation (extra-strict for active paid cards) */}
      {cardToDelete && (() => {
        const active = isCardActive(cardToDelete);
        const daysLeft = cardToDelete.expires_at
          ? Math.max(0, Math.ceil((new Date(cardToDelete.expires_at).getTime() - Date.now()) / 86400000))
          : 0;
        const needsTyping = active;
        const canDelete = !needsTyping || deleteConfirmText.trim().toUpperCase() === 'DELETE';
        const names = `${cardToDelete.design_config.couple_names.partner1 || ''} & ${cardToDelete.design_config.couple_names.partner2 || ''}`.trim();
        return (
          <div
            className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4"
            onClick={() => {
              if (!isDeletingCard) setCardToDelete(null);
            }}
          >
            <div
              className="bg-white rounded-2xl max-w-md w-full p-6 border border-rose-200 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {active ? 'Delete this ACTIVE card?' : 'Delete this card?'}
                  </h3>
                  <p className="text-sm text-neutral-600 mt-0.5 truncate">{names || cardToDelete.title}</p>
                </div>
              </div>

              {active ? (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 space-y-1.5 leading-relaxed">
                  <p className="font-semibold">Ye card abhi live hai ({daysLeft} din baaki).</p>
                  <p>
                    Delete karte hi invitation link turant band ho jayega, saare guest links aur RSVPs
                    hamesha ke liye hat jayenge, aur ₹99 payment wapas nahi milega. Ye undo nahi ho sakta.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Card aur uske saare guests/RSVPs hamesha ke liye delete ho jayenge. Ye undo nahi ho sakta.
                </p>
              )}

              {needsTyping && (
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Confirm karne ke liye <span className="font-bold text-rose-700">DELETE</span> type karein
                  </label>
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    autoFocus
                    autoComplete="off"
                    autoCapitalize="characters"
                    placeholder="DELETE"
                    className="w-full px-3 py-2.5 rounded-lg border border-neutral-300 focus:outline-none focus:border-rose-500 text-sm"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isDeletingCard}
                  onClick={() => setCardToDelete(null)}
                  className="px-4 py-2.5 rounded-lg bg-white border border-neutral-300 text-neutral-800 text-xs font-semibold cursor-pointer"
                >
                  Cancel, Keep Card
                </button>
                <button
                  type="button"
                  disabled={!canDelete || isDeletingCard}
                  onClick={() => handleDeleteCard(cardToDelete.id)}
                  className="px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isDeletingCard ? 'Deleting...' : 'Yes, Delete Forever'}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Razorpay + Coupon Checkout Modal */}
      <RazorpayCheckoutModal
        card={checkoutCard}
        mode={checkoutMode}
        defaultEmail={hostUser?.email || ''}
        onClose={() => setCheckoutCard(null)}
        onSuccess={async (createdCard) => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('ev_builder_draft_card');
          }
          await loadData();
          if (createdCard) {
            setSelectedInvitation(createdCard);
            setSaveToast('Payment verified! Your new 3D wedding card is now live.');
            setActiveTab('overview');
            setTimeout(() => setSaveToast(null), 4000);
          }
        }}
      />
      </div>
    </div>
  );
}
