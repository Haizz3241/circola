-- Circola — schema Supabase (16 tabelle dello schema relazionale)
-- Eseguibile nel SQL Editor di Supabase o via Management API.

drop table if exists public.recensioni, public.spedizioni, public.pagamenti, public.offerte, public.taglie_preferite, public.preferiti, public.foto, public.articoli, public.ordini, public.paypal, public.carte, public.metodi_pagamento, public.indirizzi, public.taglie, public.categorie, public.utenti cascade;

create table public.utenti (
  id_utente text primary key,
  username text not null unique,
  email text not null unique,
  password_hash text,
  nome text,
  cognome text,
  citta text,
  data_iscrizione text,
  bio text,
  foto_profilo text
);

create table public.categorie (
  id_categoria text primary key,
  nome text not null unique,
  descrizione text,
  icona text
);

create table public.taglie (
  id_taglia text primary key,
  etichetta text not null unique,
  sistema text,
  ordine integer
);

create table public.indirizzi (
  id_indirizzo text primary key,
  id_utente text references public.utenti(id_utente) on delete cascade,
  intestatario text,
  via text,
  civico text,
  cap text,
  citta text,
  provincia text,
  paese text
);

create table public.metodi_pagamento (
  id_metodo text primary key,
  id_utente text references public.utenti(id_utente) on delete cascade,
  intestatario text,
  predefinito boolean not null default false
);

create table public.carte (
  id_metodo text primary key references public.metodi_pagamento(id_metodo) on delete cascade,
  circuito text,
  ultime4 text,
  scadenza_mese integer,
  scadenza_anno integer
);

create table public.paypal (
  id_metodo text primary key references public.metodi_pagamento(id_metodo) on delete cascade,
  email_paypal text
);

create table public.ordini (
  id_ordine text primary key,
  numero text not null unique,
  data_ordine text,
  stato text,
  id_acquirente text references public.utenti(id_utente) on delete cascade,
  id_venditore text references public.utenti(id_utente) on delete cascade,
  id_indirizzo text references public.indirizzi(id_indirizzo) on delete set null
);

create table public.articoli (
  id_articolo text primary key,
  titolo text,
  descrizione text,
  prezzo numeric(10,2),
  stato_conservazione text,
  marca text,
  colore text,
  data_pubblicazione text,
  id_venditore text references public.utenti(id_utente) on delete cascade,
  id_categoria text references public.categorie(id_categoria) on delete set null,
  id_taglia text references public.taglie(id_taglia) on delete set null,
  id_ordine text references public.ordini(id_ordine) on delete set null
);

create table public.foto (
  id_articolo text references public.articoli(id_articolo) on delete cascade,
  numero integer,
  url text,
  didascalia text,
  copertina boolean not null default false,
  primary key (id_articolo, numero)
);

create table public.preferiti (
  id_utente text references public.utenti(id_utente) on delete cascade,
  id_articolo text references public.articoli(id_articolo) on delete cascade,
  data_aggiunta text,
  primary key (id_utente, id_articolo)
);

create table public.taglie_preferite (
  id_utente text references public.utenti(id_utente) on delete cascade,
  id_taglia text references public.taglie(id_taglia) on delete cascade,
  primary key (id_utente, id_taglia)
);

create table public.offerte (
  id_offerta text primary key,
  id_utente text references public.utenti(id_utente) on delete cascade,
  id_articolo text references public.articoli(id_articolo) on delete cascade,
  importo numeric(10,2),
  data_ora text,
  stato text
);

create table public.pagamenti (
  id_pagamento text primary key,
  id_ordine text not null unique references public.ordini(id_ordine) on delete cascade,
  id_metodo text references public.metodi_pagamento(id_metodo) on delete set null,
  importo numeric(10,2),
  data_ora text,
  stato text
);

create table public.spedizioni (
  id_spedizione text primary key,
  id_ordine text not null unique references public.ordini(id_ordine) on delete cascade,
  corriere text,
  codice_tracking text,
  data_spedizione text,
  data_consegna text,
  stato text,
  costo numeric(10,2)
);

create table public.recensioni (
  id_recensione text primary key,
  id_autore text references public.utenti(id_utente) on delete cascade,
  id_ordine text references public.ordini(id_ordine) on delete cascade,
  voto integer,
  testo text,
  data_recensione text
);

-- Accesso pubblico di progetto (chiave anon) con RLS permissiva: demo didattica senza server
alter table public.utenti enable row level security;
create policy "circola_demo_accesso_utenti" on public.utenti for all to anon, authenticated using (true) with check (true);
alter table public.categorie enable row level security;
create policy "circola_demo_accesso_categorie" on public.categorie for all to anon, authenticated using (true) with check (true);
alter table public.taglie enable row level security;
create policy "circola_demo_accesso_taglie" on public.taglie for all to anon, authenticated using (true) with check (true);
alter table public.indirizzi enable row level security;
create policy "circola_demo_accesso_indirizzi" on public.indirizzi for all to anon, authenticated using (true) with check (true);
alter table public.metodi_pagamento enable row level security;
create policy "circola_demo_accesso_metodi_pagamento" on public.metodi_pagamento for all to anon, authenticated using (true) with check (true);
alter table public.carte enable row level security;
create policy "circola_demo_accesso_carte" on public.carte for all to anon, authenticated using (true) with check (true);
alter table public.paypal enable row level security;
create policy "circola_demo_accesso_paypal" on public.paypal for all to anon, authenticated using (true) with check (true);
alter table public.ordini enable row level security;
create policy "circola_demo_accesso_ordini" on public.ordini for all to anon, authenticated using (true) with check (true);
alter table public.articoli enable row level security;
create policy "circola_demo_accesso_articoli" on public.articoli for all to anon, authenticated using (true) with check (true);
alter table public.foto enable row level security;
create policy "circola_demo_accesso_foto" on public.foto for all to anon, authenticated using (true) with check (true);
alter table public.preferiti enable row level security;
create policy "circola_demo_accesso_preferiti" on public.preferiti for all to anon, authenticated using (true) with check (true);
alter table public.taglie_preferite enable row level security;
create policy "circola_demo_accesso_taglie_preferite" on public.taglie_preferite for all to anon, authenticated using (true) with check (true);
alter table public.offerte enable row level security;
create policy "circola_demo_accesso_offerte" on public.offerte for all to anon, authenticated using (true) with check (true);
alter table public.pagamenti enable row level security;
create policy "circola_demo_accesso_pagamenti" on public.pagamenti for all to anon, authenticated using (true) with check (true);
alter table public.spedizioni enable row level security;
create policy "circola_demo_accesso_spedizioni" on public.spedizioni for all to anon, authenticated using (true) with check (true);
alter table public.recensioni enable row level security;
create policy "circola_demo_accesso_recensioni" on public.recensioni for all to anon, authenticated using (true) with check (true);
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;

notify pgrst, 'reload schema';
