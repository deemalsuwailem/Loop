/**
 * store/app-state.tsx
 * Global app context — now backed by real API calls.
 * Falls back gracefully if the backend is unreachable (keeps previous state).
 */
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Alert } from 'react-native';
import { Event, Update } from './data';
import { eventsApi, updatesApi, usersApi, adminApi, notificationsApi } from '../services/api';
import { setUserRole, setUserEmail, setDisplayName, setProfileData } from './global-state';

interface AppContextType {
  // Data
  events: Event[];
  updates: Update[];
  savedEventIds: string[];
  registeredEventIds: string[];
  selectedEventId: string;
  selectedOrganizerId: string;
  selectedUpdateId: string;
  isEditMode: boolean;
  loading: boolean;
  adminStats: { pendingEvents: number; totalEvents: number; totalOrganizers: number; totalUsers: number; totalCapacity: number } | null;
  // Actions
  refreshEvents: () => Promise<void>;
  refreshUpdates: () => Promise<void>;
  refreshUserData: () => Promise<void>;
  toggleSaved: (id: string) => Promise<void>;
  registerForEvent: (id: string) => Promise<void>;
  isEventSaved: (id: string) => boolean;
  isEventRegistered: (id: string) => boolean;
  setSelectedEvent: (id: string) => void;
  setSelectedOrganizer: (id: string) => void;
  setSelectedUpdate: (id: string) => void;
  setIsEditMode: (value: boolean) => void;
  updateEventStatus: (id: string, status: 'Approved' | 'Rejected', reason?: string) => Promise<void>;
  deleteUpdate: (id: string) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  updateExistingUpdate: (id: string, content: string) => Promise<void>;
  updateExistingEvent: (id: string, eventData: Partial<Event>) => Promise<void>;
  createNewUpdate: (organizerId: string, organizerName: string, content: string) => Promise<void>;
  addEvent: (eventData: Partial<Event>) => Promise<void>;
  refreshAdminStats: () => Promise<void>;
  fundEvent: (id: string, amount: number) => Promise<void>;
}

const AppContext = createContext<AppContextType>({} as AppContextType);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [events, setEvents]                   = useState<Event[]>([]);
  const [updates, setUpdates]                 = useState<Update[]>([]);
  const [savedEventIds, setSavedEventIds]     = useState<string[]>([]);
  const [registeredEventIds, setRegisteredEventIds] = useState<string[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [selectedOrganizerId, setSelectedOrganizerId] = useState<string>('');
  const [selectedUpdateId, setSelectedUpdateId] = useState<string>('');
  const [isEditMode, setIsEditMode]           = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [adminStats, setAdminStats]           = useState<AppContextType['adminStats']>(null);

  // Map API event shape → local Event interface (adds id as string alias for _id)
  const mapEvent = (e: any): Event => ({
    id:             e._id || e.id,
    title:          e.title,
    category:       e.category,
    organizer:      e.organizerName || e.organizer || '',
    organizerId:    e.organizer?._id || e.organizer || e.organizerId || '',
    date:           e.date || '',
    dateRaw:        e.dateRaw || '',
    time:           e.time || '',
    endTime:        e.endTime || '',
    location:       e.location || '',
    building:       e.building || '',
    capacity:       e.capacity || 0,
    registered:     e.registered || 0,
    description:    e.description || '',
    approvalStatus: e.approvalStatus || 'Pending',
    rejectionReason:e.rejectionReason,
    tags:           e.tags || [],
    fundingGoal:    e.fundingGoal,
    fundingReceived:e.fundingReceived,
    imageUrl:       e.imageUrl || '',
  });

  // ─── Fetch events ──────────────────────────────────────────────────────────
  const refreshEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await eventsApi.getAll();
      setEvents(res.data.data.map(mapEvent));
    } catch {
      // Backend unreachable — keep previous state
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Fetch updates ─────────────────────────────────────────────────────────
  const refreshUpdates = useCallback(async () => {
    try {
      const res = await updatesApi.getAll();
      const mapped: Update[] = res.data.data.map((u: any) => ({
        id:            u._id || u.id,
        organizerId:   u.organizerId || '',
        organizerName: u.organizerName || '',
        date:          u.date || '',
        content:       u.content || '',
      }));
      setUpdates(mapped);
    } catch {}
  }, []);

  // ─── Fetch current user's saved/registered event IDs ──────────────────────
  const refreshUserData = useCallback(async () => {
    try {
      const res = await usersApi.getMe();
      const user = res.data.data;

      // Sync the user's role and metadata with global-state
      if (user.role) {
        setUserRole(user.role);
      }
      if (user.email) {
        setUserEmail(user.email);
      }
      setDisplayName(user.displayName || user.fullName || '');
      setProfileData({
        displayName: user.displayName || user.fullName || '',
        email:       user.email || '',
        firstName:   user.firstName || '',
        lastName:    user.lastName || '',
        profileImage: user.profileImage || '',
        interests:   user.interests || [],
        bio:         user.bio || '',
        description: user.description || '',
        xAccount:    user.xAccount || '',
        linkedIn:    user.linkedIn || '',
      });

      setSavedEventIds((user.savedEvents || []).map((e: any) => e._id || e));
      setRegisteredEventIds((user.registeredEvents || []).map((e: any) => e._id || e));
      if (user.role === 'ORGANIZER' || user.role === 'EXTERNAL_ORGANIZER') {
        setSelectedOrganizerId(user._id || user.id || '');
      }
    } catch {}
  }, []);

  const refreshAdminStats = useCallback(async () => {
    try {
      const res = await adminApi.getStats();
      setAdminStats(res.data.data);
    } catch {}
  }, []);

  // Load on mount
  useEffect(() => {
    refreshEvents();
    refreshUpdates();
    refreshUserData();
  }, []);

  // ─── Toggle save ──────────────────────────────────────────────────────────
  const toggleSaved = async (id: string) => {
    try {
      await eventsApi.toggleSave(id);
      setSavedEventIds((prev) =>
        prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
      );
    } catch {
      Alert.alert('Error', 'Could not update saved status. Please try again.');
    }
  };

  // ─── Register ─────────────────────────────────────────────────────────────
  const registerForEvent = async (id: string) => {
    try {
      await eventsApi.register(id);
      setRegisteredEventIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setEvents((prev) =>
        prev.map((ev) => ev.id === id ? { ...ev, registered: ev.registered + 1 } : ev)
      );
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Could not register for event.';
      Alert.alert('Registration Failed', msg);
    }
  };

  // ─── Admin: approve / reject ──────────────────────────────────────────────
  const updateEventStatus = async (id: string, status: 'Approved' | 'Rejected', reason?: string) => {
    try {
      await eventsApi.updateStatus(id, status, reason);
      setEvents((prev) =>
        prev.map((ev) => ev.id === id ? { ...ev, approvalStatus: status, rejectionReason: reason } : ev)
      );
    } catch {
      Alert.alert('Error', 'Could not update event status.');
    }
  };

  // ─── Delete update ────────────────────────────────────────────────────────
  const deleteUpdate = async (id: string) => {
    try {
      await updatesApi.delete(id);
      setUpdates((prev) => prev.filter((u) => u.id !== id));
      Alert.alert('Success', 'Update deleted successfully.');
    } catch (err: any) {
      console.error('Failed to delete update:', err);
      Alert.alert('Error', 'Failed to delete update: ' + (err.message || 'Server error'));
    }
  };

  // ─── Delete event ─────────────────────────────────────────────────────────
  const deleteEvent = async (id: string) => {
    try {
      await eventsApi.delete(id);
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
      Alert.alert('Success', 'Event deleted successfully.');
    } catch (err: any) {
      console.error('Failed to delete event:', err);
      Alert.alert('Error', 'Failed to delete event: ' + (err.message || 'Server error'));
    }
  };

  // ─── Edit update ──────────────────────────────────────────────────────────
  const updateExistingUpdate = async (id: string, content: string) => {
    try {
      await updatesApi.update(id, content);
      setUpdates((prev) => prev.map((u) => u.id === id ? { ...u, content } : u));
    } catch {}
  };

  // ─── Edit event ───────────────────────────────────────────────────────────
  const updateExistingEvent = async (id: string, eventData: Partial<Event>) => {
    try {
      await eventsApi.update(id, eventData as Record<string, unknown>);
      setEvents((prev) => prev.map((ev) => ev.id === id ? { ...ev, ...eventData } : ev));
      await refreshEvents();
    } catch (err: any) {
      console.error('Failed to update event in global state:', err);
      throw err;
    }
  };

  // ─── Create update ────────────────────────────────────────────────────────
  const createNewUpdate = async (_organizerId: string, _organizerName: string, content: string) => {
    try {
      const res = await updatesApi.create(content);
      const u = res.data.data;
      setUpdates((prev) => [
        {
          id:            u._id,
          organizerId:   u.organizerId,
          organizerName: u.organizerName,
          date:          u.date,
          content:       u.content,
        },
        ...prev,
      ]);
    } catch {}
  };

  // ─── Create event ─────────────────────────────────────────────────────────
  const addEvent = async (eventData: Partial<Event>) => {
    try {
      const res = await eventsApi.create(eventData as Record<string, unknown>);
      const newEv = mapEvent(res.data.data);
      setEvents((prev) => [newEv, ...prev]);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Could not create event.';
      Alert.alert('Error', msg);
    }
  };

  const fundEvent = async (id: string, amount: number) => {
    try {
      await eventsApi.fund(id, amount);
      await refreshEvents();
    } catch (err: any) {
      console.error('Failed to fund event in global state:', err);
      Alert.alert('Error', 'Failed to submit contribution: ' + (err.message || 'Server error'));
      throw err;
    }
  };

  const isEventSaved       = (id: string) => savedEventIds.includes(id);
  const isEventRegistered  = (id: string) => registeredEventIds.includes(id);
  const setSelectedEvent   = (id: string) => setSelectedEventId(id);
  const setSelectedOrganizer = (id: string) => setSelectedOrganizerId(id);
  const setSelectedUpdate  = (id: string) => setSelectedUpdateId(id);

  return (
    <AppContext.Provider
      value={{
        events, updates, savedEventIds, registeredEventIds,
        selectedEventId, selectedOrganizerId, selectedUpdateId,
        isEditMode, loading, adminStats,
        refreshEvents, refreshUpdates, refreshUserData, refreshAdminStats,
        toggleSaved, registerForEvent,
        isEventSaved, isEventRegistered,
        setSelectedEvent, setSelectedOrganizer, setSelectedUpdate,
        setIsEditMode,
        updateEventStatus, deleteUpdate, deleteEvent,
        updateExistingUpdate, updateExistingEvent,
        createNewUpdate, addEvent, fundEvent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useAppState = () => useContext(AppContext);
