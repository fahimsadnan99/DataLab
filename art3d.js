/* the drawn scenes, baked as 3D pictures: one for day, one for night */
{const f=ART;ART=n=>{const s=String(n).padStart(2,'0');return `<span class="art a3" aria-hidden="true"><img class="ad" src="img/s${s}.webp?v=19" width="1120" height="759" alt="" loading="lazy" decoding="async"><img class="an" src="img/s${s}n.webp?v=19" width="1120" height="759" alt="" loading="lazy" decoding="async"></span>`};Object.assign(ART,f)}
/* one picture for every lesson, about what that lesson teaches (d3/ic.*.cjs) */
const LART=(n,i)=>{const s=String(n).padStart(2,'0')+'-'+(i+1);return `<span class="art a3" aria-hidden="true"><img class="ad" src="img/l${s}.webp?v=19" width="900" height="610" alt="" loading="lazy" decoding="async"><img class="an" src="img/l${s}n.webp?v=19" width="900" height="610" alt="" loading="lazy" decoding="async"></span>`};
const LP=l=>LART(l.n,Math.max(0,INDEX[l.n-1].L.findIndex(x=>x.k===l.k||x.ps.some(q=>q.k===l.k))));
