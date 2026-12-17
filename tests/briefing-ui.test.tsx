import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';
import { BriefingReview } from '../site/components/briefing/BriefingReview.tsx';
import { briefingIdVisualConfig } from '../site/content/briefing-idvisual.ts';
import { Briefings } from '../components/crm/briefings.tsx';
import type { ReceivedBriefing } from '../lib/briefings.ts';
import { closeDom } from './dom-setup.ts';
const originalFetch=globalThis.fetch;
afterEach(()=>{cleanup();localStorage.clear();globalThis.fetch=originalFetch;});
after(closeDom);

test('briefing exige consentimento, preserva a tentativa após falha e só confirma após salvar', async()=>{
  const attempts:Record<string,unknown>[]=[];
  globalThis.fetch=async(_url,init)=>{
    attempts.push(JSON.parse(String(init?.body)));
    if(attempts.length===1) throw new Error('Falha de conexão de teste');
    return Response.json({id:attempts[1].id,received:true});
  };
  render(<BriefingReview config={briefingIdVisualConfig} answers={{nome:'Cliente teste',email:'teste@example.test'}} onBack={()=>{}} onRestart={()=>{}}/>);
  const send=screen.getByRole('button',{name:'Enviar briefing para a Gobime'}) as HTMLButtonElement;
  assert.equal(send.disabled,true);
  assert.equal(screen.queryByText('Briefing recebido!'),null);
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(send);
  await screen.findByRole('alert');
  assert.equal(screen.queryByText('Briefing recebido!'),null);
  fireEvent.click(send);
  await screen.findByText('Briefing recebido!');
  assert.equal(attempts.length,2);
  assert.equal(attempts[0].id,attempts[1].id);
  assert.equal(attempts[1].consent,true);
  assert.equal(screen.getByRole('link',{name:'Conversar no WhatsApp'}).getAttribute('target'),'_blank');
});

test('área de briefings abre as respostas e salva status e notas internas',async()=>{
  let briefing:ReceivedBriefing={id:crypto.randomUUID(),kind:'idvisual',name:'Cliente teste',business:'Marca teste',email:'teste@example.test',phone:'81999998888',answers:{nome:'Cliente teste',marca:'Marca teste',o_que_faz:'Loja de produtos'},source:'/briefing-idvisual',status:'Novo',notes:'',revision:0,created_at:new Date().toISOString(),updated_at:new Date().toISOString()};
  globalThis.fetch=async(url,init)=>{
    if(init?.method==='PATCH'){
      const body=JSON.parse(String(init.body));briefing={...briefing,status:body.status,notes:body.notes,revision:1};
      return Response.json({revision:1});
    }
    if(String(url).includes('?id='))return Response.json(briefing);
    return Response.json({items:[briefing],total:1,counts:[{status:'Novo',total:1}]});
  };
  render(<Briefings/>);
  fireEvent.click(await screen.findByRole('button',{name:/Marca teste.*Analisar/}));
  await screen.findByText('Loja de produtos');
  fireEvent.change(screen.getByLabelText('Notas internas'),{target:{value:'Confirmar direção visual.'}});
  fireEvent.change(screen.getByLabelText('Status',{exact:true}),{target:{value:'Em análise'}});
  fireEvent.click(screen.getByRole('button',{name:'Salvar análise'}));
  await waitFor(()=>assert.equal(briefing.notes,'Confirmar direção visual.'));
  await waitFor(()=>assert.equal((screen.getByRole('button',{name:'Salvar análise'}) as HTMLButtonElement).disabled,true));
  assert.equal(briefing.status,'Em análise');
  fireEvent.click(screen.getByRole('button',{name:'Todos os briefings'}));
  fireEvent.click(await screen.findByRole('button',{name:/Marca teste.*Analisar/}));
  await waitFor(()=>assert.equal((screen.getByLabelText('Notas internas') as HTMLTextAreaElement).value,'Confirmar direção visual.'));
});
