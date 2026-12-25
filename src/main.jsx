import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Activity, BriefcaseBusiness, CalendarDays, Check, ChevronDown, ChevronRight, Dumbbell, Heart, LayoutDashboard, Plus, Settings2, Target, TrendingUp, Trophy, Users, X, Pencil, Trash2, Download, Flame, BookOpen, Award, Briefcase, Menu} from 'lucide-react';
import './style.css';

const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const initial={
 people:[{id:'p1',name:'Mohith',role:'Person 1',color:'#6b8f83',fitness:{startWeight:64,targetWeight:70,unit:'kg',sessions:12,steps:8000},career:{currentSalary:0,targetSalary:0,skill:'AI engineering · GraphRAG · AWS',hours:20,cert:'AWS certification',projects:2,applications:8}},{id:'p2',name:'Partner',role:'Person 2',color:'#c58c78',fitness:{startWeight:0,targetWeight:0,unit:'kg',sessions:12,steps:8000},career:{currentSalary:0,targetSalary:0,skill:'Add your priority skills',hours:20,cert:'Add certification goal',projects:2,applications:8}}],
 months:months.map((m,i)=>({month:m,people:{p1:{workouts:0,learning:0,applications:0,interviews:0,projects:0,certs:0,weight:'',notes:''},p2:{workouts:0,learning:0,applications:0,interviews:0,projects:0,certs:0,weight:'',notes:''}}})),
 shared:{weeklyGym:3,monthlyCheckin:true,challenge:'Train consistently, support each other, and celebrate progress.'}
};
function App(){
 const [data,setData]=useState(initial); const [tab,setTab]=useState('overview'); const [month,setMonth]=useState(0); const [person,setPerson]=useState('p1'); const [editing,setEditing]=useState(false); const [showAdd,setShowAdd]=useState(false); const [newGoal,setNewGoal]=useState({title:'',person:'p1',type:'career'}); const [goals,setGoals]=useState(()=>JSON.parse(localStorage.getItem('couple2027-goals')||'[]'));
 const totalWorkouts=data.months.reduce((s,m)=>s+m.people.p1.workouts+m.people.p2.workouts,0); const targetWorkouts=data.people.reduce((s,p)=>s+p.fitness.sessions,0)*12;
 const workoutPct=Math.min(100,Math.round(totalWorkouts/Math.max(1,targetWorkouts)*100));
 const totalLearning=data.months.reduce((s,m)=>s+m.people.p1.learning+m.people.p2.learning,0);
 const totalApps=data.months.reduce((s,m)=>s+m.people.p1.applications+m.people.p2.applications,0);
 const totalCerts=data.months.reduce((s,m)=>s+m.people.p1.certs+m.people.p2.certs,0);
 const totalProjects=data.months.reduce((s,m)=>s+m.people.p1.projects+m.people.p2.projects,0);
 const selected=data.people.find(p=>p.id===person);
 const monthData=data.months[month];
 const progress=(v,t)=>Math.min(100,Math.round((Number(v)||0)/Math.max(1,Number(t)||1)*100));
 const nav=[['overview','Overview',LayoutDashboard],['fitness','Fitness',Dumbbell],['career','Career',BriefcaseBusiness],['monthly','Monthly tracker',CalendarDays],['goals','Goals & setup',Target]];
 return <div className="app"><aside className="sidebar"><div className="brand"><div className="brandmark"><Heart size={19} fill="currentColor"/></div><div><b>Come Front</b><small>YOUR 2027 JOURNEY</small></div></div><div className="side-label">WORKSPACE</div><nav>{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={17}/>{label}{tab===id&&<ChevronRight size={15} className="nav-arrow"/>}</button>)}</nav><div className="sidebar-bottom"><div className="mini-quote">“Small steps, taken together, become big changes.”</div><div className="year-pill"><span className="pulse"/> 2027 · OUR YEAR</div></div></aside>
 <main className="main"><header className="topbar"><div><div className="eyebrow">MONDAY, JANUARY 2027 <span>·</span> YOUR SHARED SPACE</div><h1>{tab==='overview'?'A year to grow together.':nav.find(n=>n[0]===tab)?.[1]}</h1></div><div className="top-actions"><div className="avatar-stack"><span className="avatar a1">M</span><span className="avatar a2">♡</span></div><span className="couple-tag">2 PEOPLE · 1 TEAM</span></div></header>
 </main></div>
 {tab==='overview'&&<>
 <section className="hero"><div className="hero-copy"><div className="hero-kicker"><span/> THE 2027 COUPLE PROJECT</div><h2>Better habits.<br/><em>Bigger dreams.</em></h2><p>A little stronger, a little smarter, a little closer — every month, together.</p><div className="hero-meta"><span><Dumbbell size={15}/> Fitness</span><span><Briefcase size={15}/> Career</span><span><Heart size={15}/> Together</span></div></div><div className="hero-art"><div className="sun"/><div className="orbit orbit1"/><div className="orbit orbit2"/><div className="hero-heart"><Heart size={48} strokeWidth={1.2}/></div><div className="art-note note-top">SHOW UP</div><div className="art-note note-bottom">GROW TOGETHER ↗</div></div></section>
 <div className="section-heading"><div><span className="eyebrow">THE BIG PICTURE</span><h3>Our year at a glance</h3></div><span className="muted">Progress updates as you log your month</span></div>
 <div className="stats-grid"><Stat icon={Dumbbell} label="Gym sessions" value={totalWorkouts} suffix={`/ ${targetWorkouts}`} note={`${workoutPct}% of yearly target`} pct={workoutPct}/><Stat icon={BookOpen} label="Learning hours" value={totalLearning} suffix="hrs" note="Career development" pct={Math.min(100,totalLearning/480*100)}/><Stat icon={BriefcaseBusiness} label="Job applications" value={totalApps} suffix="" note="Opportunities pursued" pct={Math.min(100,totalApps/96*100)}/><Stat icon={Award} label="Milestones" value={totalCerts+totalProjects} suffix="" note={`${totalCerts} certifications · ${totalProjects} projects`} pct={Math.min(100,(totalCerts+totalProjects)/8*100)}/></div>
 </>}
}
function Stat({icon:Icon,label,value,suffix,note,pct}){return <div className="stat-card"><div className="stat-top"><span className="stat-icon"><Icon size={17}/></span><span className="stat-note">{note}</span></div><div className="stat-value">{value}<small>{suffix}</small></div><b>{label}</b><div className="progress"><i style={{width:pct+'%'}}/></div></div>}

createRoot(document.getElementById('root')).render(<App/>);
