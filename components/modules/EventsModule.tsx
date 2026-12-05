"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Calendar,
  Clock,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { createId, formatWeddingDate } from "@/lib/format";
import type { RundownItem, WeddingEvent, WeddingInfo } from "@/lib/types";
import {
  GlassModal,
  IOS_SPRING,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

export function EventsModule({
  wedding,
  rundown,
  onUpdateWedding,
  onUpsertRundown,
  onDeleteRundown,
}: {
  wedding: WeddingInfo;
  rundown: RundownItem[];
  onUpdateWedding: (partial: Partial<WeddingInfo>) => Promise<void>;
  onUpsertRundown: (item: RundownItem) => Promise<void>;
  onDeleteRundown: (id: string) => Promise<void>;
}) {
  const { t, locale } = useLanguage();

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<WeddingEvent | null>(null);
  const [eventForm, setEventForm] = useState<Omit<WeddingEvent, "id">>({
    type: "Akad Nikah",
    date: "2027-06-12",
    startTime: "08:00",
    endTime: "10:00",
    venue: "",
    address: "",
    mapsUrl: "https://maps.google.com",
  });

  const [rundownModalOpen, setRundownModalOpen] = useState(false);
  const [editingRundown, setEditingRundown] = useState<RundownItem | null>(
    null
  );
  const [rundownForm, setRundownForm] = useState<Omit<RundownItem, "id">>({
    time: "08:00",
    activity: "",
    pic: "",
    emergencyContact: "",
  });

  const openAddEvent = () => {
    setEditingEvent(null);
    setEventForm({
      type: "Resepsi",
      date: wedding.events[0]?.date || "2027-06-12",
      startTime: "11:00",
      endTime: "14:00",
      venue: "",
      address: "",
      mapsUrl: "https://maps.google.com",
    });
    setEventModalOpen(true);
  };

  const openEditEvent = (evt: WeddingEvent) => {
    setEditingEvent(evt);
    setEventForm({
      type: evt.type,
      date: evt.date,
      startTime: evt.startTime,
      endTime: evt.endTime,
      venue: evt.venue,
      address: evt.address,
      mapsUrl: evt.mapsUrl,
    });
    setEventModalOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedItem: WeddingEvent = {
      id: editingEvent ? editingEvent.id : createId("evt"),
      ...eventForm,
    };
    const nextEvents = editingEvent
      ? wedding.events.map((ev) =>
          ev.id === editingEvent.id ? updatedItem : ev
        )
      : [...wedding.events, updatedItem];

    await onUpdateWedding({ events: nextEvents });
    setEventModalOpen(false);
  };

  const handleDeleteEvent = async (id: string) => {
    if (wedding.events.length <= 1) return;
    await onUpdateWedding({
      events: wedding.events.filter((ev) => ev.id !== id),
    });
  };

  const openAddRundown = () => {
    setEditingRundown(null);
    setRundownForm({
      time: "10:00",
      activity: "",
      pic: "",
      emergencyContact: "",
    });
    setRundownModalOpen(true);
  };

  const openEditRundown = (item: RundownItem) => {
    setEditingRundown(item);
    setRundownForm({
      time: item.time,
      activity: item.activity,
      pic: item.pic,
      emergencyContact: item.emergencyContact,
    });
    setRundownModalOpen(true);
  };

  const handleSaveRundown = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpsertRundown({
      id: editingRundown ? editingRundown.id : createId("rnd"),
      ...rundownForm,
    });
    setRundownModalOpen(false);
  };

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
          {t.events.title}
        </h2>
        <p className="text-sm ink-secondary mt-0.5">{t.events.subtitle}</p>
      </StaggerItem>

      {/* Akad Nikah & Resepsi Master Event Cards */}
      <StaggerItem className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold ink-primary">
            {t.events.eventsSection}
          </h3>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={IOS_SPRING}
            onClick={openAddEvent}
            className="min-h-[44px] px-4 rounded-2xl glass-card text-xs sm:text-sm font-medium ink-primary inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
            <span>{t.events.addEvent}</span>
          </motion.button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wedding.events.map((evt) => (
            <div
              key={evt.id}
              className="glass-card rounded-3xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold pill-champagne">
                    {evt.type}
                  </span>
                  <div className="flex items-center gap-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => openEditEvent(evt)}
                      aria-label={t.edit}
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                    {wedding.events.length > 1 && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleDeleteEvent(evt.id)}
                        aria-label={t.delete}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </motion.button>
                    )}
                  </div>
                </div>

                <h4 className="text-lg font-semibold ink-primary mt-3">
                  {evt.venue}
                </h4>

                <div className="mt-3 space-y-2 text-sm ink-secondary">
                  <div className="flex items-center gap-2">
                    <Calendar
                      className="w-4 h-4 text-[#B5945B] shrink-0"
                      strokeWidth={1.5}
                    />
                    <span>{formatWeddingDate(evt.date, locale)}</span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <Clock
                      className="w-4 h-4 text-[#B5945B] shrink-0"
                      strokeWidth={1.5}
                    />
                    <span>
                      {evt.startTime} – {evt.endTime} WIB
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="w-4 h-4 text-[#B5945B] shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <span>{evt.address}</span>
                  </div>
                </div>
              </div>

              {evt.mapsUrl && (
                <div className="mt-5 pt-4 border-t border-black/5">
                  <a
                    href={evt.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] px-4 rounded-xl glass-inset text-xs font-medium ink-primary hover:opacity-90 inline-flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4 text-[#4A6B5D]" strokeWidth={1.5} />
                    <span>{t.events.openMaps}</span>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </StaggerItem>

      {/* Minute-by-Minute Rundown */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-semibold ink-primary">
              {t.events.rundownSection}
            </h3>
            <p className="text-xs sm:text-sm ink-secondary mt-0.5">
              {t.events.rundownSubtitle}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={IOS_SPRING}
            onClick={openAddRundown}
            className="min-h-[44px] px-4 rounded-2xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
            <span>{t.events.addRundown}</span>
          </motion.button>
        </div>

        {rundown.length === 0 ? (
          <div className="glass-inset rounded-2xl p-6 text-center text-sm ink-secondary">
            {t.events.emptyRundown}
          </div>
        ) : (
          <div className="space-y-3">
            {rundown.map((slot) => (
              <div
                key={slot.id}
                className="glass-inset rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="px-3 py-1.5 rounded-xl bg-[#1D1D1F] dark:bg-white/15 text-white text-xs font-semibold tabular-nums shrink-0">
                    {slot.time}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold ink-primary">
                      {slot.activity}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ink-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck
                          className="w-3.5 h-3.5 text-[#4A6B5D]"
                          strokeWidth={1.5}
                        />
                        {slot.pic}
                      </span>
                      {slot.emergencyContact && (
                        <a
                          href={`tel:${slot.emergencyContact}`}
                          className="inline-flex items-center gap-1.5 text-[#B5945B] font-medium tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {slot.emergencyContact}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => openEditRundown(slot)}
                    aria-label={t.edit}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={1.5} />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => onDeleteRundown(slot.id)}
                    aria-label={t.delete}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </motion.button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StaggerItem>

      {/* Event Modal */}
      <GlassModal
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={editingEvent ? t.events.editEvent : t.events.addEvent}
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.events.eventType}
              </label>
              <input
                type="text"
                required
                value={eventForm.type}
                onChange={(e) =>
                  setEventForm({ ...eventForm, type: e.target.value })
                }
                className="ios-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.events.date}
              </label>
              <input
                type="date"
                required
                value={eventForm.date}
                onChange={(e) =>
                  setEventForm({ ...eventForm, date: e.target.value })
                }
                className="ios-input tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.events.startTime}
              </label>
              <input
                type="time"
                required
                value={eventForm.startTime}
                onChange={(e) =>
                  setEventForm({ ...eventForm, startTime: e.target.value })
                }
                className="ios-input tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.events.endTime}
              </label>
              <input
                type="time"
                required
                value={eventForm.endTime}
                onChange={(e) =>
                  setEventForm({ ...eventForm, endTime: e.target.value })
                }
                className="ios-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.events.venue}
            </label>
            <input
              type="text"
              required
              value={eventForm.venue}
              onChange={(e) =>
                setEventForm({ ...eventForm, venue: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.events.address}
            </label>
            <textarea
              rows={2}
              required
              value={eventForm.address}
              onChange={(e) =>
                setEventForm({ ...eventForm, address: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.events.mapsUrl}
            </label>
            <input
              type="url"
              required
              value={eventForm.mapsUrl}
              onChange={(e) =>
                setEventForm({ ...eventForm, mapsUrl: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
              className="min-h-[44px] px-4 rounded-xl glass-inset text-sm font-medium ink-secondary cursor-pointer"
            >
              {t.cancel}
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              className="min-h-[44px] px-5 rounded-xl btn-primary text-sm font-medium cursor-pointer"
            >
              {t.save}
            </motion.button>
          </div>
        </form>
      </GlassModal>

      {/* Rundown Modal */}
      <GlassModal
        open={rundownModalOpen}
        onClose={() => setRundownModalOpen(false)}
        title={editingRundown ? t.events.editRundown : t.events.addRundown}
      >
        <form onSubmit={handleSaveRundown} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.events.time}
              </label>
              <input
                type="time"
                required
                value={rundownForm.time}
                onChange={(e) =>
                  setRundownForm({ ...rundownForm, time: e.target.value })
                }
                className="ios-input tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.events.emergencyContact}
              </label>
              <input
                type="text"
                required
                placeholder="0812..."
                value={rundownForm.emergencyContact}
                onChange={(e) =>
                  setRundownForm({
                    ...rundownForm,
                    emergencyContact: e.target.value,
                  })
                }
                className="ios-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.events.activity}
            </label>
            <input
              type="text"
              required
              value={rundownForm.activity}
              onChange={(e) =>
                setRundownForm({ ...rundownForm, activity: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.events.pic}
            </label>
            <input
              type="text"
              required
              value={rundownForm.pic}
              onChange={(e) =>
                setRundownForm({ ...rundownForm, pic: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setRundownModalOpen(false)}
              className="min-h-[44px] px-4 rounded-xl glass-inset text-sm font-medium ink-secondary cursor-pointer"
            >
              {t.cancel}
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              className="min-h-[44px] px-5 rounded-xl btn-primary text-sm font-medium cursor-pointer"
            >
              {t.save}
            </motion.button>
          </div>
        </form>
      </GlassModal>
    </StaggerContainer>
  );
}
