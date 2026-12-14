/* Motor administrativo para demonstração; nenhum conector de clínica. */
(function (root) {
  'use strict';
  const reasons = Object.freeze({excecao:'Exceção de agenda',humano:'Solicitou falar com a recepção',alteracao:'Alteração ou cancelamento'});
  const requests = Object.freeze({
    'demo-01':Object.freeze({name:'Pessoa fictícia 01', service:'primeiro'}),
    'demo-02':Object.freeze({name:'Pessoa fictícia 02', service:'retorno'}),
    'demo-03':Object.freeze({name:'Pessoa fictícia 03', service:'primeiro'})
  });
  const slots = Object.freeze([
    ['s01','08:30','Equipe Demo A','primeiro'],['s02','09:00','Equipe Demo A','primeiro'],['s03','09:30','Equipe Demo B','retorno'],
    ['s04','10:30','Equipe Demo B','retorno'],['s05','14:00','Equipe Demo A','primeiro'],['s06','15:00','Equipe Demo B','retorno']
  ].map(([id,time,team,service])=>Object.freeze({id,time,team,service})));
  const findSlot=id=>slots.find(s=>s.id===id);
  const own=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
  const fail=(code,message)=>({ok:false,code,message});
  function createAgenda(){
    const queue=[], audit=[];
    let seq=0;
    const result = (code,message,extra={})=>({ok:true,code,message,...extra});
    const views=()=>({queue:queue.map(x=>({...x})),audit:audit.map(x=>({...x})),
      slots:slots.map(x=>({...x,status:queue.some(q=>q.slot===x.id&&q.status==='confirmado')?'ocupado':'livre'}))});
    const log=(actor,event,item)=>{audit.push({n:audit.length+1,actor,event,id:item.id});};
    const isBooked=id=>queue.some(x=>x.slot===id&&x.status==='confirmado');
    const strict=(args,keys)=>args!==null && typeof args==='object'&&!Array.isArray(args)&&
      Object.keys(args).length===keys.length&&keys.every(k=>own(args,k)&&typeof args[k]==='string');
    const agentTools=Object.freeze({
      listar_horarios:['solicitacao'], propor_horario:['solicitacao','horario'],
      encaminhar_recepcao:['solicitacao','motivo']
    });
    function agent(name,args){
      if(!own(agentTools,name))return fail('ferramenta_nao_permitida','A ferramenta não está disponível para o agente.');
      if(!strict(args,agentTools[name])||!own(requests,args.solicitacao))return fail('dados_invalidos','Use apenas as opções fictícias do simulador.');
      const ref=args.solicitacao,request=requests[ref];
      if(name==='listar_horarios'){
        return result('horarios','Horários compatíveis nesta agenda fictícia.',{
          slots:slots.filter(x=>x.service===request.service&&!isBooked(x.id)).map(x=>({...x}))
        });
      }
      if(name==='propor_horario'){
        const slot=findSlot(args.horario);
        if(!slot||slot.service!==request.service)return fail('horario_incompativel','O horário não corresponde a esta solicitação.');
        if(isBooked(slot.id))return fail('horario_ocupado','O horário já está confirmado para outra solicitação.');
        const active=queue.find(q=>q.request===ref&&(q.status==='aguarda_aprovacao'||q.status==='confirmado'));
        if(active){
          if(active.slot===slot.id&&active.status==='aguarda_aprovacao')return result('ja_na_fila','A proposta já está na fila.',{item:{...active}});
          return fail('solicitacao_ativa','Já existe proposta pendente ou agendamento confirmado para esta solicitação.');
        }
        const item={id:'R-'+String(++seq).padStart(3,'0'),request:ref,slot:slot.id,status:'aguarda_aprovacao',type:'agenda'};
        queue.push(item);log('Agente demo','Proposta de horário',item);
        return result('proposta','Enviado para revisão. O horário ainda não foi reservado.',{item:{...item}});
      }
      if(!own(reasons,args.motivo))return fail('motivo_invalido','Escolha um motivo administrativo fictício.');
      const same=queue.find(q=>q.request===ref&&q.status==='aguarda_recepcao'&&q.reason===args.motivo);
      if(same)return result('ja_na_fila','O encaminhamento já está na fila.',{item:{...same}});
      const item={id:'R-'+String(++seq).padStart(3,'0'),request:ref,reason:args.motivo,status:'aguarda_recepcao',type:'recepcao'};
      queue.push(item);log('Agente demo','Encaminhamento administrativo',item);
      return result('encaminhado','Encaminhado para a recepção fictícia.',{item:{...item}});
    }
    // Chamadas separadas e não registradas como ferramentas do agente.
    // Este limite demonstra o fluxo; não substitui autenticação de produção.
    function reception(action,id){
      const item=queue.find(x=>x.id===id);
      if(!item)return fail('nao_encontrado','A solicitação não está na fila.');
      if(action==='aprovar'&&item.status==='aguarda_aprovacao'){
        // A operação inteira é síncrona neste simulador de instância única.
        if(isBooked(item.slot))return fail('conflito','Outra solicitação já ocupou este horário. Recuse e peça uma nova opção.');
        item.status='confirmado';log('Recepção demo','Agendamento confirmado',item);
        return result('confirmado','Horário confirmado pela recepção fictícia.');
      }
      if(action==='recusar'&&item.status==='aguarda_aprovacao'){
        item.status='recusado';log('Recepção demo','Proposta recusada',item);
        return result('recusado','Proposta recusada; nenhum horário foi reservado.');
      }
      if(action==='resolver'&&item.status==='aguarda_recepcao'){
        item.status='resolvido';log('Recepção demo','Encaminhamento resolvido',item);
        return result('resolvido','Encaminhamento marcado como resolvido.');
      }
      return fail('transicao_invalida','Esta decisão não se aplica ao estado atual.');
    }
    return Object.freeze({agent,reception,views});
  }
  const api=Object.freeze({createAgenda,requests,reasons,slots});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ClinicaDemo=api;
})(globalThis);
