"use client";

import { useEffect, useRef, useState } from "react";
import {DatabaseAdmin, RealLogin, RealSignup} from "@/components/database-ui";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Download, Eye, FileSpreadsheet, Handshake, Image as ImageIcon, ListFilter, LockKeyhole, Mail, MapPin, Menu, MoreHorizontal, Plus, Search, Settings, Snowflake, TicketCheck, UserCheck, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import {Dialog,DialogContent,DialogHeader,DialogTitle} from "@/components/ui/dialog";
import {SponsorCard} from "@/components/sponsor-card";
import { LogoIntro } from "@/components/logo-intro";
import detailStyles from "@/components/event-detail.module.css";

type View = "events" | "sponsors" | "about" | "detail" | "signup" | "success" | "login" | "admin";

type EventStatus = "Anmeldung offen" | "Anmeldung startet bald" | "Warteliste" | "Ausgebucht" | "Anmeldung geschlossen";
export type EventItem = { id:number; title:string;detailHeading?:string; date:string; dateLong:string; place:string; status:EventStatus; spots?:number;onlyWaitlist?:boolean;manualWaitlist?:boolean;waitlist?:boolean;starts?:string;ends?:string;eventStartDate?:string;eventEndDate?:string;imageUrl?:string;showSpots?:boolean; imagePosition:string; description:string; info:string[]; registrationInfo:string; osvMemberEnabled?:boolean; schoolClassEnabled?:boolean; seasonPassEnabled?:boolean; skillLevelsEnabled?:boolean; skillLevels:string[] };
export type Sponsor = {id:string;name:string;logoUrl:string};
export type BoardMember = {id:string;name:string;role:string;photoUrl:string;qualifications?:string[]};


export type PublicPlatform = {events:EventItem[];sponsors:Sponsor[];board:BoardMember[];legal:{privacy:string;imprint:string};contact:{email:string;street:string;postalCode:string;city:string;region:string}};
function PublicRegistrationStatus({status}:{status:EventStatus}){const open=status==="Anmeldung offen"||status==="Warteliste";return <span className={open?"status open":"status closed"}>{open?"Anmeldung geöffnet":"Anmeldung noch nicht geöffnet"}</span>}
function shortDateParts(value:string){const clean=value.trim().toUpperCase(),match=clean.match(/^(.*?)([A-ZÄÖÜ]{3})$/),months:Record<string,string>={JÄN:'Jänner',FEB:'Februar',MÄR:'März',APR:'April',MAI:'Mai',JUN:'Juni',JUL:'Juli',AUG:'August',SEP:'September',OKT:'Oktober',NOV:'November',DEZ:'Dezember'};if(!match)return{days:clean.replace(/\./g,''),month:""};return{days:match[1].replace(/\./g,'').replace(/[–—-]+/g,' - ').replace(/\s+/g,' ').trim(),month:months[match[2]]||match[2]}}
function Brand({compact=false}:{compact?:boolean}){return <div className={compact?"brand compact":"brand"}><img className="brand-logo" src="/schiteam-logo.png" alt="Schiteam Union Julbach"/></div>}

export default function Home({initialData,initialEventId}:{initialData?:PublicPlatform;initialEventId?:number}){
 const [legal,setLegal]=useState(initialData?.legal||{privacy:"",imprint:""}),[contact,setContact]=useState(initialData?.contact||{email:"schiteam.julbach@gmail.com",street:"",postalCode:"4162",city:"Julbach",region:"Oberösterreich"}),[legalOpen,setLegalOpen]=useState<"privacy"|"imprint"|null>(null);
 const [events,setEvents]=useState<EventItem[]>(initialData?.events||[]),[sponsors,setSponsors]=useState<Sponsor[]>(initialData?.sponsors||[]),[board,setBoard]=useState<BoardMember[]>(initialData?.board||[]),[loadError,setLoadError]=useState(""),[loading,setLoading]=useState(!initialData);
 async function loadEvents(){try{const response=await fetch("/api/platform",{cache:"no-store"});const data=await response.json() as {events:EventItem[];sponsors:Sponsor[];board:BoardMember[];legal:{privacy:string;imprint:string};contact:{email:string;street:string;postalCode:string;city:string;region:string};error?:string};if(!response.ok)throw new Error(data.error);setEvents(data.events);setSponsors(data.sponsors||[]);setBoard(data.board||[]);setLegal(data.legal);setContact(data.contact||{email:"schiteam.julbach@gmail.com",street:"",postalCode:"4162",city:"Julbach",region:"Oberösterreich"});setLoadError("");}catch(e){setLoadError((e as Error).message)}finally{setLoading(false)}}
 useEffect(()=>{const initial=setTimeout(()=>void loadEvents(),0);const timer=setInterval(()=>void loadEvents(),30000);return()=>{clearTimeout(initial);clearInterval(timer)}},[]);
 useEffect(()=>{const next=events.flatMap(event=>[event.starts,event.ends]).filter(Boolean).map(value=>Date.parse(value!)-Date.now()).filter(delay=>delay>0);if(!next.length)return;const timer=setTimeout(()=>void loadEvents(),Math.min(...next,2147483000)+50);return()=>clearTimeout(timer)},[events]);
 const[view,setView]=useState<View>(initialEventId?"detail":"events"),[selectedState,setSelected]=useState<EventItem|null>(initialData?.events.find(event=>event.id===initialEventId)||null),[mobileNav,setMobileNav]=useState(false);
 const selected=(view==="detail"||view==="signup")?(events.find(event=>event.id===selectedState?.id)||selectedState):selectedState;
 useEffect(()=>{const context=typeof document!=="undefined"?(document as Document & {modelContext?:{registerTool:(tool:unknown,options:unknown)=>unknown}}).modelContext:undefined;if(!context?.registerTool)return;const lifecycle=new AbortController();void Promise.resolve(context.registerTool({name:"start_event_registration",title:"Veranstaltungsanmeldung starten",description:"Öffnet das Anmeldeformular für eine Veranstaltung des Schiteam Julbach.",inputSchema:{type:"object",properties:{eventId:{type:"number"}},required:["eventId"],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute(input:unknown){const id=Number((input as {eventId?:number})?.eventId),event=events.find(x=>x.id===id);if(!event||!["Anmeldung offen","Warteliste"].includes(event.status))throw new Error("Anmeldung nicht verfügbar");setSelected(event);setView("signup");return{eventId:id,title:event.title,state:"registration_opened"}}},{signal:lifecycle.signal})).catch(()=>undefined);return()=>lifecycle.abort()},[events]);
 const go=(next:View)=>{if(initialEventId&&next==="events"){window.location.assign("/");return;}setView(next);setMobileNav(false);window.scrollTo({top:0,behavior:"smooth"})};const showEvent=(event:EventItem)=>{setSelected(event);go("detail")};
 if(view==="admin")return <DatabaseAdmin exit={()=>{void loadEvents();go("events")}}/>;
 if(view==="login")return <RealLogin onLogin={()=>go("admin")} onBack={()=>go("events")}/>;
 return <div className="site-shell"><LogoIntro ready={!loading}/><header className="public-header"><button className="brand-button" onClick={()=>go("events")}><Brand/></button><nav className={mobileNav?"public-nav open":"public-nav"}><button className={view==="events"?"active":""} onClick={()=>go("events")}>Veranstaltungen</button><button className={view==="sponsors"?"active":""} onClick={()=>go("sponsors")}>Sponsoren</button><button className={view==="about"?"active":""} onClick={()=>go("about")}>Über uns</button><a href="#kontakt">Kontakt</a></nav><div className="header-season"><span>Saison</span><button>2026/27 <ChevronDown size={16}/></button></div><button className="mobile-menu" onClick={()=>setMobileNav(!mobileNav)} aria-label={mobileNav?"Menü schließen":"Menü öffnen"}>{mobileNav?<X/>:<Menu/>}</button></header>
 {view==="events"&&<>{loadError?<div className="form-page" role="alert">{loadError}<Button onClick={loadEvents}>Erneut versuchen</Button></div>:events.length?<EventsOverview events={events} sponsors={sponsors} onSelect={showEvent}/>:<main className="form-page">{loading?"Veranstaltungen werden geladen …":"Derzeit sind keine Veranstaltungen veröffentlicht."}</main>}</>} {view==="sponsors"&&(loadError?<main className="form-page" role="alert">{loadError}<Button onClick={loadEvents}>Erneut versuchen</Button></main>:<SponsorsPage sponsors={sponsors}/>)} {view==="about"&&(loadError?<main className="form-page" role="alert">{loadError}<Button onClick={loadEvents}>Erneut versuchen</Button></main>:<AboutPage board={board}/>)} {view==="detail"&&selected&&<EventDetail event={selected} back={()=>go("events")} signup={()=>go("signup")}/>} {view==="signup"&&selected&&<RealSignup event={selected} back={()=>go("detail")} submit={status=>{setSelected({...selected,status:status==="waitlist"?"Warteliste":"Anmeldung offen"});void loadEvents();go("success")}}/>} {view==="success"&&selected&&<Success event={selected} done={()=>go("events")}/>}
 <footer id="kontakt" className="public-footer"><div><Brand compact/><p>Snow. Fun. Friends.<br/>Nachwuchs. Action. Teamspirit.</p></div><div><strong>Schiteam Julbach</strong><a href={`mailto:${contact.email}`}>{contact.email}</a><span>{[contact.street,`${contact.postalCode} ${contact.city}`.trim(),contact.region].filter(Boolean).join(" · ")}</span></div><div><strong>Information</strong><button onClick={()=>setLegalOpen("privacy")}>Datenschutz</button><button onClick={()=>setLegalOpen("imprint")}>Impressum</button><button onClick={()=>go("login")}><LockKeyhole size={14}/> Admin Login</button></div><small>© 2026 Schiteam Julbach</small></footer><Dialog open={legalOpen!==null} onOpenChange={open=>{if(!open)setLegalOpen(null)}}><DialogContent className="legal-dialog" aria-describedby={undefined}><DialogHeader><DialogTitle>{legalOpen==="privacy"?"Datenschutz":"Impressum"}</DialogTitle></DialogHeader><div className="legal-copy">{loadError?"Die Informationen konnten nicht geladen werden. Bitte versuche es erneut.":legalOpen&&legal[legalOpen].trim()?legal[legalOpen]:"Die Informationen werden derzeit ergänzt."}</div></DialogContent></Dialog></div>;
}

function EventsOverview({onSelect,events,sponsors}:{onSelect:(e:EventItem)=>void;events:EventItem[];sponsors:Sponsor[]}){
 return <main>
  <section className="intro">
   <div>
    <span className="eyebrow"><Snowflake size={16}/> SAISON 2026/27</span>
    <h1>Gemeinsam<br/><em>auf die Piste.</em></h1>
    <p>Skikurse, Trainings und gemeinsame Ausfahrten – entdecke unsere Veranstaltungen und sichere dir deinen Platz.</p>
    <a className="intro-events-button" href="#veranstaltungen">Veranstaltungen ansehen <ArrowRight size={18}/></a>
   </div>
  </section>
  <section className="events-section" id="veranstaltungen">
   <div className="section-heading"><div><span className="eyebrow">VERANSTALTUNGEN</span><h2>Das steht als Nächstes an</h2></div><p>Alle Termine der Saison 2026/27 auf einen Blick.</p></div>
   <div className="event-grid">{events.map(event=>{const date=shortDateParts(event.date);return <article className="event-card" key={event.id}>
    <a className="event-image" href={`/veranstaltungen/${event.id}`} aria-label={event.title}><img src={event.imageUrl||"/schiteam-momente.jpeg"} alt="Schiteam Julbach im Schnee" style={{objectPosition:event.imagePosition}}/><span className="date-tile">{date.days}<small>{date.month}</small></span></a>
    <div className="event-card-body">
     <div className="event-card-main"><div className="card-topline"><PublicRegistrationStatus status={event.status}/>{event.showSpots!==false&&event.spots!==undefined&&<span className="spots"><Users size={15}/>{event.spots} Plätze frei</span>}</div><h3>{event.title}</h3></div>
     <div className="event-card-facts"><p className="event-full-date"><CalendarDays size={16}/>{event.dateLong}</p><p className="event-location"><MapPin size={16}/>{event.place}</p></div>
     <a className="text-link" style={{textDecoration:"none"}} href={`/veranstaltungen/${event.id}`} aria-label={`${event.title} ansehen`}>Termin ansehen <ArrowRight size={17}/></a>
    </div>
   </article>})}</div>
  </section>
  <SponsorsSection sponsors={sponsors}/>
  <section id="verein" className="club-strip"><div><span className="eyebrow light">SCHITEAM JULBACH</span><h2>Ehrenamtlich.<br/>Sportlich. Miteinander.</h2></div><p>Wir bringen Kinder, Jugendliche und Erwachsene mit Begeisterung in den Schnee – und schaffen Erlebnisse, die verbinden.</p></section>
 </main>
}

function SponsorsSection({sponsors}:{sponsors:Sponsor[]}){return <section className="sponsors-section" aria-labelledby="sponsors-home-title"><div className="sponsors-heading"><span className="eyebrow"><Handshake size={17}/> GEMEINSAM STARK</span><h2 id="sponsors-home-title">Unsere Sponsoren</h2><p>Danke an unsere Partner, die den Sport und die Gemeinschaft im Schiteam Julbach möglich machen.</p></div>{sponsors.length?<div className="sponsor-grid">{sponsors.map(sponsor=><SponsorCard key={sponsor.id} sponsor={sponsor}/>)}</div>:<div className="sponsor-empty"><Handshake/><strong>Unsere Partner werden hier vorgestellt.</strong><span>Die Sponsorenlogos können jederzeit im Adminbereich ergänzt werden.</span></div>}</section>}
function SponsorsPage({sponsors}:{sponsors:Sponsor[]}){return <main className="sponsors-page"><section className="sponsors-hero"><span className="eyebrow light"><Handshake size={17}/> PARTNERSCHAFT</span><h1>Gemeinsam<br/><em>mehr bewegen.</em></h1><p>Unsere Sponsoren unterstützen den Nachwuchs, den Wintersport und das Vereinsleben in Julbach.</p></section><SponsorsSection sponsors={sponsors}/></main>}

function BoardCard({member}:{member:BoardMember}){
 const copyRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const copy=copyRef.current;
  if(!copy)return;
  const mobile=window.matchMedia("(max-width:760px)");
  const fit=()=>{
   copy.querySelectorAll<HTMLElement>(":scope > strong, :scope > span, .board-qualifications li").forEach(entry=>{
    entry.style.removeProperty("font-size");
    if(!mobile.matches)return;
    const size=parseFloat(getComputedStyle(entry).fontSize);
    if(entry.clientWidth>0&&entry.scrollWidth>entry.clientWidth){
     entry.style.fontSize=`${size*entry.clientWidth/entry.scrollWidth}px`;
    }
   });
  };
  const observer=new ResizeObserver(fit);
  observer.observe(copy);
  mobile.addEventListener("change",fit);
  let active=true;
  void document.fonts.ready.then(()=>{if(active)fit()});
  fit();
  return ()=>{active=false;observer.disconnect();mobile.removeEventListener("change",fit)};
 },[member.name,member.role,member.qualifications]);
 return <article className="board-card">{member.photoUrl?<img src={member.photoUrl} alt={member.name}/>:<div className="board-photo-placeholder"><Users/><span>Foto</span></div>}<div className="board-card-copy" ref={copyRef}><strong>{member.name}</strong><span>{member.role}</span>{member.qualifications?.length?<ul className="board-qualifications" aria-label="Ausbildungen">{member.qualifications.map((qualification,index)=><li key={`${index}-${qualification}`}>{qualification}</li>)}</ul>:null}</div></article>}
const boardRoleOrder=["obmann","obmann stv","kassier","schriftführer","schriftführer stv","zeugwart","organisation"];
function boardRoleRank(role:string){const rank=boardRoleOrder.indexOf(role.trim().toLocaleLowerCase('de-AT').replaceAll('.','').replace(/\s+/g,' '));return rank<0?boardRoleOrder.length:rank;}
function AboutPage({board}:{board:BoardMember[]}){const orderedBoard=[...board].sort((left,right)=>boardRoleRank(left.role)-boardRoleRank(right.role));return <main className="about-page"><section className="sponsors-hero about-hero"><span className="eyebrow light"><Users size={17}/> GEMEINSAM FÜR DEN VEREIN</span><h1>Unser Vorstand.<br/><em>Ein starkes Team.</em></h1><p>Die Menschen hinter dem Schiteam Julbach – mit viel Engagement für den Sport, den Nachwuchs und unsere Gemeinschaft.</p></section><section className="board-section" aria-labelledby="board-title"><div className="sponsors-heading"><span className="eyebrow"><Users size={17}/> SCHITEAM JULBACH</span><h2 id="board-title">Unser Vorstand</h2><p>Das Team, das unseren Verein organisiert und mit Leidenschaft weiterentwickelt.</p></div>{board.length?<div className="board-grid">{orderedBoard.map(member=><BoardCard key={member.id} member={member}/>)}</div>:<div className="sponsor-empty"><Users/><strong>Unser Vorstand wird hier vorgestellt.</strong><span>Die Mitglieder können jederzeit im Adminbereich ergänzt werden.</span></div>}</section></main>}

function EventDetail({event,back,signup}:{event:EventItem;back:()=>void;signup:()=>void}){
 const disabled=["Ausgebucht","Anmeldung geschlossen","Anmeldung startet bald"].includes(event.status);
 return <main className={detailStyles.page}>
  <button className={detailStyles.backLink} onClick={back}><ArrowLeft size={18}/> Alle Veranstaltungen</button>
  <section className={detailStyles.hero} aria-labelledby="event-detail-title">
   <div className={detailStyles.heroCopy}>
    <PublicRegistrationStatus status={event.status}/>
    <h1 id="event-detail-title">{event.title}</h1>
    <p>{event.description}</p>
    <div className={detailStyles.keyFacts}>
     <span><CalendarDays aria-hidden="true"/><small>Termin</small><strong>{event.dateLong}</strong></span>
     <span><MapPin aria-hidden="true"/><small>Treffpunkt</small><strong>{event.place}</strong></span>
    </div>
   </div>
   <figure className={detailStyles.heroImage}>
    <img src={event.imageUrl||"/schiteam-momente.jpeg"} alt={`Schiteam Julbach bei ${event.title}`} style={{objectPosition:event.imagePosition}}/>
    <span aria-hidden="true">26/27</span>
   </figure>
  </section>
  <section className={detailStyles.information} aria-labelledby="event-information-title">
   <div className={detailStyles.informationIntro}>
    <span>Veranstaltungsinfo</span>
    <h2 id="event-information-title">{event.detailHeading||"Gemeinsam besser Ski fahren."}</h2>
    <p>{event.description}</p>
   </div>
   <aside className={detailStyles.registrationCard}>
    <span>Anmeldung</span>
    <h2>{disabled?"Anmeldung derzeit geschlossen":"Deinen Platz sichern."}</h2>
    <p>{disabled?"Die Anmeldung ist derzeit nicht möglich.":event.showSpots===false||!event.spots?"Die Anmeldung ist jetzt möglich.":`Noch ${event.spots} Plätze verfügbar.`}</p>
    <Button className={detailStyles.registrationAction} disabled={disabled} onClick={signup}>{disabled?"Noch nicht verfügbar":"Jetzt anmelden"}<ArrowRight aria-hidden="true"/></Button>
    <small><Clock3 aria-hidden="true"/> Die Anmeldung dauert etwa 2 Minuten.</small>
   </aside>
   <h3 className={detailStyles.srOnly}>Wichtige Informationen</h3>
   <ul className={detailStyles.infoList}>{event.info.map(item=><li key={item}><Check aria-hidden="true"/>{item}</li>)}</ul>
  </section>
 </main>
}

function Success({event,done}:{event:EventItem;done:()=>void}){const waiting=event.status==="Warteliste";return <main className="success-page"><div className={waiting?"success-icon waiting":"success-icon"}>{waiting?<Clock3/>:<Check/>}</div><span className="eyebrow">{waiting?"WARTELISTE":"ERFOLGREICH ANGEMELDET"}</span><h1>{waiting?"Du stehst auf der Warteliste.":"Schön, dass du dabei bist!"}</h1><p>{waiting?`Wir haben deine Anmeldung für ${event.title} aufgenommen. Dein Platz auf der Warteliste ist gespeichert.`:`Deine Anmeldung für ${event.title} wurde erfolgreich aufgenommen.`}</p><p>Weitere Informationen zu deiner Teilnahme erhältst du per E-Mail. Bitte prüfe daher regelmäßig dein Postfach und auch deinen Spam-Ordner.</p><div className="confirmation-card"><div><CalendarDays/><span><small>Termin</small>{event.dateLong}</span></div><div><MapPin/><span><small>Ort</small>{event.place}</span></div><div><Mail/><span><small>Bestätigung</small>Anmeldung dauerhaft gespeichert</span></div></div><Button onClick={done}>Zur Veranstaltungsübersicht</Button></main>}
