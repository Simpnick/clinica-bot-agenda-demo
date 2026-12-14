(function () {
  'use strict';
  const {createAgenda,requests,reasons,slots}=globalThis.ClinicaDemo;
  let app=createAgenda();
  const $=id=>document.getElementById(id);
  const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  const option=(value,text)=>{const e=make('option',text);e.value=value;return e;};
  const request=$('request'),slot=$('slot'),reason=$('reason');
  const labels={aguarda_aprovacao:'Aguardando aprovação',aguarda_recepcao:'Aguardando recepção',confirmado:'Confirmado',recusado:'Recusado',resolvido:'Resolvido'};
  for(const [id,r] of Object.entries(requests))request.append(option(id,r.name+' · '+(r.service==='primeiro'?'Primeira consulta':'Retorno')));
  for(const [id,title] of Object.entries(reasons))reason.append(option(id,title));
  const msg=(id,r)=>{$(id).textContent=r.message;$(id).dataset.error=String(!r.ok);};
  const actions=(node,item,opts)=>{
    const row=make('div');row.className='actions';
    for(const [verb,title,primary] of opts){
      const button=make('button',title);button.type='button';if(primary)button.className='primary';
      button.addEventListener('click',()=>{const response=app.reception(verb,item.id);msg('reception-msg',response);if(response.ok){render();$('reception-msg').focus();}});
      row.append(button);
    }
    node.append(row);
  };
  function renderSlots(){
    const prev=slot.value,r=app.agent('listar_horarios',{solicitacao:request.value});
    slot.replaceChildren(...r.slots.map(s=>option(s.id,s.time+' · '+s.team)));
    if(r.slots.some(s=>s.id===prev))slot.value=prev;
    if(!r.slots.length)slot.append(option('','Sem horário livre'));
    $('propose').disabled=!r.slots.length;
  }
  function render(){
    renderSlots();
    const view=app.views(),queue=$('queue'),audit=$('audit');
    queue.replaceChildren();audit.replaceChildren();
    if(!view.queue.length){const e=make('li','A fila está vazia.');e.className='empty';queue.append(e);}
    for(const item of view.queue.slice().reverse()){
      const node=make('li');node.className='ticket';node.dataset.state=item.status;
      node.append(make('strong',item.id+' · '+requests[item.request].name),make('span',labels[item.status]));
      const when=slots.find(s=>s.id===item.slot);
      node.append(make('p',when?when.time+' · '+when.team:reasons[item.reason]));
      if(item.status==='aguarda_aprovacao')actions(node,item,[['aprovar','Aprovar horário',true],['recusar','Recusar',false]]);
      if(item.status==='aguarda_recepcao')actions(node,item,[['resolver','Marcar como resolvido',true]]);
      queue.append(node);
    }
    if(!view.audit.length)audit.append(make('li','Nenhuma atividade.'));
    for(const entry of view.audit.slice().reverse())audit.append(make('li',entry.id+' · '+entry.actor+' · '+entry.event));
  }
  $('reception-msg').tabIndex=-1;
  request.addEventListener('change',renderSlots);
  $('propose').addEventListener('click',()=>{msg('agent-msg',app.agent('propor_horario',{solicitacao:request.value,horario:slot.value}));render();});
  $('handoff').addEventListener('click',()=>{msg('agent-msg',app.agent('encaminhar_recepcao',{solicitacao:request.value,motivo:reason.value}));render();});
  $('reset').addEventListener('click',()=>{app=createAgenda();request.selectedIndex=0;reason.selectedIndex=0;slot.replaceChildren();msg('agent-msg',{ok:true,message:'Nenhuma ação enviada.'});msg('reception-msg',{ok:true,message:'Nenhuma decisão tomada.'});render();});
  render();
})();
