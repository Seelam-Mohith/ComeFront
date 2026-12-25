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
}

createRoot(document.getElementById('root')).render(<App/>);
