// Reusable original SVG schematics; no operational maneuver instructions.
(() => {
'use strict';
const $=id=>document.getElementById(id);
const diagram=(title,body)=>'<svg viewBox="0 0 360 200" role="img" aria-label="'+title+'"><title>'+title+'</title>'+body+'</svg>';
const t=(x,y,txt)=>'<text x="'+x+'" y="'+y+'" font-size="13" fill="var(--ink)">'+txt+'</text>';
const hull=(cx,w)=>'<path d="M'+cx+' 24 Q'+(cx+w)+' 76 '+(cx+w-3)+' 145 L'+(cx-w+3)+' 145 Q'+(cx-w)+' 76 '+cx+' 24Z" fill="var(--sea2)" stroke="var(--ink)" stroke-width="2"/>';
const line=(x,y,x2,y2)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>';
function boat(cata){
 return diagram(cata?'Catamaran vu du dessus, étrave vers le haut':'Monocoque vu du dessus, étrave vers le haut',(cata?hull(140,20)+hull(220,20)+'<rect x="150" y="75" width="60" height="51" rx="4" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>':hull(180,40))+
 '<path d="M180 63V130M180 67L204 125H180" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><circle cx="180" cy="86" r="4" fill="var(--ink)"/>'+line(140,45,91,29)+line(220,115,268,129)+t(8,25,'Avant ↑')+t(8,89,'Bâbord')+t(8,106,'(gauche)')+t(271,89,'Tribord')+t(268,106,'(droite)')+t(145,168,'Arrière')+(cata?t(123,188,'Deux coques') :t(132,188,'Une coque')));
}
const assets={
 bases:{name:'Repères du bateau',draw:boat},
 voilure:{name:'Vocabulaire de la voilure',draw:()=>diagram('Profil simplifié du gréement', '<path d="M55 146H305L287 161H77Z" fill="var(--sea2)" stroke="var(--ink)" stroke-width="2"/><path d="M180 20V146M180 112H97" stroke="var(--ink)" stroke-width="3"/><path d="M174 27L102 112H174Z M187 46L288 142H187Z" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>'+t(9,65,'Grand-voile')+line(86,61,131,73)+t(252,53,'Voile avant')+line(282,57,236,96)+t(186,19,'Mât')+t(9,126,'Bôme')+line(53,122,110,112))},
 reglages:{name:'Penons : identifier les deux faces',draw:()=>diagram('Schéma de deux penons, observation et non consigne', '<path d="M60 94Q178 48 303 92" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="M125 74L72 66" stroke="#13955a" stroke-width="4"/><path d="M125 102L72 119" stroke="#d7263d" stroke-width="4"/>'+t(15,40,'Face 1 · penon')+t(15,148,'Face 2 · penon')+t(180,130,'Coupe schématique')+t(180,149,'État à observer'))},
 manoeuvres:{name:'Repères de mouvement',draw:()=>diagram('Orientation avant et arrière lors d’un changement de cap',hull(175,28)+'<path d="M120 59A75 75 0 0 1 238 59" stroke="var(--cb-accent,#0b5f8f)" stroke-width="3" fill="none"/><path d="M232 45l6 14-15-1" fill="var(--cb-accent,#0b5f8f)"/>'+t(11,21,'Changement de cap')+t(224,160,'Mouvement indicatif')+t(118,180,'Avant orienté vers le haut'))},
 mouillage:{name:'Identifier les éléments du mouillage',draw:()=>diagram('Profil bateau, chaîne et ancre, sans dimensionnement','<path d="M0 80H360V180H0Z" fill="var(--sea2)"/><path d="M40 69H160L149 88H55Z" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><path d="M160 75Q180 152 268 159" stroke="var(--ink)" stroke-width="2" fill="none" stroke-dasharray="5 3"/><path d="M268 149v19m-12-9 12 9 12-9" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M0 180L360 170" stroke="var(--mut)" stroke-width="3"/>'+t(20,25,'Bateau')+t(168,114,'Chaîne')+t(280,153,'Ancre')+t(15,164,'Fond')+t(205,25,'Sans échelle'))},
 port:{name:'Repères du ponton',draw:()=>diagram('Bateau et ponton, sans consigne d’amarrage', '<rect x="260" y="18" width="60" height="160" fill="var(--sea2)" stroke="var(--ink)" stroke-width="2"/>'+hull(160,34)+'<rect x="190" y="70" width="12" height="25" rx="6" fill="var(--mut)"/><rect x="190" y="115" width="12" height="25" rx="6" fill="var(--mut)"/>'+t(267,45,'Ponton')+t(8,105,'Coque')+line(60,102,128,102)+t(205,70,'Défenses')+t(13,181,'Schéma de repérage'))},
 noeuds:{name:'Vocabulaire du cordage',draw:()=>diagram('Courant et dormant d’un cordage, aucun nœud représenté','<path d="M30 114Q90 50 150 108T280 110L328 68" stroke="var(--cb-accent,#0b5f8f)" fill="none" stroke-width="8" stroke-linecap="round"/>'+t(12,160,'Dormant')+line(55,145,30,114)+t(266,42,'Courant')+line(304,48,328,68)+t(80,30,'Extrémités et partie du cordage'))},
 cap:{name:'Nord et cap',draw:()=>diagram('Rose cardinale et orientation du cap, pas un compas réel','<circle cx="180" cy="100" r="64" fill="var(--sea2)" stroke="var(--ink)" stroke-width="2"/><path d="M180 36V164M116 100H244" stroke="var(--mut)" stroke-width="1.5"/><path d="M180 100L221 59 213 77 221 59 203 67" stroke="var(--cb-accent,#0b5f8f)" stroke-width="4" fill="none"/>'+t(175,25,'N')+t(254,104,'E')+t(175,186,'S')+t(99,104,'O')+t(239,58,'Cap'))},
 securite:{name:'Équipement : repères visuels',draw:()=>diagram('Silhouette indicative d’un gilet et d’une longe, pas une procédure','<path d="M94 42L133 42 150 67 169 42H208L221 145H174L150 113 128 145H81Z" fill="#e9a23b" stroke="var(--ink)" stroke-width="2"/><path d="M80 108H220" stroke="var(--ink)" stroke-width="4"/><path d="M230 120Q265 166 306 105" fill="none" stroke="var(--cb-accent,#0b5f8f)" stroke-width="5" stroke-dasharray="5 3"/><circle cx="306" cy="105" r="10" stroke="var(--ink)" stroke-width="3" fill="none"/>'+t(12,23,'Gilet')+t(267,78,'Longe')+t(20,184,'Vérifier le matériel réel avec le chef de bord'))}
};
function render(cata){
 for(const [id,a] of Object.entries(assets)){const el=$('cb-illus-'+id);if(el)el.innerHTML=a.draw(cata);}
}
for(const [id,a] of Object.entries(assets)){
 const root=$(id)?.querySelector('.in');if(!root)continue;
 const fig=document.createElement('details');fig.className='card cb-illustration';fig.innerHTML='<summary>Illustration : '+a.name+'</summary><div id="cb-illus-'+id+'"></div><p class="small mut">Schéma pédagogique original, simplifié et non à l’échelle. Relecture nautique requise.</p>';root.append(fig);
}
render(document.documentElement.dataset.boat==='cata');
new MutationObserver(()=>render(document.documentElement.dataset.boat==='cata')).observe(document.documentElement,{attributes:true,attributeFilter:['data-boat']});
window.CBIllustrations={assets,render};
})();
