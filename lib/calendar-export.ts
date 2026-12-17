import type { Meeting } from './types.ts';
const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
const compact = (date: string, time: string) => date.replaceAll('-', '') + 'T' + time.replace(':', '') + '00';
export function calendarFile(meetings: Meeting[]) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gobime//Agenda Comercial//PT-BR', 'CALSCALE:GREGORIAN', 'X-WR-TIMEZONE:America/Sao_Paulo',
    ...meetings.filter(meeting => meeting.status !== 'Cancelada').flatMap(meeting => [
      'BEGIN:VEVENT', 'UID:' + meeting.id.replace(/[^a-zA-Z0-9-]/g, '') + '@gobime.com',
      'DTSTAMP:' + new Date(meeting.createdAt).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
      'DTSTART;TZID=America/Sao_Paulo:' + compact(meeting.date, meeting.startTime),
      'DTEND;TZID=America/Sao_Paulo:' + compact(meeting.date, meeting.endTime),
      'SUMMARY:' + escape(meeting.title), 'DESCRIPTION:' + escape(meeting.notes), 'LOCATION:' + escape(meeting.location), 'END:VEVENT',
    ]), 'END:VCALENDAR', ''].join('\r\n');
}
export function googleAgendaEmbed(calendarId: string) {
  const url = new URL('https://calendar.google.com/calendar/embed');
  url.search = new URLSearchParams({ src: calendarId.trim(), ctz: 'America/Sao_Paulo', mode: 'AGENDA', showTitle: '0', showPrint: '0' }).toString();
  return url.href;
}
