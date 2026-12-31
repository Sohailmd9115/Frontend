import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown, Menu, X, Mic, Check, Users, FileText, Calendar, Activity, BarChart3, Briefcase, ChevronRight } from 'lucide-react';
import DemoBookingModal from './components/DemoBookingModal';
import './story-home.css';

const people = [
  { name: 'Alex Morgan', role: 'Product Designer', initials: 'AM', color: '#a78bfa' },
  { name: 'Jordan Lee', role: 'Software Engineer', initials: 'JL', color: '#60a5fa' },
  { name: 'Sam Taylor', role: 'Product Manager', initials: 'ST', color: '#f0abfc' },
  { name: 'Riley Chen', role: 'Data Analyst', initials: 'RC', color: '#5eead4' },
];
const workflow = [ ['01','Create a job','Define the role and what you are looking for.',Briefcase], ['02','Invite candidates','Send individual or bulk interview invitations.',Users], ['03','Conduct interviews','Let HireIQ guide a structured AI interview.',Mic], ['04','Evaluate responses','Turn interview responses into structured information.',BarChart3], ['05','Review and decide','Review the evidence and make the final hiring decision.',Check] ];

function Person({ person, className = '' }) {
 return <div className={`hs-person ${className}`}><span className="hs-avatar" style={{'--avatar':person.color}}>{person.initials}</span><span><strong>{person.name}</strong><small>{person.role}</small></span><span className="hs-person-dot" /></div>;
}
function Label({ number, children }) { return <p className="hs-label"><span>{number}</span>{children}</p>; }
function Chaos() {
 return <div className="hs-chaos" aria-label="Illustration of scattered recruitment information"><div className="hs-grid"/><span className="hs-float-icon hs-fi1"><FileText/></span><span className="hs-float-icon hs-fi2"><Calendar/></span><span className="hs-float-icon hs-fi3"><Activity/></span>{people.map((p,i)=><Person key={p.name} person={p} className={`hs-p${i}`}/>)}<span className="hs-chaos-caption">Applications. Calendars. Endless screening.</span></div>;
}
function Network() {
 return <div className="hs-network" aria-label="Illustration of connected candidates"><div className="hs-grid"/><svg viewBox="0 0 560 430" aria-hidden="true" preserveAspectRatio="none"><path d="M280 215 Q120 130 80 80 M280 215 Q430 120 480 80 M280 215 Q120 320 80 350 M280 215 Q440 320 480 350" fill="none" stroke="#8176ff" strokeWidth="1" strokeDasharray="4 8"/><circle cx="280" cy="215" r="110" fill="none" stroke="#7165ee" opacity=".3"/><circle cx="280" cy="215" r="145" fill="none" stroke="#7165ee" opacity=".15"/></svg><div className="hs-core"><div className="hs-core-inner"><span>H</span><small>IQ</small></div></div>{people.map((p,i)=><Person key={p.name} person={p} className={`hs-n${i}`}/>)}<span className="hs-visual-caption">One connected recruitment ecosystem.</span></div>;
}
const questions=['Tell me about yourself and your experience.','What skills would you bring to this role?','How would you approach a challenge in this position?'];
function Interview() {
 const [step,setStep]=useState(0);
 return <div className="hs-window hs-interview"><div className="hs-window-top"><span><i/> HireIQ / Interview session</span><span className="hs-live"><i/> Session in progress</span></div><div className="hs-interview-body"><div className="hs-ai-avatar"><span>H</span></div><div className="hs-wave" aria-hidden="true">{Array.from({length:25},(_,i)=><i key={i} style={{'--h':`${8+Math.abs(Math.sin(i*.9))*28}px`,'--delay':`${i*-.08}s`}}/>)}</div><p className="hs-ai-label">HIREIQ AI INTERVIEWER</p><h3>{questions[step]}</h3><p>Take your time. We’re listening.</p><div className="hs-interview-controls"><button type="button" onClick={()=>setStep((step+1)%questions.length)}><Mic size={17}/> Next sample question <ArrowRight size={15}/></button><span>0{step+1} / 03</span></div></div><div className="hs-window-bottom">Illustrative interview experience — no real candidate data.</div></div>;
}
function Insights() {
 return <div className="hs-window hs-report"><div className="hs-window-top"><span><i/> Candidate / Interview overview</span><span>Illustrative report</span></div><div className="hs-report-head"><span className="hs-avatar" style={{'--avatar':'#a78bfa'}}>AM</span><div><h3>Alex Morgan</h3><p>Product Designer · Interview completed</p></div><span className="hs-status"><Check size={13}/> Completed</span></div><div className="hs-report-content"><div><span className="hs-mini-label">Interview summary</span><p>Candidate discussed previous design experience, collaboration, and problem-solving approaches.</p><div className="hs-report-lines"><span/><span/><span/></div></div><div><span className="hs-mini-label">Topics discussed</span>{['Design experience','Collaboration','Problem solving'].map((t,i)=><div className="hs-topic" key={t}><span>{t}</span><span><i style={{width:`${82-i*12}%`}}/></span></div>)}</div></div><div className="hs-window-bottom">Illustrative information. Recruiter review is required.</div></div>;
}
function Dashboard() {
  const statuses = ['In progress', 'Completed', 'Under review'];
  const navigation = ['Overview', 'Candidates', 'Interviews', 'Reports'];

  return (
    <div className="hs-window hs-dashboard">
      <div className="hs-window-top">
        <span><i /> HireIQ / Recruitment dashboard</span>
        <span className="hs-live"><i /> Monitoring</span>
      </div>

      <div className="hs-dash-body">
        <aside>
          <strong>HIREIQ</strong>
          {navigation.map((item, index) => (
            <span key={item} className={index === 2 ? 'active' : ''}>
              {item}
            </span>
          ))}
        </aside>

        <div>
          <h3>Interview sessions</h3>
          <p>Manage and review candidate interviews.</p>
          {people.slice(0, 3).map((person, index) => (
            <div className="hs-dash-row" key={person.name}>
              <span className="hs-avatar" style={{ '--avatar': person.color }}>
                {person.initials}
              </span>
              <span>{person.name}<small>{person.role}</small></span>
              <span className="hs-dash-status">{statuses[index]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="hs-window-bottom">
        Illustrative dashboard — not live platform data.
      </div>
    </div>
  );
}

export default function HomePage(){
 const [demoOpen,setDemoOpen]=useState(false),[menu,setMenu]=useState(false),[active,setActive]=useState(0);
 const homeRef=useRef(null);
 useEffect(()=>{
  const home=homeRef.current;
  if(!home || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  const scenes=Array.from(home.querySelectorAll('.hs-network, .hs-chaos, .hs-window'));
  const move=(event)=>{const scene=event.currentTarget; const rect=scene.getBoundingClientRect(); const x=(event.clientX-rect.left)/rect.width-.5; const y=(event.clientY-rect.top)/rect.height-.5; scene.style.setProperty('--tilt-x',`${-y*14}deg`); scene.style.setProperty('--tilt-y',`${x*18}deg`);};
  const reset=(event)=>{event.currentTarget.style.setProperty('--tilt-x','0deg');event.currentTarget.style.setProperty('--tilt-y','0deg');};
  scenes.forEach(scene=>{scene.addEventListener('pointermove',move);scene.addEventListener('pointerleave',reset);});
  return ()=>scenes.forEach(scene=>{scene.removeEventListener('pointermove',move);scene.removeEventListener('pointerleave',reset);});
 },[]);
 useEffect(()=>{const nodes=document.querySelectorAll('.hs-reveal'); if(!('IntersectionObserver' in window)){nodes.forEach(n=>n.classList.add('hs-visible'));return;}const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('hs-visible');observer.unobserve(e.target);}}),{threshold:.14});nodes.forEach(n=>observer.observe(n));return()=>observer.disconnect();},[]);
 return <div className="hs-home" ref={homeRef}><a className="hs-skip" href="#main">Skip to content</a><header className="hs-header"><Link to="/" className="hs-logo" aria-label="HireIQ home"><img src="/hireiq-logo-inverted.svg" alt="HireIQ"/></Link><nav aria-label="Main navigation" className={menu?'hs-nav open':'hs-nav'}><a href="#problem" onClick={()=>setMenu(false)}>The story</a><a href="#interview" onClick={()=>setMenu(false)}>AI interviews</a><a href="#control" onClick={()=>setMenu(false)}>For recruiters</a><Link to="/login" onClick={()=>setMenu(false)}>Sign in</Link><button onClick={()=>{setMenu(false);setDemoOpen(true);}}>Book a demo <ArrowRight size={16}/></button></nav><button className="hs-menu" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></header>
 <main id="main"><section className="hs-hero"><div className="hs-hero-glow"/><div className="hs-wrap hs-hero-content"><p className="hs-label hs-hero-label"><span>THE INTELLIGENCE BEHIND HIRING</span></p><h1>Great talent deserves<br/>to be <em>heard.</em></h1><p>Behind every resume is a person. Behind every great hire is a better conversation.</p><div className="hs-actions"><button className="hs-primary" onClick={()=>setDemoOpen(true)}>Book a demo <ArrowRight size={19}/></button><a href="#problem" className="hs-secondary">Explore the story <ArrowDown size={17}/></a></div><div className="hs-hero-visual"><Network/></div><p className="hs-hero-note">AI-powered interviews. Human-led decisions.</p></div></section>
 <section id="problem" className="hs-section hs-problem"><div className="hs-wrap hs-split hs-reveal"><div><Label number="01">THE PROBLEM</Label><h2>Great talent gets<br/>lost in the <em>process.</em></h2><p>Hundreds of applications. Endless screening calls. Too many tabs and too little time.</p><p>Behind every resume is someone waiting for a real opportunity to be heard.</p></div><Chaos/></div></section>
 <section id="solution" className="hs-section hs-solution"><div className="hs-wrap hs-split hs-reveal"><div><Label number="02">MEET HIREIQ</Label><h2>What if every candidate had a chance to be <em>heard?</em></h2><p>HireIQ brings interviews, candidate information, and recruitment workflows together in one intelligent platform.</p><a className="hs-text-link" href="#interview">See how it works <ArrowRight size={18}/></a></div><Network/></div></section>
 <section id="interview" className="hs-section hs-interview-section"><div className="hs-wrap hs-reveal"><Label number="03">THE CONVERSATION</Label><h2>Every interview.<br/><em>Meaningful.</em></h2><p>Give candidates a consistent interview experience and give recruiters more time to focus on the decisions that matter.</p><Interview/></div></section>
 <section id="insights" className="hs-section hs-insights"><div className="hs-wrap hs-split hs-reveal"><div><Label number="04">FROM CONVERSATIONS TO INSIGHTS</Label><h2>See more than a<br/>piece of <em>paper.</em></h2><p>Turn interview conversations into structured information. Understand what candidates shared, review their responses, and move beyond the resume.</p></div><Insights/></div></section>
 <section id="control" className="hs-section hs-control"><div className="hs-wrap hs-split hs-reveal"><div><Label number="05">THE HUMAN DECISION</Label><h2>AI brings the intelligence.<br/><em>You make the decision.</em></h2><p>Monitor interviews, review reports, compare candidate information, and keep your recruitment team in control of every hiring decision.</p><a className="hs-text-link" href="#journey">Explore the workflow <ArrowRight size={18}/></a></div><Dashboard/></div></section>
 <section id="journey" className="hs-section hs-journey"><div className="hs-wrap hs-reveal"><Label number="06">ONE CONNECTED JOURNEY</Label><h2>From chaos<br/>to <em>clarity.</em></h2><p>One platform for the conversations and decisions that shape your team.</p><div className="hs-steps" role="tablist" aria-label="Hiring journey">{workflow.map(([num,title,desc,Icon],i)=><button key={title} role="tab" aria-selected={active===i} onClick={()=>setActive(i)} className={active===i?'active':''}><span>{num}</span><Icon size={23}/><strong>{title}</strong><ChevronRight size={17}/></button>)}</div><div key={active} className="hs-step-detail" role="tabpanel"><span>0{active+1} / 05</span><h3>{workflow[active][1]}</h3><p>{workflow[active][2]}</p></div></div></section>
 <section id="demo" className="hs-final"><div className="hs-wrap hs-reveal"><Label number="07">THE FUTURE OF HIRING</Label><h2>Make hiring<br/><em>human again.</em></h2><p>Give every candidate an opportunity to be heard and every recruiter the intelligence to make better decisions.</p><button className="hs-primary" onClick={()=>setDemoOpen(true)}>Book a demo <ArrowRight size={20}/></button></div></section></main>
 <footer className="hs-footer"><div className="hs-wrap"><Link to="/" className="hs-logo"><img src="/hireiq-logo-inverted.svg" alt="HireIQ"/></Link><span>AI-powered interviews. Human-led decisions.</span><Link to="/login">Sign in</Link><span>© {new Date().getFullYear()} HireIQ.</span></div></footer><DemoBookingModal open={demoOpen} onClose={()=>setDemoOpen(false)}/></div>;
}
