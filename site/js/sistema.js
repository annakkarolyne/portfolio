// Um pedido de consulta atravessando o HealthCare. O código mostrado é o do repositório, resumido.
{
const JWT=`String authHeader =
    request.getHeader("Authorization");

if (authHeader == null
    || !authHeader.startsWith("Bearer ")) {
  filterChain.doFilter(request, response);
  return;
}

String token = authHeader.substring(7);
String email = jwtService.extractEmail(token);`;
const PERFIL=`.requestMatchers("/usuarios/**")
  .hasRole("ADMIN")
.requestMatchers("/consultas/**")
  .hasAnyRole("ADMIN", "RECEPCIONISTA",
              "MEDICO")
.requestMatchers("/prontuarios/**")
  .hasAnyRole("ADMIN", "MEDICO")
.requestMatchers("/pagamentos/**")
  .hasAnyRole("ADMIN", "RECEPCIONISTA")
.anyRequest().authenticated()`;
const ENTRADA=`@PostMapping
@ResponseStatus(HttpStatus.CREATED)
public ConsultaResponseDTO agendar(
    @Valid @RequestBody
    ConsultaRequestDTO dto) {

  return consultaService.agendar(dto);
}`;
const REGRA=`boolean horarioOcupado = consultaRepository
    .existsByMedicoIdAndDataAndHoraAndStatusNot(
        medicoId, dto.getData(), dto.getHora(),
        Consulta.Status.CANCELADA);

if (horarioOcupado) {
  throw new HorarioIndisponivelException(
      "Médico já possui consulta agendada"
      + " nesse horário");
}`;
const BANCO=`CREATE TABLE consultas (
  id          BIGSERIAL PRIMARY KEY,
  paciente_id BIGINT NOT NULL
              REFERENCES pacientes(id),
  medico_id   BIGINT NOT NULL
              REFERENCES medicos(id),
  data        DATE NOT NULL,
  hora        TIME NOT NULL,
  status      VARCHAR(20) NOT NULL
);`;
const codigos=[JWT,PERFIL,ENTRADA,REGRA,BANCO];
const casos={
 livre:{para:5,mostra:3,status:'201 Created',fala:'Consulta agendada',json:`{ "pacienteId": 12, "medicoId": 3,
  "data": "2027-01-12", "hora": "14:30:00",
  "status": "AGENDADA" }`},
 ocupado:{para:3,mostra:3,status:'409 Conflict',fala:'A regra barrou o pedido',json:`{ "status": 409,
  "erro": "Conflito de horário",
  "mensagem": "Médico já possui consulta
               agendada nesse horário" }`},
 anonimo:{para:1,mostra:1,status:'403 Forbidden',fala:'Sem login, não entra',json:`{ "status": 403,
  "error": "Forbidden",
  "path": "/consultas" }`}
};

// Colore o código sem usar biblioteca
const partes=/(\/\/.*)|("(?:[^"\\]|\\.)*")|(@\w+)|\b(public|private|return|if|else|throw|new|boolean|final|String|null|CREATE|TABLE|PRIMARY|KEY|NOT|NULL|REFERENCES|BIGSERIAL|BIGINT|DATE|TIME|VARCHAR)\b/g;
const classes=['c-co','c-st','c-an','c-kw'];
function colorir(onde,texto){
  onde.textContent='';let fim=0;
  for(const m of texto.matchAll(partes)){
    onde.append(texto.slice(fim,m.index));
    const s=document.createElement('span');s.className=classes[m.slice(1).findIndex(Boolean)];s.textContent=m[0];
    onde.append(s);fim=m.index+m[0].length;
  }
  onde.append(texto.slice(fim));
}
const q=s=>document.querySelector(s),itens=[...document.querySelectorAll('.camadas li')],botoes=[...document.querySelectorAll('.casos button')];
const codigo=q('.codigo'),resposta=q('.resposta'),parado=matchMedia('(prefers-reduced-motion: reduce)');
let relogio=[];
function ver(n){
  itens.forEach((li,i)=>li.firstElementChild.setAttribute('aria-pressed',i===n));
  colorir(codigo,codigos[n]);codigo.scrollTo(0,0);
}
function responder(c){
  resposta.classList.toggle('nao',c.para<5);
  resposta.querySelector('b').textContent=c.status;resposta.querySelector('span').textContent=c.fala;
  colorir(resposta.querySelector('pre'),c.json);
}
function rodar(nome,animar){
  relogio.forEach(clearTimeout);relogio=[];
  const c=casos[nome];
  for(const b of botoes)b.setAttribute('aria-pressed',b.dataset.caso===nome);
  const marcar=ate=>itens.forEach((li,i)=>{li.className=i>c.para?'fora':i>ate?'':i===c.para?'parou':'passou'});
  const fim=Math.min(c.para,4);
  if(!animar||parado.matches){marcar(fim);ver(c.mostra);return responder(c)}
  marcar(-1);
  for(let i=0;i<=fim;i++)relogio.push(setTimeout(()=>{marcar(i);ver(i);if(i===fim)responder(c)},i*420));
  if(c.mostra!==fim)relogio.push(setTimeout(()=>ver(c.mostra),fim*420+900));
}
botoes.forEach(b=>b.addEventListener('click',()=>rodar(b.dataset.caso,true)));
itens.forEach((li,i)=>li.firstElementChild.addEventListener('click',()=>{relogio.forEach(clearTimeout);relogio=[];const c=casos[botoes.find(b=>b.getAttribute('aria-pressed')==='true').dataset.caso];rodar(Object.keys(casos).find(k=>casos[k]===c),false);ver(i)}));
for(const p of document.querySelectorAll('[data-codigo]'))colorir(p,p.textContent);
rodar('livre',false);
}
