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
 const nav=[['overview','Overview',LayoutDashboard],['fitness','Fitness',Dumbbell],['career','Career',BriefcaseBusiness],['monthly','Monthly tracker',CalendarDays],['goals','Goals & setup',Target]];
 return <div className="app"><aside className="sidebar"><div className="brand"><div className="brandmark"><Heart size={19} fill="currentColor"/></div><div><b>Come Front</b><small>YOUR 2027 JOURNEY</small></div></div><div className="side-label">WORKSPACE</div><nav>{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={17}/>{label}{tab===id&&<ChevronRight size={15} className="nav-arrow"/>}</button>)}</nav><div className="sidebar-bottom"><div className="mini-quote">“Small steps, taken together, become big changes.”</div><div className="year-pill"><span className="pulse"/> 2027 · OUR YEAR</div></div></aside>
 <main className="main"><header className="topbar"><div><div className="eyebrow">MONDAY, JANUARY 2027 <span>·</span> YOUR SHARED SPACE</div><h1>{tab==='overview'?'A year to grow together.':nav.find(n=>n[0]===tab)?.[1]}</h1></div><div className="top-actions"><div className="avatar-stack"><span className="avatar a1">M</span><span className="avatar a2">♡</span></div><span className="couple-tag">2 PEOPLE · 1 TEAM</span></div></header>
 </main></div>
 {tab==='overview'&&<>
 <section className="hero"><div className="hero-copy"><div className="hero-kicker"><span/> THE 2027 COUPLE PROJECT</div><h2>Better habits.<br/><em>Bigger dreams.</em></h2><p>A little stronger, a little smarter, a little closer — every month, together.</p><div className="hero-meta"><span><Dumbbell size={15}/> Fitness</span><span><Briefcase size={15}/> Career</span><span><Heart size={15}/> Together</span></div></div><div className="hero-art"><div className="sun"/><div className="orbit orbit1"/><div className="orbit orbit2"/><div className="hero-heart"><Heart size={48} strokeWidth={1.2}/></div><div className="art-note note-top">SHOW UP</div><div className="art-note note-bottom">GROW TOGETHER ↗</div></div></section>
 </>}
}

createRoot(document.getElementById('root')).render(<App/>);
