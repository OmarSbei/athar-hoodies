import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Hoodie from './Hoodie';
import Reveal from './Reveal';
import { COLORS, SIZES, WHATSAPP_NUMBER } from '../data/colors';
import { useLanguage } from '../LanguageContext';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Close,
  Download,
  Minus,
  Plus,
  Upload,
  WhatsApp,
} from './Icons';

const MAX_FILE_SIZE = 12 * 1024 * 1024;
const MAX_QUANTITY = 50;
const IMAGE_NAME = /\.(png|jpe?g|webp|gif|avif|heic|heif|svg)$/i;

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function shortenName(name, max = 28) {
  if (name.length <= max) return name;
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot) : '';
  return `${name.slice(0, max - ext.length - 1)}…${ext}`;
}

function makeOrderRef() {
  return `ATH-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

function StepHeading({ title, hint, id }) {
  return (
    <div className="studio-step__head">
      <div className="studio-step__heading">
        <h3 id={id}>{title}</h3>
      </div>
      <p className="studio-step__hint">{hint}</p>
    </div>
  );
}

export default function OrderStudio() {
  const reduceMotion = useReducedMotion();
  const { t, isArabic } = useLanguage();
  const viewportRef = useRef(null);
  const fileInputRef = useRef(null);
  const dialogRef = useRef(null);
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const sizeRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, startLeft: 0, pointerId: null });

  const [selectedId, setSelectedId] = useState(null);
  const [design, setDesign] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', size: '', quantity: 1, notes: '' });
  const [errors, setErrors] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [designConfirmOpen, setDesignConfirmOpen] = useState(false);
  const [orderRef, setOrderRef] = useState('');
  const [shareNote, setShareNote] = useState('');
  const [railAtStart, setRailAtStart] = useState(true);
  const [railAtEnd, setRailAtEnd] = useState(false);

  const selected = useMemo(() => COLORS.find((color) => color.id === selectedId) ?? null, [selectedId]);

  const hasDetails = Boolean(form.name.trim() && form.phone.trim() && form.size);
  const stepLabels = t('studio.steps');
  const steps = [
    { href: '#step-colour', label: stepLabels[0], done: Boolean(selected) },
    { href: '#step-design', label: stepLabels[1], done: Boolean(design) },
    { href: '#step-details', label: stepLabels[2], done: hasDetails },
  ];

  /* Keep the design preview URL tidy. */
  useEffect(() => {
    return () => {
      if (design?.url) URL.revokeObjectURL(design.url);
    };
  }, [design]);

  /* Modal: lock the page, pause smooth scroll, and handle Escape. */
  useEffect(() => {
    if (!reviewOpen) return undefined;
    const previousFocus = document.activeElement;
    const lenis = window.__atharLenis;
    document.body.classList.add('modal-open');
    lenis?.stop();
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 60);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setReviewOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('modal-open');
      lenis?.start();
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, [reviewOpen]);

  const scrollToSection = useCallback(
    (id, focusTarget) => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const element = document.getElementById(id);
          if (!element) return;
          const lenis = window.__atharLenis;
          if (lenis) lenis.scrollTo(element, { offset: 0, duration: 1.1 });
          else element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
          if (focusTarget === 'name') nameRef.current?.focus({ preventScroll: true });
          if (focusTarget === 'phone') phoneRef.current?.focus({ preventScroll: true });
          if (focusTarget === 'size') sizeRef.current?.focus({ preventScroll: true });
        });
      });
    },
    [reduceMotion]
  );

  const updateArrows = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setRailAtStart(viewport.scrollLeft <= 4);
    setRailAtEnd(viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    updateArrows();
    viewport.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      viewport.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
  }, [updateArrows]);

  const scrollRail = (direction) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const amount = Math.max(240, Math.min(620, viewport.clientWidth * 0.78));
    viewport.scrollBy({ left: direction * amount, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const onRailPointerDown = (event) => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    if (event.target.closest('button, a')) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    dragState.current = {
      active: true,
      startX: event.clientX,
      startLeft: viewport.scrollLeft,
      pointerId: event.pointerId,
    };
    viewport.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onRailPointerMove = (event) => {
    const drag = dragState.current;
    if (!drag.active) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollLeft = drag.startLeft - (event.clientX - drag.startX);
  };

  const endRailDrag = (event) => {
    const drag = dragState.current;
    if (!drag.active) return;
    drag.active = false;
    const viewport = viewportRef.current;
    if (viewport?.hasPointerCapture?.(drag.pointerId)) viewport.releasePointerCapture(drag.pointerId);
    setDragging(false);
    void event;
  };

  const clearError = (key) => {
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const chooseColour = (id) => {
    setSelectedId(id);
    clearError('color');
  };

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    clearError(field);
  };

  const setQuantity = (value) => {
    const number = Number(value);
    const next = Number.isFinite(number) ? Math.floor(number) : 1;
    updateField('quantity', Math.max(1, Math.min(MAX_QUANTITY, next)));
  };

  const acceptFile = (file) => {
    if (!file) return;
    const looksLikeImage = file.type.startsWith('image/') || IMAGE_NAME.test(file.name);
    if (!looksLikeImage) {
      setErrors((previous) => ({ ...previous, design: t('studio.design.errorNotImage') }));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrors((previous) => ({ ...previous, design: t('studio.design.errorTooBig') }));
      return;
    }
    const url = URL.createObjectURL(file);
    setDesign({ file, url });
    clearError('design');
  };

  const onFileChange = (event) => {
    const file = event.target.files?.[0];
    acceptFile(file);
    event.target.value = '';
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDropActive(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) acceptFile(file);
  };

  const removeDesign = () => {
    setDesign(null);
    clearError('design');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const extendUrl = (url) => {
    if (!design?.file) return;
    const ext = design.file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const a = document.createElement('a');
    a.href = url ?? design.url;
    a.download = `athar-design-${orderRef || 'order'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    const phone = form.phone.trim();
    const digits = phone.replace(/\D/g, '');

    if (!selectedId) next.color = t('studio.colour.error');
    if (!name) next.name = t('studio.details.errors.name');
    else if (name.length < 2) next.name = t('studio.details.errors.name');
    if (!phone) next.phone = t('studio.details.errors.phone');
    else if (!/^[+\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      next.phone = t('studio.details.errors.phoneInvalid');
    }
    if (!form.size) next.size = t('studio.details.errors.size');

    setErrors(next);
    const keys = Object.keys(next);
    if (keys.length === 0) return true;

    if (next.color) scrollToSection('step-colour');
    else if (next.design) scrollToSection('step-design');
    else if (next.name) scrollToSection('step-details', 'name');
    else if (next.phone) scrollToSection('step-details', 'phone');
    else if (next.size) scrollToSection('step-details', 'size');
    return false;
  };

  const buildMessage = (reference) => {
    const lines = isArabic
      ? [
          'أثر | ATHAR — طلب هودي مخصص جديد',
          `رقم الطلب: ${reference}`,
          '',
          `اللون: ${selected.name} (${selected.hex.toUpperCase()})`,
          `المقاس: ${form.size}`,
          `الكمية: ${form.quantity}`,
          '',
          `الاسم: ${form.name.trim()}`,
          `الهاتف: ${form.phone.trim()}`,
        ]
      : [
          'ATHAR | أثر — New custom hoodie order',
          `Order reference: ${reference}`,
          '',
          `Colour: ${selected.name} (${selected.hex.toUpperCase()})`,
          `Size: ${form.size}`,
          `Quantity: ${form.quantity}`,
          '',
          `Name: ${form.name.trim()}`,
          `Phone: ${form.phone.trim()}`,
        ];
    if (form.notes.trim()) lines.push(isArabic ? `ملاحظات: ${form.notes.trim()}` : `Notes: ${form.notes.trim()}`);
    if (design) {
      lines.push(
        '',
        isArabic ? `ملف التصميم: ${design.file.name}` : `Design file: ${design.file.name}`,
        isArabic ? 'أرسل صورة التصميم مع هذه الرسالة.' : 'I am sending the design picture with this message.',
        '',
        isArabic ? 'قطعتك، قصتك.' : 'Your piece, your story.'
      );
    } else {
      lines.push(
        '',
        isArabic ? 'التصميم: شعار أثر (افتراضي)' : 'Design: Athar logo (default)',
        isArabic ? 'لم يتم رفع تصميم؛ سيتم استخدام شعار أثر.' : 'No design uploaded; the Athar logo will be used.',
        '',
        isArabic ? 'قطعتك، قصتك.' : 'Your piece, your story.'
      );
    }
    return lines.join('\n');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    if (!design) {
      setDesignConfirmOpen(true);
      return;
    }
    setShareNote('');
    setOrderRef(makeOrderRef());
    setReviewOpen(true);
  };

  const proceedWithDefaultLogo = () => {
    setDesignConfirmOpen(false);
    setShareNote('');
    setOrderRef(makeOrderRef());
    setReviewOpen(true);
  };

  const waLink = reviewOpen && selected
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(orderRef))}`
    : '#';

  const downloadDesign = () => extendUrl(null);

  const sendOnWhatsApp = async () => {
    if (!selected) return;
    setShareNote('');
    const message = buildMessage(orderRef);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    /* No design uploaded: just open WhatsApp with the order text (Athar logo will be used). */
    if (!design) {
      let opened = null;
      try {
        opened = window.open(waUrl, '_blank');
        if (opened) opened.opener = null;
      } catch {
        opened = null;
      }
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(message);
          copied = true;
        }
      } catch {
        copied = false;
      }
      if (!opened) setShareNote('blocked');
      else setShareNote(copied ? 'fallback-copied' : 'fallback');
      return;
    }

    const ext = design.file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const shareFile = new File([design.file], `athar-design-${orderRef}.${ext}`, {
      type: design.file.type || 'image/png',
    });
    const shareData = { files: [shareFile], title: `Athar order ${orderRef}`, text: message };

    /* Phones and supported browsers: share the image AND the ready order text together. */
    let canShareFile = false;
    try {
      canShareFile = Boolean(
        typeof navigator.share === 'function' &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [shareFile] })
      );
    } catch {
      canShareFile = false;
    }

    /* Only phones use the native share sheet. On computers we open WhatsApp directly. */
    const isTouchDevice =
      window.matchMedia('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0 ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    if (isTouchDevice && canShareFile) {
      try {
        await navigator.share(shareData);
        setShareNote('shared');
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    /* Desktops: open WhatsApp with the order text, copy it, and download the design to attach. */
    let opened = null;
    try {
      opened = window.open(waUrl, '_blank');
      if (opened) opened.opener = null;
    } catch {
      opened = null;
    }
    try {
      extendUrl(null);
    } catch {
      /* The Download design button is still available below. */
    }
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!opened) setShareNote('blocked');
    else setShareNote(copied ? 'fallback-copied' : 'fallback');
  };

  const designSize = design ? formatBytes(design.file.size) : '';

  return (
    <section className="studio section--ink" id="order" aria-labelledby="order-title">
      <div className="studio__satin" aria-hidden="true" />
      <div className="container">
        <div className="section-top section-top--light">
          <p className="eyebrow eyebrow--gold">{t('studio.eyebrow')}</p>
          <p className="section-top__note">{t('studio.note')}</p>
        </div>

        <div className="studio__head">
          <Reveal as="h2" className="display display--light" id="order-title">
            {t('studio.title')}
          </Reveal>
          <Reveal delay={0.12} className="studio__intro">
            <p>{t('studio.intro')}</p>
            <div className="studio__meta">
              <span>{t('studio.meta')[0]}</span>
              <i className="diamond" />
              <span>{t('studio.meta')[1]}</span>
              <i className="diamond" />
              <span>{t('studio.meta')[2]}</span>
            </div>
          </Reveal>
        </div>

        <Reveal as="ol" className="studio-steps" aria-label="Order progress" delay={0.08}>
          {steps.map((step, index) => (
            <li key={step.href}>
              <a href={step.href} className={`studio-steps__item ${step.done ? 'is-done' : ''}`}>
                <span className="studio-steps__mark">{step.done ? <Check size={15} /> : null}</span>
                <span>{step.label}</span>
                {step.done && <span className="studio-steps__sr">complete</span>}
              </a>
            </li>
          ))}
        </Reveal>

        <form className="studio__form" onSubmit={handleSubmit} noValidate>
          {/* ───────────────────────── 01 · Colour ───────────────────────── */}
          <section className="studio-step studio-step--colour" id="step-colour" aria-labelledby="colour-title">
            <StepHeading
              title={t('studio.colour.title')}
              hint={t('studio.colour.hint')}
              id="colour-title"
            />

            <div className="closet__toolbar">
              <div className="closet__selection" aria-live="polite">
                {selected ? (
                  <>
                    <span className="closet__selection-swatch" style={{ backgroundColor: selected.hex }} aria-hidden="true" />
                    <span className="closet__selection-text">
                      {t('studio.colour.selection')} <strong>{selected.name}</strong>
                    </span>
                    <a href="#step-design" className="closet__next">
                      {t('studio.colour.next')}
                      <ArrowDown size={15} />
                    </a>
                  </>
                ) : (
                  <span className="closet__selection-empty">
                    <span className="closet__selection-dot" aria-hidden="true" />
                    {t('studio.colour.empty')}
                  </span>
                )}
              </div>

              <div className="closet__arrows" aria-label="Scroll the colour rail">
                <button
                  type="button"
                  className="closet__arrow"
                  onClick={() => scrollRail(-1)}
                  disabled={railAtStart}
                  aria-label={t('studio.colour.previousColours')}
                >
                  <ArrowLeft size={19} />
                </button>
                <button
                  type="button"
                  className="closet__arrow"
                  onClick={() => scrollRail(1)}
                  disabled={railAtEnd}
                  aria-label={t('studio.colour.nextColours')}
                >
                  <ArrowRight size={19} />
                </button>
              </div>
            </div>

            <div className="closet">
              <div
                ref={viewportRef}
                className={`closet__viewport ${dragging ? 'is-dragging' : ''}`}
                onPointerDown={onRailPointerDown}
                onPointerMove={onRailPointerMove}
                onPointerUp={endRailDrag}
                onPointerCancel={endRailDrag}
                tabIndex={0}
                role="region"
                aria-label={t('studio.colour.railAria')}
              >
                <div className="closet__track">
                  {COLORS.map((color, index) => {
                    const isSelected = selectedId === color.id;
                    return (
                      <div className={`closet-slot ${isSelected ? 'is-selected' : ''}`} key={color.id}>
                        <span className="closet-slot__hook" aria-hidden="true">
                          <svg viewBox="0 0 32 64" fill="none">
                            <path d="M16 63V35c0-5-8-6-8-13C8 14 13 9 19 9c7 0 11 6 10 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                          </svg>
                        </span>
                        <article className="closet-card">
                          {isSelected && <span className="closet-card__tag">On your hanger</span>}
                          <div className="closet-card__stage">
                            <Hoodie color={color} className="closet-card__hoodie" />
                          </div>
                          <div className="closet-card__meta">
                            <span className="closet-card__name">{color.name}</span>
                            <span className="closet-card__hex">{color.hex.toUpperCase()}</span>
                          </div>
                          <button
                            type="button"
                            className={`choose-btn ${isSelected ? 'choose-btn--selected' : ''}`}
                            aria-pressed={isSelected}
                            onClick={() => chooseColour(color.id)}
                          >
                            {isSelected ? (
                              <>
                                <Check size={15} />
                                {t('studio.colour.chosen')}
                              </>
                            ) : (
                              t('studio.colour.choose')
                            )}
                          </button>
                        </article>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="closet__foot">
              <span className="closet__hint">
                <ArrowRight size={15} />
                {t('studio.colour.railHint')}
              </span>
              <span className="closet__count">{t('studio.colour.railCount')}</span>
            </div>

            {errors.color && (
              <p className="studio-error" role="alert">
                {errors.color}
              </p>
            )}
          </section>

          {/* ───────────────────────── 02 · Design ───────────────────────── */}
          <section className="studio-step" id="step-design" aria-labelledby="design-title">
            <StepHeading
              title={t('studio.design.title')}
              hint={t('studio.design.hint')}
              id="design-title"
            />

            <div className="design-grid">
              <div className="design-grid__main">
                <input
                  ref={fileInputRef}
                  id="design-file"
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={onFileChange}
                  tabIndex={-1}
                  aria-hidden="true"
                />

                {!design ? (
                  <button
                    type="button"
                    className={`upload-zone ${dropActive ? 'is-over' : ''} ${errors.design ? 'has-error' : ''}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragEnter={(event) => {
                      event.preventDefault();
                      setDropActive(true);
                    }}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDropActive(true);
                    }}
                    onDragLeave={(event) => {
                      event.preventDefault();
                      if (!event.currentTarget.contains(event.relatedTarget)) setDropActive(false);
                    }}
                    onDrop={onDrop}
                    aria-describedby="upload-help"
                  >
                    <span className="upload-zone__icon" aria-hidden="true">
                      <Upload size={28} />
                    </span>
                    <span className="upload-zone__title">{t('studio.design.dropTitle')}</span>
                    <span className="upload-zone__sub">{t('studio.design.dropSub')}</span>
                    <span className="upload-zone__formats" id="upload-help">{t('studio.design.formats')}</span>
                  </button>
                ) : (
                  <div className="design-preview">
                    <div className="design-preview__frame">
                      <img src={design.url} alt={`Preview of your design: ${design.file.name}`} />
                    </div>
                    <div className="design-preview__info">
                      <p className="design-preview__kicker">
                        <Check size={15} />
                        {t('studio.design.attached')}
                      </p>
                      <p className="design-preview__name" title={design.file.name}>
                        {shortenName(design.file.name)}
                      </p>
                      <p className="design-preview__size">{designSize}</p>
                      <div className="design-preview__actions">
                        <button type="button" className="mini-btn mini-btn--gold" onClick={() => fileInputRef.current?.click()}>
                          {t('studio.design.replace')}
                        </button>
                        <button type="button" className="mini-btn" onClick={removeDesign}>
                          {t('studio.design.remove')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {errors.design && (
                  <p className="studio-error" role="alert">
                    {errors.design}
                  </p>
                )}
              </div>

              <aside className="design-tips" aria-label="Design tips">
                <p className="design-tips__title">{t('studio.design.tipsTitle')}</p>
                <ul>
                  {t('studio.design.tips').map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
                <p className="design-tips__foot">
                  <span className="diamond" aria-hidden="true" />
                  {t('studio.design.tipsFoot')}
                </p>
              </aside>
            </div>
          </section>

          {/* ───────────────────────── 03 · Details ───────────────────────── */}
          <section className="studio-step" id="step-details" aria-labelledby="details-title">
            <StepHeading
              title={t('studio.details.title')}
              hint={t('studio.details.hint')}
              id="details-title"
            />

            <div className="form-grid">
              <div className="field">
                <label htmlFor="customer-name">
                  {t('studio.details.name')} <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameRef}
                  id="customer-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={t('studio.details.namePlaceholder')}
                  maxLength={80}
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                />
                {errors.name && (
                  <p className="field__error" id="name-error" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="customer-phone">
                  {t('studio.details.phone')} <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={phoneRef}
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder={t('studio.details.phonePlaceholder')}
                  maxLength={24}
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                />
                {errors.phone && (
                  <p className="field__error" id="phone-error" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>

              <fieldset className="field field--size">
                <legend>
                  {t('studio.details.size')} <span aria-hidden="true">*</span>
                </legend>
                <div className="size-options" role="group" aria-label="Hoodie size">
                  {SIZES.map((size, index) => (
                    <button
                      key={size}
                      ref={index === 0 ? sizeRef : undefined}
                      type="button"
                      className={`size-chip ${form.size === size ? 'is-active' : ''}`}
                      aria-pressed={form.size === size}
                      onClick={() => updateField('size', size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {errors.size && (
                  <p className="field__error" role="alert">
                    {errors.size}
                  </p>
                )}
              </fieldset>

              <div className="field field--quantity">
                <label htmlFor="customer-quantity">{t('studio.details.quantity')}</label>
                <div className="quantity">
                  <button
                    type="button"
                    onClick={() => setQuantity(form.quantity - 1)}
                    disabled={form.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <input
                    id="customer-quantity"
                    name="quantity"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max={MAX_QUANTITY}
                    value={form.quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    aria-label="Quantity"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(form.quantity + 1)}
                    disabled={form.quantity >= MAX_QUANTITY}
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div className="field field--full">
                <label htmlFor="customer-notes">
                  {t('studio.details.notes')} <span className="field__optional">{t('studio.details.notesOptional')}</span>
                </label>
                <textarea
                  id="customer-notes"
                  name="notes"
                  rows={3}
                  maxLength={600}
                  placeholder={t('studio.details.notesPlaceholder')}
                  value={form.notes}
                  onChange={(event) => updateField('notes', event.target.value)}
                />
                <p className="field__counter">{form.notes.length} / 600</p>
              </div>
            </div>
          </section>

          {/* ───────────────────────── Review ───────────────────────── */}
          <div className="studio__finish">
            <div className="finish__summary">
              <div className={`finish__hoodie ${selected ? 'has-hoodie' : ''}`} aria-hidden="true">
                {selected ? <Hoodie color={selected} /> : <span>?</span>}
              </div>
              <div className="finish__copy">
                <p className="finish__label">{t('studio.finish.label')}</p>
                <p className="finish__title">{selected ? selected.name : t('studio.finish.titleEmpty')}</p>
                <p className="finish__meta">
                  {design ? shortenName(design.file.name, 24) : t('studio.finish.metaDesign')}
                  <span>·</span>
                  {form.size ? `Size ${form.size}` : 'Size not chosen'}
                  <span>·</span>
                  {`Qty ${form.quantity}`}
                </p>
              </div>
            </div>

            <button type="submit" className="btn btn--gold btn--large finish__submit">
              {t('studio.finish.review')}
              <ArrowRight size={19} />
            </button>
          </div>
        </form>
      </div>

      {/* ───────────────────────── Review dialog ───────────────────────── */}
      <AnimatePresence>
        {reviewOpen && selected && (
          <motion.div
            className="modal"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div className="modal__backdrop" onClick={() => setReviewOpen(false)} aria-hidden="true" />
            <motion.div
              ref={dialogRef}
              className="modal__dialog"
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-title"
              aria-describedby="review-lead"
              tabIndex={-1}
              initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 18, scale: 0.985 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                className="modal__close"
                onClick={() => setReviewOpen(false)}
                aria-label={t('studio.review.close')}
              >
                <Close size={22} />
              </button>

              <div className="modal__inner">
                <p className="eyebrow eyebrow--gold">
                  {t('studio.review.eyebrow')} · {orderRef}
                </p>
                <h2 className="modal__title" id="review-title">
                  {t('studio.review.title')}
                </h2>
                <p className="modal__lead" id="review-lead">
                  {t('studio.review.lead')}
                </p>

                <div className="review-card">
                  <div className="review-card__thumbs">
                    <div className="review-thumb review-thumb--hoodie">
                      <Hoodie color={selected} />
                    </div>
                    <div className="review-thumb review-thumb--design">
                      {design ? (
                        <img src={design.url} alt={`Your uploaded design: ${design.file.name}`} />
                      ) : (
                        <img src="/images/athar-mark.png" alt={t('studio.review.defaultDesign')} />
                      )}
                    </div>
                  </div>

                  <dl className="review-list">
                    <div>
                      <dt>{t('studio.review.colour')}</dt>
                      <dd>
                        <span className="review-swatch" style={{ backgroundColor: selected.hex }} aria-hidden="true" />
                        {selected.name}
                        <span className="review-hex">{selected.hex.toUpperCase()}</span>
                      </dd>
                    </div>
                    <div>
                      <dt>{t('studio.review.size')}</dt>
                      <dd>{form.size}</dd>
                    </div>
                    <div>
                      <dt>{t('studio.review.quantity')}</dt>
                      <dd>{form.quantity}</dd>
                    </div>
                    <div>
                      <dt>{t('studio.review.name')}</dt>
                      <dd>{form.name.trim()}</dd>
                    </div>
                    <div>
                      <dt>{t('studio.review.phone')}</dt>
                      <dd dir="ltr">{form.phone.trim()}</dd>
                    </div>
                    {form.notes.trim() && (
                      <div className="review-list__wide">
                        <dt>{t('studio.review.notes')}</dt>
                        <dd>{form.notes.trim()}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                {!design && (
                  <p className="studio-error" role="alert" style={{ marginBottom: '1rem' }}>
                    {t('studio.review.noDesignWarning')}
                  </p>
                )}

                <div className="modal__actions">
                  <button type="button" className="btn btn--gold btn--large" onClick={sendOnWhatsApp}>
                    <WhatsApp size={20} />
                    {t('studio.review.send')}
                  </button>
                  {design && (
                    <button type="button" className="btn btn--ghost" onClick={downloadDesign}>
                      <Download size={18} />
                      {t('studio.review.download')}
                    </button>
                  )}
                </div>

                <div className="modal__status-wrap" aria-live="polite">
                  {shareNote === 'shared' && (
                    <p className="modal__status modal__status--ok">
                      <Check size={16} />
{t('studio.review.statusShared')}
                    </p>
                  )}
                  {shareNote === 'fallback-copied' && (
                    <p className="modal__status modal__status--ok">
                      <Check size={16} />
{t('studio.review.statusCopied')}
                    </p>
                  )}
                  {shareNote === 'fallback' && (
                    <p className="modal__status modal__status--ok">
                      <Check size={16} />
{t('studio.review.statusFallback')}
                    </p>
                  )}
                  {shareNote === 'blocked' && (
                    <p className="modal__status">
{t('studio.review.statusBlocked')}
                    </p>
                  )}
                </div>

                <p className="modal__note">
                  <strong>{t('studio.review.howSending')}</strong> {t('studio.review.howSendingText')}
                </p>

                <a className="modal__plain-link" href={waLink} target="_blank" rel="noopener noreferrer">
                  {t('studio.review.plainLink')} <span>{t('studio.review.plainLinkAction')}</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {designConfirmOpen && (
          <motion.div
            className="modal"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div className="modal__backdrop" onClick={() => setDesignConfirmOpen(false)} aria-hidden="true" />
            <motion.div
              className="modal__dialog"
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-labelledby="design-confirm-title"
              tabIndex={-1}
              initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 18, scale: 0.985 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="modal__inner">
                <h2 className="modal__title" id="design-confirm-title">
                  {t('studio.review.noDesignTitle')}
                </h2>
                <p className="modal__lead">
                  {t('studio.review.noDesignWarning')}
                </p>
                <div className="modal__actions">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => {
                      setDesignConfirmOpen(false);
                      scrollToSection('step-design');
                    }}
                  >
                    {t('studio.review.uploadDesign')}
                  </button>
                  <button type="button" className="btn btn--gold btn--large" onClick={proceedWithDefaultLogo}>
                    <WhatsApp size={20} />
                    {t('studio.review.proceedDefault')}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
