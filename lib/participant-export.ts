type Person = {last_name:string;first_name:string;birth_date:string;address:string;postal_code:string;city:string;skill:string;school_class?:number|null;season_pass?:number|null;osv_member:number|null;phone:string;admin_note:string};
export type CoursePricing = {
  enabled: boolean;
  withPassCents?: number;
  withoutPassCents?: number;
};

export function participantColumns(levels:string[],people:Person[]):[string,string][]{
  const skills=[...new Set([...levels,...people.map(p=>p.skill)])].filter(level=>level?.trim() && level.trim()!=='-');
  const skillColumns:[string,string][]=skills.length
    ? skills.map(level=>['skill:'+level,level.replace(/^level\s+/i,'')])
    : [['skills','Könnensstufen']];
  return [['number','Nr.'],['name','Nachname Vorname'],['birth_date','Geburtsdatum'],['address','Adresse'],...skillColumns,
    ['osv_member','ÖSV-Mitglied'],
    ['season_pass','Saisonkarte'],
    ['school_class','Volksschulklasse'],
    ['phone','Telefonnummer'],
    ['paid','Bezahlt'],
    ['admin_note','Bemerkung'],
  ];
}
export function participantRows(columns:[string,string][],people:Person[],pricing?:CoursePricing):unknown[][]{
  return [columns.map(c=>c[1]),...people.map((p,index)=>columns.map(([key])=>{
    if(key==='number')return index+1;
    if(key==='name')return [p.last_name,p.first_name].filter(Boolean).join(' ');
    if(key==='birth_date')return p.birth_date?p.birth_date.split('-').reverse().join('.'):'';
    if(key==='address')return [p.address,[p.postal_code,p.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    if(key.startsWith('skill:'))return p.skill===key.slice(6)?'X':'';
    if(key==='osv_member')return p.osv_member==null?'':p.osv_member?'Ja':'Nein';
    if(key==='school_class')return p.school_class==null?'':p.school_class+'. Klasse';
    if(key==='season_pass')return p.season_pass==null?'':p.season_pass?'Ja':'Nein';
    if(key==='phone')return p.phone;
    if(key==='paid'){
      if(!pricing?.enabled || p.season_pass==null) return '';
      const cents=p.season_pass ? pricing.withPassCents : pricing.withoutPassCents;
      return cents==null ? '' : cents/100;
    }
    if(key==='admin_note')return p.admin_note||'';
    return '';
  }))];
}
