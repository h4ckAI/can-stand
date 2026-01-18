import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight, Clock, MapPin, Edit, Trash2, Save, X } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  date: Date;
  time?: string;
  location?: string;
  description?: string;
}

export function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    time: '',
    location: '',
    description: ''
  });

  // Load events from localStorage
  useEffect(() => {
    const savedEvents = localStorage.getItem('cyberos-calendar-events');
    if (savedEvents) {
      try {
        const parsedEvents = JSON.parse(savedEvents).map((event: any) => ({
          ...event,
          date: new Date(event.date)
        }));
        setEvents(parsedEvents);
      } catch (error) {
        console.error('Failed to load events:', error);
      }
    }
  }, []);

  // Save events to localStorage
  useEffect(() => {
    localStorage.setItem('cyberos-calendar-events', JSON.stringify(events));
  }, [events]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event =>
      event.date.toDateString() === date.toDateString()
    );
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
  };

  const openEventModal = (event?: Event) => {
    if (event) {
      setEditingEvent(event);
      setEventForm({
        title: event.title,
        time: event.time || '',
        location: event.location || '',
        description: event.description || ''
      });
    } else {
      setEditingEvent(null);
      setEventForm({
        title: '',
        time: '',
        location: '',
        description: ''
      });
    }
    setShowEventModal(true);
  };

  const saveEvent = () => {
    if (!selectedDate) return;

    const eventData = {
      title: eventForm.title.trim(),
      time: eventForm.time.trim(),
      location: eventForm.location.trim(),
      description: eventForm.description.trim()
    };

    if (!eventData.title) return;

    if (editingEvent) {
      setEvents(prev => prev.map(event =>
        event.id === editingEvent.id
          ? { ...event, ...eventData }
          : event
      ));
    } else {
      const newEvent: Event = {
        id: Date.now().toString(),
        date: selectedDate,
        ...eventData
      };
      setEvents(prev => [...prev, newEvent]);
    }

    setShowEventModal(false);
    setEditingEvent(null);
  };

  const deleteEvent = (eventId: string) => {
    setEvents(prev => prev.filter(event => event.id !== eventId));
    setShowEventModal(false);
    setEditingEvent(null);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="h-full flex bg-card">
      {/* Calendar */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-window-header">
          <div className="flex items-center gap-4">
            <CalendarIcon className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-bold">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              {selectedDate && (
                <p className="text-sm text-muted-foreground">
                  {selectedDate.toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 p-6">
          <div className="grid grid-cols-7 gap-1 mb-4">
            {dayNames.map(day => (
              <div key={day} className="p-2 text-center font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 flex-1">
            {getDaysInMonth(currentDate).map((date, index) => {
              const today = new Date();
              const isToday = date && date.toDateString() === today.toDateString();
              const isSelected = selectedDate && date && date.toDateString() === selectedDate.toDateString();
              
              return (
                <div
                  key={index}
                  onClick={() => date && handleDateClick(date)}
                  className={`min-h-[80px] p-2 border border-border rounded-lg cursor-pointer transition-colors ${
                    date
                      ? isSelected
                        ? 'bg-primary/20 ring-1 ring-primary'
                        : isToday
                        ? 'bg-cyber-yellow/20 ring-1 ring-cyber-yellow'
                        : 'hover:bg-white/5'
                      : 'bg-transparent cursor-default'
                  }`}
                >
                  {date && (
                    <>
                      <div className={`font-medium mb-1 ${isToday ? 'text-cyber-yellow font-bold' : ''}`}>
                        {date.getDate()}
                      </div>
                      <div className="space-y-1">
                        {getEventsForDate(date).slice(0, 2).map(event => (
                          <div
                            key={event.id}
                            className="text-xs bg-primary/20 text-primary px-1 py-0.5 rounded truncate"
                            title={event.title}
                          >
                            {event.title}
                          </div>
                        ))}
                        {getEventsForDate(date).length > 2 && (
                          <div className="text-xs text-muted-foreground">
                            +{getEventsForDate(date).length - 2} more
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Add Event Button */}
        {selectedDate && (
          <div className="p-4 border-t border-border">
            <button
              onClick={() => openEventModal()}
              className="w-full flex items-center justify-center gap-2 p-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Event
            </button>
          </div>
        )}
      </div>

      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg w-96 max-w-[90vw]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">
                {editingEvent ? 'Edit Event' : 'Add Event'}
              </h3>
              <button
                onClick={() => setShowEventModal(false)}
                className="p-1 hover:bg-white/10 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input
                  type="text"
                  value={eventForm.title}
                  onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Event title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Time</label>
                <input
                  type="time"
                  value={eventForm.time}
                  onChange={(e) => setEventForm(prev => ({ ...prev, time: e.target.value }))}
                  className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Location</label>
                <input
                  type="text"
                  value={eventForm.location}
                  onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Event location"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={eventForm.description}
                  onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2 bg-background border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  rows={3}
                  placeholder="Event description"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={saveEvent}
                disabled={!eventForm.title.trim()}
                className="flex-1 flex items-center justify-center gap-2 p-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                Save
              </button>
              {editingEvent && (
                <button
                  onClick={() => deleteEvent(editingEvent.id)}
                  className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}