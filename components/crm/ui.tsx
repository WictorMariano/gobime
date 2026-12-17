'use client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { initials } from '@/lib/helpers';
import { ArrowUpRight, Inbox, LoaderCircle, Plus, Search } from 'lucide-react';
import { useId } from 'react';
export function Btn({
  children,
  kind = '',
  small = false,
  ...props
}: React.ComponentProps<typeof Button> & { kind?: string; small?: boolean }) {
  return (
    <Button
      {...props}
      className={
        'btn ' + kind + (small ? ' small ' : ' ') + (props.className || '')
      }
      variant="ghost"
    >
      {children}
    </Button>
  );
}
export function Field({
  label,
  value,
  onChange,
  wide = false,
  multiline = false,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  wide?: boolean;
  multiline?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const uid = useId();
  return (
    <div className={'form-field ' + (wide ? 'span-2' : '')}>
      <label htmlFor={uid}>{label}</label>
      {multiline ? (
        <Textarea
          id={uid}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={rest.required}
          maxLength={4000}
        />
      ) : (
        <Input
          id={uid}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
      )}
    </div>
  );
}
export function Choice({
  label,
  value,
  onChange,
  options,
  wide = false,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: (string | { value: string; label: string })[];
  wide?: boolean;
}) {
  const uid = useId();
  const items = options.map((x) =>
    typeof x === 'string' ? { value: x, label: x } : x,
  );
  return (
    <div className={'form-field ' + (wide ? 'span-2' : '')}>
      {label && <label htmlFor={uid}>{label}</label>}
      <Select
        value={value}
        onValueChange={(v) => onChange(String(v ?? ''))}
        items={items}
      >
        <SelectTrigger id={uid} aria-label={label || 'Filtrar'}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((x) => (
            <SelectItem key={x.value} value={x.value}>
              {x.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function CheckField({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const uid = useId();
  return (
    <div className="check-field">
      <Checkbox
        id={uid}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
      <label htmlFor={uid}>{label}</label>
    </div>
  );
}
export function ViewTabs({
  value,
  onChange,
  items,
}: {
  value: string;
  onChange: (v: string) => void;
  items: { id: string; label: string; count?: number }[];
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(v) => onChange(String(v))}
      className="view-tabs"
    >
      <TabsList variant="line">
        {items.map((x) => (
          <TabsTrigger value={x.id} key={x.id}>
            {x.label}
            {x.count !== undefined && (
              <span className="tab-count">{x.count}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
export function Avatar({
  name,
  color = 'green',
}: {
  name: string;
  color?: string;
}) {
  return (
    <span className={'company-avatar tone-' + color}>{initials(name)}</span>
  );
}
export function Badge({
  children,
  tone = 'gray',
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return <span className={'status-badge tone-' + tone}>{children}</span>;
}
export const stageTone = (s: string) =>
  s === 'Ganho' || s === 'Entregue' || s === 'Assinado'
    ? 'green'
    : s === 'Perdido' || s === 'Atrasado' || s === 'Cancelado'
      ? 'red'
      : s.includes('Proposta') || s === 'Desenvolvimento'
        ? 'blue'
        : s === 'Design' || s === 'Negociação'
          ? 'purple'
          : 'amber';
export function SearchField({
  value,
  onChange,
  placeholder = 'Buscar...',
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="search-field">
      <Search size={17} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}
export function Nothing({
  title = 'Nada por aqui, ainda.',
  description = 'Seu próximo passo começa com um novo registro.',
  action,
  label = 'Adicionar',
}: {
  title?: string;
  description?: string;
  action?: () => void;
  label?: string;
}) {
  return (
    <Empty className="empty-state">
      <Inbox size={29} />
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && (
        <Btn onClick={action} kind="primary">
          <Plus size={15} />
          {label}
        </Btn>
      )}
    </Empty>
  );
}
export function Metric({
  label,
  value,
  note,
  icon: Icon,
  onClick,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Search;
  onClick?: () => void;
}) {
  const Container = onClick ? 'button' : 'div';
  return (
    <Container
      className="metric text-left"
      onClick={onClick}
      style={{ opacity: 1, cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="metric-top">
        {label}
        <span className="metric-icon">
          <Icon size={17} />
        </span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-note">
        <ArrowUpRight size={13} />
        {note}
      </div>
    </Container>
  );
}
export function FormActions({
  busy,
  onClose,
  label = 'Salvar alterações',
  invalid = false,
}: {
  busy: boolean;
  onClose: () => void;
  label?: string;
  invalid?: boolean;
}) {
  return (
    <div className="form-actions">
      <Btn type="button" onClick={onClose} disabled={busy}>
        Cancelar
      </Btn>
      <Btn kind="primary" type="submit" disabled={busy || invalid}>
        {busy ? (
          <>
            <LoaderCircle size={16} className="animate-spin" />
            Salvando...
          </>
        ) : (
          label
        )}
      </Btn>
    </div>
  );
}
export function download(
  name: string,
  content: string,
  type = 'text/csv;charset=utf-8',
) {
  const url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
