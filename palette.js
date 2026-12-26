const presets=[
 ['Кашемир','#c4b5a3','matte','#deb991','oak','#fff4e5','stone'],
 ['Лунный свет','#dadce1','gloss','#969da9','metal','#f2f4ff','stone'],
 ['Титан','#505862','metal','#bab6b0','matte','#686975','stone'],
 ['Ночной синий','#344463','gloss','#ad8d72','oak','#efddcd','stone'],
 ['Жемчуг','#ede6dc','gloss','#efe6de','gloss','#dfd1bd','matte']
]
export function editor(root,paint){
 const data=presets.slice(0,2).map(p=>p.slice(1))
 let slot=0
 const valid=a=>Array.isArray(a)&&a.length===6&&a.every((x,i)=>i%2?['matte','gloss','metal','oak','stone'].includes(x):/^#[a-f0-9]{6}$/i.test(x))
 try{const saved=JSON.parse(localStorage.getItem('dom23-materials'))
 if(saved?.length===2&&saved.every(valid))data.splice(0,2,...saved)}catch{}
 const q=new URLSearchParams(location.search)
 if(q.has('finish')){
 const a=q.get('finish').split('.').map((x,i)=>i%2?x:'#'+x)
 if(valid(a))data[0]=a
 }
 root.innerHTML=`<style>.swatches{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.swatches button{display:flex;align-items:center;font-size:13px;padding:8px;gap:6px;border:1px solid #9995}.swatches i{width:15px;height:15px;border-radius:50%}.surface{display:grid;grid-template-columns:1fr 54px 106px;align-items:center;font-size:14px;gap:5px;margin:8px 0}.surface input{width:100%;height:34px;border:0;padding:0;cursor:pointer;background:none}.surface select{padding:8px 4px;font-size:14px;border:0;border-radius:8px;background:#eeeae4;color:#292b30}</style><div class="swatches">${presets.map(([n,c])=>`<button><i style="background:${c}"></i>${n}</button>`).join('')}</div>`+
 ['Низ и холодильник','Верх и пенал','Камень и фартук'].map(n=>`<div class="surface">${n}<input aria-label="Цвет · ${n}" type=color><select aria-label="Фактура · ${n}"><option value=matte>Матовый</option><option value=gloss>Глянец</option><option value=metal>Металл</option><option value=oak>Дуб</option><option value=stone>Камень</option></select></div>`).join('')
 const fields=[...root.querySelectorAll('input,select')]
 function sync(){fields.forEach((f,i)=>f.value=data[slot][i])}
 function change(){
 const url=new URL(location.href);if(url.searchParams.has('finish')){url.searchParams.set('finish',data[slot].join('.').replaceAll('#',''));history.replaceState(null,'',url)}
 try{localStorage.setItem('dom23-materials',JSON.stringify(data))}catch{}
 paint(data[slot])
 }
 fields.forEach((f,i)=>f.oninput=()=>{data[slot][i]=f.value;change()})
 root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{data[slot]=presets[i].slice(1);sync();change()})
 sync()
 return {get value(){return data[slot]},choose(i){slot=i;sync()},query(){return data[slot].join('.').replaceAll('#','')}}
}
