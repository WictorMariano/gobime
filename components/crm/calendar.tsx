'use client';

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  MapPin,
  Plus,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import type { PageActions } from './actions';
import { Avatar, Badge, Btn, Choice, Nothing, ViewTabs } from './ui';
import { useWorkspace } from './workspace';
import { fmtDate, today } from '@/lib/helpers';
import type { Meeting } from '@/lib/types';
import { GoogleCalendarPanel } from './google-calendar-panel';

function compactDate(value: string, time: string) {
  return `${value.replaceAll('-', '')}T${time.replace(':', '')}00`;
}

function googleCalendarUrl(meeting: Meeting, companyName: string) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: meeting.title,
    dates: `${compactDate(meeting.date, meeting.startTime)}/${compactDate(meeting.date, meeting.endTime)}`,
    details: [
      companyName && `Negócio: ${companyName}`,
      meeting.notes,
      'Criado pela Gobime',
    ]
      .filter(Boolean)
      .join('\n'),
    location: meeting.location,
    ctz: 'America/Sao_Paulo',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function CalendarWorkspace({ open }: PageActions) {
  const { snapshot } = useWorkspace();
  const state = snapshot!.state;
  const [tab, setTab] = useState('proximas'),
    [status, setStatus] = useState('Todas');
  const current = today();
  const meetings = state.meetings
    .filter((meeting) =>
      tab === 'proximas'
        ? meeting.date >= current && meeting.status === 'Agendada'
        : true,
    )
    .filter((meeting) => status === 'Todas' || meeting.status === status)
    .sort((a, b) =>
      `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
    );
  return (
    <>
      <GoogleCalendarPanel />
      <section className="calendar-connect panel">
        <div className="integration-icon">
          <CalendarDays size={21} />
        </div>
        <div>
          <h2>Agenda comercial</h2>
          <p>
            Salve reuniões na Gobime e adicione cada compromisso ao Google
            Agenda com data, horário, cliente e observações.
          </p>
        </div>
        <Badge tone="blue">Adicionar ao Google Agenda</Badge>
        <Btn kind="primary" onClick={() => open({ kind: 'meeting' })}>
          <Plus size={15} />
          Novo agendamento
        </Btn>
      </section>
      <div className="calendar-toolbar">
        <ViewTabs
          value={tab}
          onChange={setTab}
          items={[
            {
              id: 'proximas',
              label: 'Próximos compromissos',
              count: state.meetings.filter(
                (meeting) =>
                  meeting.date >= current && meeting.status === 'Agendada',
              ).length,
            },
            {
              id: 'todas',
              label: 'Todos os agendamentos',
              count: state.meetings.length,
            },
          ]}
        />
        <Choice
          label="Situação"
          value={status}
          onChange={setStatus}
          options={['Todas', 'Agendada', 'Concluída', 'Cancelada']}
        />
      </div>
      <div className="calendar-list">
        {meetings.map((meeting) => {
          const company = state.companies.find(
            (item) => item.id === meeting.companyId,
          );
          return (
            <article className="meeting-card" key={meeting.id}>
              <div className="meeting-date">
                <strong>
                  {new Date(`${meeting.date}T12:00:00`).toLocaleDateString(
                    'pt-BR',
                    { day: '2-digit' },
                  )}
                </strong>
                <span>
                  {new Date(`${meeting.date}T12:00:00`)
                    .toLocaleDateString('pt-BR', { month: 'short' })
                    .replace('.', '')}
                </span>
              </div>
              <div className="meeting-main">
                <div className="meeting-title-row">
                  <h3>{meeting.title}</h3>
                  <Badge
                    tone={
                      meeting.status === 'Agendada'
                        ? 'blue'
                        : meeting.status === 'Concluída'
                          ? 'green'
                          : 'gray'
                    }
                  >
                    {meeting.status}
                  </Badge>
                </div>
                <div className="meeting-meta">
                  <span>
                    <Clock3 size={14} />
                    {meeting.startTime}–{meeting.endTime}
                  </span>
                  <span>
                    <MapPin size={14} />
                    {meeting.location || 'Local a definir'}
                  </span>
                  <span>
                    <CalendarDays size={14} />
                    {fmtDate(meeting.date)}
                  </span>
                </div>
                {company && (
                  <div className="meeting-company">
                    <Avatar name={company.name} color={company.color} />
                    <span>
                      <strong>{company.name}</strong>
                      <small>{company.contact}</small>
                    </span>
                  </div>
                )}
                {meeting.notes && <p>{meeting.notes}</p>}
              </div>
              <div className="meeting-actions">
                <a
                  className="btn primary"
                  href={googleCalendarUrl(meeting, company?.name || '')}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} />
                  Adicionar ao Google Agenda
                </a>
                <Btn onClick={() => open({ kind: 'meeting', id: meeting.id })}>
                  Editar
                </Btn>
                {meeting.status === 'Agendada' && (
                  <Btn
                    onClick={() => open({ kind: 'meeting', id: meeting.id })}
                  >
                    <CheckCircle2 size={14} />
                    Concluir
                  </Btn>
                )}
              </div>
            </article>
          );
        })}
        {!meetings.length && (
          <Nothing
            title="Nenhum compromisso neste filtro."
            description="Agende reuniões, apresentações e retornos importantes."
            action={() => open({ kind: 'meeting' })}
            label="Novo agendamento"
          />
        )}
      </div>
      <div className="integration-note">
        <Video size={17} />
        <div>
          <strong>Como funciona com o Google</strong>
          <p>
            O botão abre um evento preenchido no Google Agenda para você
            confirmar. A sincronização automática e os links do Google Meet
            exigem credenciais OAuth do seu Google Workspace e podem ser
            ativados depois sem mudar seus agendamentos.
          </p>
        </div>
      </div>
    </>
  );
}
