'use client';
import { useState } from 'react';
import { CalendarDays, Download, ExternalLink, Settings2 } from 'lucide-react';
import { calendarFile, googleAgendaEmbed } from '@/lib/calendar-export';
import { Btn, Field, download } from './ui';
import { useWorkspace } from './workspace';
export function GoogleCalendarPanel() {
  const { snapshot, run, busy } = useWorkspace();
  const state = snapshot!.state;
  const [view, setView] = useState(false);
  const [editing, setEditing] = useState(false);
  const [calendarId, setCalendarId] = useState(state.settings.calendarId || state.settings.profileEmail || '');
  const saved = state.settings.calendarId || '';
  return <section className="calendar-google-panel panel">
    <div className="calendar-google-tabs">
      <Btn kind={view ? '' : 'primary'} onClick={() => setView(false)} aria-pressed={!view}><CalendarDays size={16} /> Agenda da Gobime</Btn>
      <Btn kind={view ? 'primary' : ''} onClick={() => setView(true)} aria-pressed={view}>Visualizar Google Agenda</Btn>
      <Btn onClick={() => setEditing(value => !value)} aria-expanded={editing}><Settings2 size={16} /> Configurar agenda</Btn>
      <a className="btn" href="https://calendar.google.com/calendar/u/0/r" target="_blank" rel="noreferrer"><ExternalLink size={16} /> Abrir Google Agenda</a>
      <Btn disabled={!state.meetings.length} onClick={() => download('gobime-agenda.ics', calendarFile(state.meetings), 'text/calendar;charset=utf-8')}><Download size={16} /> Exportar compromissos</Btn>
    </div>
    <p className="form-note">Os compromissos abaixo pertencem à Gobime. Use “Adicionar ao Google Agenda” em cada reunião para revisar e salvar na sua conta Google.</p>
    {(editing || (view && !saved)) && <form onSubmit={async event => { event.preventDefault(); if (await run('settings.save', { ...state.settings, calendarId: calendarId.trim() }, 'Agenda configurada.')) setEditing(false); }}>
      <Field label="E-mail ou ID da agenda Google" value={calendarId} onChange={setCalendarId} required maxLength={320} placeholder="voce@gmail.com" />
      <p className="form-note">O ID fica em Google Agenda → Configurações → Integrar agenda. Para uma agenda privada, entre na conta Google que tem acesso a ela.</p>
      <Btn type="submit" kind="primary" disabled={busy || !calendarId.trim()}>Salvar agenda</Btn>
    </form>}
    {view && saved && <>
      <p className="form-note">Visualização fornecida pelo Google. Ela requer acesso à agenda escolhida; seu navegador pode pedir login no Google. Alterações feitas no Google não são copiadas automaticamente para os agendamentos da Gobime.</p>
      <iframe title="Visualização do Google Agenda" src={googleAgendaEmbed(saved)} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
    </>}
  </section>;
}
