// All calls to the Express API live here.
const j=(u,o)=>fetch('/api'+u,o&&{method:o.m,headers:{'Content-Type':'application/json'},body:JSON.stringify(o.b)}).then(r=>r.json());
export const api={
  teams:()=>j('/teams'),
  team:id=>j('/teams/'+id),
  flag:(eventId,reason)=>j('/disputes',{m:'POST',b:{eventId,reason}}),
  resolve:(id,remove)=>j(`/disputes/${id}/resolve`,{m:'POST',b:{remove}}),
  feedback:(id,ratings)=>j(`/teams/${id}/feedback`,{m:'POST',b:{ratings}}),
  review:(id,b)=>j(`/teams/${id}/review`,{m:'PUT',b}),
};
